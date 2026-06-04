import { Body, Controller, Delete, Get, Param, Post } from "@nestjs/common";
import { CartService } from "./cart.service";

@Controller()
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get("health")
  health() {
    return { service: "cart-service", status: "ok" };
  }

  @Get("cart/:userId")
  getCart(@Param("userId") userId: string) {
    return this.cartService.getCart(userId);
  }

  @Post("cart/:userId/items")
  addItem(
    @Param("userId") userId: string,
    @Body()
    body: {
      productId?: string;
      nameSnapshot?: string;
      priceSnapshot?: number;
      quantity?: number;
    },
  ) {
    return this.cartService.addItem(userId, body);
  }

  @Delete("cart/:userId/items/:productId")
  removeItem(@Param("userId") userId: string, @Param("productId") productId: string) {
    return this.cartService.removeItem(userId, productId);
  }

  @Delete("cart/:userId")
  clear(@Param("userId") userId: string) {
    return this.cartService.clear(userId);
  }
}
