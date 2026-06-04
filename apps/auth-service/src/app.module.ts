import { Module } from "@nestjs/common";
import { PrismaService } from "@ecommerce/database";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";

@Module({
  controllers: [AuthController],
  providers: [PrismaService, AuthService],
})
export class AppModule {}
