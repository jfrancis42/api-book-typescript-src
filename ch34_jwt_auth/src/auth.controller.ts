import {
  Controller,
  Post,
  Body,
  UnauthorizedException,
  Get,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  AuthService,
  UserPayload,
} from './auth.service';
import {
  CurrentUser,
} from './current-user.decorator';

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

  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  getMe(
    @CurrentUser() user: UserPayload,
  ): UserPayload {
    return user;
  }
}
