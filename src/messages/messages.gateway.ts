import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import type { Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Message } from '@prisma/client';

const USER_ROOM_PREFIX = 'user:';

@WebSocketGateway({
  cors: { origin: '*' },
  namespace: '/messages',
})
export class MessagesGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(MessagesGateway.name);
  private readonly connectedUsers = new Map<string, string>();

  constructor(private readonly jwtService: JwtService) {}

  async handleConnection(client: Socket) {
    const token = client.handshake?.auth?.token;
    if (!token) {
      this.logger.warn(`Socket ${client.id} conectou sem token`);
      client.disconnect(true);
      return;
    }

    try {
      const payload = this.jwtService.verify<{ sub: string }>(token, {
        secret: process.env.JWT_SECRET,
      });
      const userId = payload.sub;
      if (!userId) {
        client.disconnect(true);
        return;
      }

      const room = `${USER_ROOM_PREFIX}${userId}`;
      client.join(room);
      this.connectedUsers.set(client.id, userId);
      this.logger.log(`Usuário ${userId} conectado (socket ${client.id})`);
    } catch {
      this.logger.warn(`Socket ${client.id} token inválido`);
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket) {
    this.connectedUsers.delete(client.id);
    this.logger.log(`Socket ${client.id} desconectado`);
  }

  /**
   * Envia nova mensagem em tempo real para destinatário e remetente.
   */
  emitNewMessage(
    recipientUserId: string,
    message: Message & {
      sender?: { id: string; name: string };
      receiver?: { id: string; name: string };
      car?: { id: string; title: string };
    },
  ) {
    const recipientRoom = `${USER_ROOM_PREFIX}${recipientUserId}`;
    this.server.to(recipientRoom).emit('message:new', message);
    const senderRoom = `${USER_ROOM_PREFIX}${message.senderId}`;
    if (message.senderId !== recipientUserId) {
      this.server.to(senderRoom).emit('message:new', message);
    }
    this.logger.debug(`Mensagem ${message.id} emitida para ${recipientUserId}`);
  }
}
