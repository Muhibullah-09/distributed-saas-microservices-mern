import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { AuthService } from "./auth.service";

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get("health")
  health() {
    return { service: "auth-service", status: "ok" };
  }

  @Post("auth/register")
  register(@Body() body: { email?: string; password?: string; name?: string }) {
    return this.authService.register(body);
  }

  @Post("auth/login")
  login(@Body() body: { email?: string; password?: string }) {
    return this.authService.login(body);
  }

  @Get("auth/users/:id")
  getUser(@Param("id") id: string) {
    return this.authService.getUser(id);
  }
}
