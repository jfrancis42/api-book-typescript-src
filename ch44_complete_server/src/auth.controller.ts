import {
  Controller,
  Post,
  Body,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service';

interface LoginDto {
  login: string;
  password: string;
}

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
  ) {}

  @Post('login')
  login(
    @Body() dto: LoginDto,
  ): { accessToken: string } {
    const token = this.authService.login(
      dto.login,
      dto.password,
    );
    if (!token) {
      throw new UnauthorizedException(
        'Invalid credentials',
      );
    }
    return { accessToken: token };
  }
}
