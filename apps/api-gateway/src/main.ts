import "reflect-metadata";
import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { GatewayExceptionFilter } from "./gateway-exception.filter";
import { RequestLoggingInterceptor } from "./request-logging.interceptor";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: true });
  app.useGlobalInterceptors(new RequestLoggingInterceptor());
  app.useGlobalFilters(new GatewayExceptionFilter());

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port, "0.0.0.0");
  Logger.log(`API gateway listening on ${port}`, "Bootstrap");
}

void bootstrap();
