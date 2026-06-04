import { BadRequestException, Injectable, Logger } from "@nestjs/common";
import { PrismaService } from "@ecommerce/database";

@Injectable()
export class InventoryService {
  private readonly logger = new Logger(InventoryService.name);

  constructor(private readonly prisma: PrismaService) {}

  async reserve(items?: Array<{ productId?: string; quantity?: number }>) {
    if (!items?.length || items.some((item) => !item.productId || !item.quantity || item.quantity < 1)) {
      throw new BadRequestException("At least one valid inventory item is required");
    }

    const reservations = await this.prisma.$transaction(async (transaction) => {
      const result: Array<{ productId: string; remainingStock: number }> = [];

      for (const item of items) {
        const productId = item.productId as string;
        const quantity = item.quantity as number;
        const product = await transaction.product.findUnique({ where: { id: productId } });

        if (!product) {
          throw new BadRequestException(`Product ${productId} does not exist`);
        }
        const updated = await transaction.product.updateMany({
          where: { id: productId, stock: { gte: quantity } },
          data: { stock: { decrement: quantity } },
        });
        if (updated.count === 0) {
          throw new BadRequestException(
            `Insufficient stock for ${product.name}; requested ${quantity}, available ${product.stock}`,
          );
        }

        const reservedProduct = await transaction.product.findUniqueOrThrow({
          where: { id: productId },
        });
        result.push({ productId, remainingStock: reservedProduct.stock });
      }

      return result;
    });

    this.logger.log(`Reserved inventory for ${reservations.length} product(s)`);
    return { reserved: true, items: reservations };
  }
}
