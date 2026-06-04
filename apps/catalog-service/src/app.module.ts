import { Module } from "@nestjs/common";
import { PrismaService } from "@ecommerce/database";
import { CatalogController } from "./catalog.controller";
import { CatalogService } from "./catalog.service";

@Module({
  controllers: [CatalogController],
  providers: [PrismaService, CatalogService],
})
export class AppModule {}
