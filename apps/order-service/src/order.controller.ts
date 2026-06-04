import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { CartItemDto } from "@ecommerce/shared";
import { OrderService } from "./order.service";

@Controller()
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Get("health")
  health() {
    return { service: "order-service", status: "ok" };
  }

  @Post("orders/checkout")
  checkout(@Body() body: { userId?: string; items?: CartItemDto[] }) {
    return this.orderService.checkout(body);
  }

  @Get("orders/:userId")
  list(@Param("userId") userId: string) {
    return this.orderService.list(userId);
  }
}
