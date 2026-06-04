import "reflect-metadata";
import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const port = Number(process.env.PORT ?? 3005);
  await app.listen(port, "0.0.0.0");
  Logger.log(`Inventory service listening on ${port}`, "Bootstrap");
}

void bootstrap();
