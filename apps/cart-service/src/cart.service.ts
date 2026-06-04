import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "@ecommerce/database";
import { CartDto } from "@ecommerce/shared";

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  async getCart(userId: string): Promise<CartDto> {
    const items = await this.prisma.cartItem.findMany({
      where: { userId },
      orderBy: { createdAt: "asc" },
    });

    return {
      userId,
      items,
      totalAmount: items.reduce((total, item) => total + item.priceSnapshot * item.quantity, 0),
    };
  }

  async addItem(
    userId: string,
    input: {
      productId?: string;
      nameSnapshot?: string;
      priceSnapshot?: number;
      quantity?: number;
    },
  ) {
    const quantity = input.quantity ?? 1;
    if (
      !input.productId ||
      !input.nameSnapshot ||
      typeof input.priceSnapshot !== "number" ||
      quantity < 1
    ) {
      throw new BadRequestException("A valid product snapshot and positive quantity are required");
    }

    await this.prisma.cartItem.upsert({
      where: { userId_productId: { userId, productId: input.productId } },
      update: {
        nameSnapshot: input.nameSnapshot,
        priceSnapshot: input.priceSnapshot,
        quantity: { increment: quantity },
      },
      create: {
        userId,
        productId: input.productId,
        nameSnapshot: input.nameSnapshot,
        priceSnapshot: input.priceSnapshot,
        quantity,
      },
    });

    return this.getCart(userId);
  }

  async removeItem(userId: string, productId: string) {
    await this.prisma.cartItem.deleteMany({ where: { userId, productId } });
    return this.getCart(userId);
  }

  async clear(userId: string) {
    const result = await this.prisma.cartItem.deleteMany({ where: { userId } });
    return { userId, deletedItems: result.count };
  }
}
