import { Module } from "@nestjs/common";
import { PrismaService } from "@ecommerce/database";
import { NotificationController } from "./notification.controller";
import { NotificationService } from "./notification.service";

@Module({
  controllers: [NotificationController],
  providers: [PrismaService, NotificationService],
})
export class AppModule {}
