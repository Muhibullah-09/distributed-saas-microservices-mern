import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { PrismaService } from "@ecommerce/database";
import { compare, hash } from "bcryptjs";

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async register(input: { email?: string; password?: string; name?: string }) {
    const email = input.email?.trim().toLowerCase();
    if (!email || !input.password || input.password.length < 6) {
      throw new BadRequestException("Email and a password of at least 6 characters are required");
    }

    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException("A user with this email already exists");
    }

    const user = await this.prisma.user.create({
      data: {
        email,
        name: input.name?.trim() || null,
        passwordHash: await hash(input.password, 10),
      },
      select: { id: true, email: true, name: true, createdAt: true },
    });

    return { token: `demo-token-${user.id}`, user };
  }

  async login(input: { email?: string; password?: string }) {
    const email = input.email?.trim().toLowerCase();
    if (!email || !input.password) {
      throw new BadRequestException("Email and password are required");
    }

    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !(await compare(input.password, user.passwordHash))) {
      throw new UnauthorizedException("Invalid email or password");
    }

    return {
      token: `demo-token-${user.id}`,
      user: { id: user.id, email: user.email, name: user.name, createdAt: user.createdAt },
    };
  }

  async getUser(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, name: true, createdAt: true },
    });
    if (!user) {
      throw new NotFoundException("User not found");
    }
    return user;
  }
}
