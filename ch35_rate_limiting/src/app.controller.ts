import {
  Controller,
  Get,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';

@Controller()
export class AppController {
  @Get('public')
  getPublic(): { message: string } {
    return { message: 'public endpoint' };
  }

  @Get('limited')
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  getLimited(): { message: string } {
    return { message: 'rate limited endpoint' };
  }
}
