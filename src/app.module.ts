import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CarsModule } from './cars/cars.module';
import { FavoritesModule } from './favorites/favorites.module';
import { MessagesModule } from './messages/messages.module';
import { NotificationsModule } from './notifications/notifications.module';
import { UploadModule } from './upload/upload.module';
import { PushModule } from './push/push.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    UsersModule,
    CarsModule,
    FavoritesModule,
    MessagesModule,
    NotificationsModule,
    UploadModule,
    PushModule,
  ],
})
export class AppModule {}
