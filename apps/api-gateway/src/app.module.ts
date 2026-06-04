import { HttpModule } from "@nestjs/axios";
import { Module } from "@nestjs/common";
import { GatewayController } from "./gateway.controller";
import { GatewayService } from "./gateway.service";

@Module({
  imports: [HttpModule.register({ timeout: 5000 })],
  controllers: [GatewayController],
  providers: [GatewayService],
})
export class AppModule {}
