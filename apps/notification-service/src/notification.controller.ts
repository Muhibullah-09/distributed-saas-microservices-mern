import { Body, Controller, Get, Post } from "@nestjs/common";
import { NotificationService } from "./notification.service";

@Controller()
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get("health")
  health() {
    return { service: "notification-service", status: "ok" };
  }

  @Post("notifications/order-confirmed")
  orderConfirmed(@Body() body: { orderId?: string; userId?: string }) {
    return this.notificationService.orderConfirmed(body);
  }
}
