import { HttpService } from "@nestjs/axios";
import { BadRequestException, Injectable, Logger } from "@nestjs/common";
import { PrismaService } from "@ecommerce/database";
import { CartItemDto, serviceUrl } from "@ecommerce/shared";
import { AxiosError } from "axios";
import { firstValueFrom } from "rxjs";

@Injectable()
export class OrderService {
  private readonly logger = new Logger(OrderService.name);
  private readonly inventoryUrl = serviceUrl("INVENTORY_SERVICE_URL", "http://localhost:3005");
  private readonly notificationUrl = serviceUrl(
    "NOTIFICATION_SERVICE_URL",
    "http://localhost:3006",
  );

  constructor(
    private readonly prisma: PrismaService,
    private readonly http: HttpService,
  ) {}

  async checkout(input: { userId?: string; items?: CartItemDto[] }) {
    if (!input.userId || !input.items?.length) {
      throw new BadRequestException("userId and at least one cart item are required");
    }
    if (input.items.some((item) => !item.productId || item.quantity < 1)) {
      throw new BadRequestException("Cart contains an invalid item");
    }

    this.logger.log(`Calling inventory-service for user ${input.userId}`);
    try {
      await firstValueFrom(
        this.http.post(`${this.inventoryUrl}/inventory/reserve`, {
          items: input.items.map(({ productId, quantity }) => ({ productId, quantity })),
        }),
      );
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string | string[] }>;
      throw new BadRequestException(axiosError.response?.data?.message ?? "Inventory reservation failed");
    }

    const totalAmount = input.items.reduce(
      (total, item) => total + item.priceSnapshot * item.quantity,
      0,
    );
    const order = await this.prisma.order.create({
      data: {
        userId: input.userId,
        status: "CONFIRMED",
        totalAmount,
        items: {
          create: input.items.map((item) => ({
            productId: item.productId,
            nameSnapshot: item.nameSnapshot,
            priceSnapshot: item.priceSnapshot,
            quantity: item.quantity,
          })),
        },
      },
      include: { items: true },
    });

    this.logger.log(`Calling notification-service for order ${order.id}`);
    try {
      await firstValueFrom(
        this.http.post(`${this.notificationUrl}/notifications/order-confirmed`, {
          orderId: order.id,
          userId: order.userId,
        }),
      );
    } catch (error) {
      this.logger.warn(`Order ${order.id} was created, but notification failed: ${String(error)}`);
    }

    return order;
  }

  list(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });
  }
}
