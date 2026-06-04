import { Controller, Get, Param } from "@nestjs/common";
import { CatalogService } from "./catalog.service";

@Controller()
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get("health")
  health() {
    return { service: "catalog-service", status: "ok" };
  }

  @Get("products")
  products() {
    return this.catalogService.list();
  }

  @Get("products/:id")
  product(@Param("id") id: string) {
    return this.catalogService.get(id);
  }
}
