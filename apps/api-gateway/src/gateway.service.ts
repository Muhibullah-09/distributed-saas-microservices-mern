import { HttpService } from "@nestjs/axios";
import { BadRequestException, HttpException, Injectable, Logger } from "@nestjs/common";
import { CartDto, OrderDto, ProductDto, serviceUrl } from "@ecommerce/shared";
import { AxiosError, Method } from "axios";
import { firstValueFrom } from "rxjs";

@Injectable()
export class GatewayService {
  private readonly logger = new Logger(GatewayService.name);
  private readonly authUrl = serviceUrl("AUTH_SERVICE_URL", "http://localhost:3001");
  private readonly catalogUrl = serviceUrl("CATALOG_SERVICE_URL", "http://localhost:3002");
  private readonly cartUrl = serviceUrl("CART_SERVICE_URL", "http://localhost:3003");
  private readonly orderUrl = serviceUrl("ORDER_SERVICE_URL", "http://localhost:3004");

  constructor(private readonly http: HttpService) {}

  register(body: { email?: string; password?: string; name?: string }) {
    return this.call("POST", `${this.authUrl}/auth/register`, body);
  }

  login(body: { email?: string; password?: string }) {
    return this.call("POST", `${this.authUrl}/auth/login`, body);
  }

  products() {
    return this.call<ProductDto[]>("GET", `${this.catalogUrl}/products`);
  }

  product(id: string) {
    return this.call<ProductDto>("GET", `${this.catalogUrl}/products/${encodeURIComponent(id)}`);
  }

  cart(userId: string) {
    return this.call<CartDto>("GET", `${this.cartUrl}/cart/${encodeURIComponent(userId)}`);
  }

  async addCartItem(userId: string, input: { productId?: string; quantity?: number }) {
    const quantity = input.quantity ?? 1;
    if (!input.productId || quantity < 1) {
      throw new BadRequestException("productId and a positive quantity are required");
    }

    const product = await this.product(input.productId);
    if (product.stock < quantity) {
      throw new BadRequestException(`Only ${product.stock} units are currently available`);
    }

    return this.call<CartDto>(
      "POST",
      `${this.cartUrl}/cart/${encodeURIComponent(userId)}/items`,
      {
        productId: product.id,
        nameSnapshot: product.name,
        priceSnapshot: product.price,
        quantity,
      },
    );
  }

  removeCartItem(userId: string, productId: string) {
    return this.call<CartDto>(
      "DELETE",
      `${this.cartUrl}/cart/${encodeURIComponent(userId)}/items/${encodeURIComponent(productId)}`,
    );
  }

  async checkout(userId?: string) {
    if (!userId) {
      throw new BadRequestException("userId is required");
    }

    const cart = await this.cart(userId);
    if (!cart.items.length) {
      throw new BadRequestException("Cart is empty");
    }

    const order = await this.call<OrderDto>("POST", `${this.orderUrl}/orders/checkout`, {
      userId,
      items: cart.items,
    });

    try {
      await this.call("DELETE", `${this.cartUrl}/cart/${encodeURIComponent(userId)}`);
    } catch (error) {
      this.logger.warn(`Order ${order.id} succeeded, but cart cleanup failed: ${String(error)}`);
    }
    return order;
  }

  orders(userId: string) {
    return this.call<OrderDto[]>(
      "GET",
      `${this.orderUrl}/orders/${encodeURIComponent(userId)}`,
    );
  }

  private async call<T = unknown>(method: Method, url: string, data?: unknown): Promise<T> {
    this.logger.log(`${method} ${url}`);
    try {
      const response = await firstValueFrom(this.http.request<T>({ method, url, data }));
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      const status = axiosError.response?.status ?? 502;
      const response = axiosError.response?.data;
      throw new HttpException(
        typeof response === "object" && response !== null
          ? response
          : { message: response ?? "Downstream service unavailable" },
        status,
      );
    }
  }
}
