import { Module } from "@nestjs/common";
import { PrismaService } from "@ecommerce/database";
import { InventoryController } from "./inventory.controller";
import { InventoryService } from "./inventory.service";

@Module({
  controllers: [InventoryController],
  providers: [PrismaService, InventoryService],
})
export class AppModule {}
