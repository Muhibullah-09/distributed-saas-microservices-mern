import { BadRequestException, Injectable, Logger } from "@nestjs/common";
import { PrismaService } from "@ecommerce/database";

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(private readonly prisma: PrismaService) {}

  async orderConfirmed(input: { orderId?: string; userId?: string }) {
    if (!input.orderId || !input.userId) {
      throw new BadRequestException("orderId and userId are required");
    }

    const message = `Order confirmation sent for order ${input.orderId} to user ${input.userId}`;
    this.logger.log(message);
    return this.prisma.notificationLog.create({
      data: { orderId: input.orderId, userId: input.userId, message },
    });
  }
}
