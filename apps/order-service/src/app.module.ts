import { HttpModule } from "@nestjs/axios";
import { Module } from "@nestjs/common";
import { PrismaService } from "@ecommerce/database";
import { OrderController } from "./order.controller";
import { OrderService } from "./order.service";

@Module({
  imports: [HttpModule.register({ timeout: 5000 })],
  controllers: [OrderController],
  providers: [PrismaService, OrderService],
})
export class AppModule {}
