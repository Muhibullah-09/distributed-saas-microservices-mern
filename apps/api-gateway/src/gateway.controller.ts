import { Body, Controller, Delete, Get, Param, Post } from "@nestjs/common";
import { GatewayService } from "./gateway.service";

@Controller()
export class GatewayController {
  constructor(private readonly gatewayService: GatewayService) {}

  @Get("health")
  health() {
    return { service: "api-gateway", status: "ok" };
  }

  @Post("auth/register")
  register(@Body() body: { email?: string; password?: string; name?: string }) {
    return this.gatewayService.register(body);
  }

  @Post("auth/login")
  login(@Body() body: { email?: string; password?: string }) {
    return this.gatewayService.login(body);
  }

  @Get("products")
  products() {
    return this.gatewayService.products();
  }

  @Get("products/:id")
  product(@Param("id") id: string) {
    return this.gatewayService.product(id);
  }

  @Get("cart/:userId")
  cart(@Param("userId") userId: string) {
    return this.gatewayService.cart(userId);
  }

  @Post("cart/:userId/items")
  addCartItem(
    @Param("userId") userId: string,
    @Body() body: { productId?: string; quantity?: number },
  ) {
    return this.gatewayService.addCartItem(userId, body);
  }

  @Delete("cart/:userId/items/:productId")
  removeCartItem(@Param("userId") userId: string, @Param("productId") productId: string) {
    return this.gatewayService.removeCartItem(userId, productId);
  }

  @Post("orders/checkout")
  checkout(@Body() body: { userId?: string }) {
    return this.gatewayService.checkout(body.userId);
  }

  @Get("orders/:userId")
  orders(@Param("userId") userId: string) {
    return this.gatewayService.orders(userId);
  }
}
