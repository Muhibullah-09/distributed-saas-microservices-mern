import { Body, Controller, Get, Post } from "@nestjs/common";
import { InventoryService } from "./inventory.service";

@Controller()
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get("health")
  health() {
    return { service: "inventory-service", status: "ok" };
  }

  @Post("inventory/reserve")
  reserve(@Body() body: { items?: Array<{ productId?: string; quantity?: number }> }) {
    return this.inventoryService.reserve(body.items);
  }
}
