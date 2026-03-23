import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import Expo, { ExpoPushMessage } from 'expo-server-sdk';

@Injectable()
export class PushService {
  private readonly logger = new Logger(PushService.name);
  private readonly expo: Expo;

  constructor(private readonly prisma: PrismaService) {
    this.expo = new Expo();
  }

  async registerToken(userId: string, token: string, platform = 'expo') {
    if (!Expo.isExpoPushToken(token)) {
      this.logger.warn(`Token inválido (não é Expo Push Token): ${String(token).slice(0, 30)}...`);
      return null;
    }

    return this.prisma.pushToken.upsert({
      where: {
        userId_token: { userId, token },
      },
      create: { userId, token, platform },
      update: { platform, token },
    });
  }

  async sendToUser(
    userId: string,
    payload: {
      title: string;
      body: string;
      data?: Record<string, unknown>;
      sound?: 'default' | null;
      badge?: number;
    },
  ) {
    const tokens = await this.prisma.pushToken.findMany({
      where: { userId },
      select: { token: true },
    });

    if (tokens.length === 0) {
      this.logger.debug(`Usuário ${userId} não possui tokens de push registrados`);
      return;
    }

    const messages: ExpoPushMessage[] = tokens.map(({ token }) => ({
      to: token,
      title: payload.title,
      body: payload.body,
      sound: payload.sound ?? 'default',
      badge: payload.badge,
      data: payload.data ?? {},
    }));

    const chunks = this.expo.chunkPushNotifications(messages);

    for (const chunk of chunks) {
      try {
        const receipts = await this.expo.sendPushNotificationsAsync(chunk);
        receipts.forEach((receipt, i) => {
          if (receipt.status === 'error') {
            this.logger.warn(
              `Push falhou para ${chunk[i]?.to}: ${receipt.message}`,
            );
            if (receipt.details?.error === 'DeviceNotRegistered') {
              this.removeInvalidToken(userId, String(chunk[i]?.to));
            }
          }
        });
      } catch (err) {
        this.logger.error('Erro ao enviar push:', err);
      }
    }
  }

  private async removeInvalidToken(userId: string, token: string) {
    try {
      await this.prisma.pushToken.deleteMany({
        where: { userId, token },
      });
      this.logger.log(`Token inválido removido para usuário ${userId}`);
    } catch {
      // Ignore
    }
  }
}
