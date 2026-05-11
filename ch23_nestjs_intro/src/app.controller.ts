import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  getRoot(): string {
    return 'Hello from Typed by Design';
  }

  @Get('health')
  getHealth(): { status: string } {
    return { status: 'ok' };
  }
}
