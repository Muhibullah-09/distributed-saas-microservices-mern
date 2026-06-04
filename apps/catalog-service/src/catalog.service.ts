import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "@ecommerce/database";

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.product.findMany({ orderBy: { createdAt: "asc" } });
  }

  async get(id: string) {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) {
      throw new NotFoundException("Product not found");
    }
    return product;
  }
}
