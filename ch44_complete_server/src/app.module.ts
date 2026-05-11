import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AuthModule } from './auth.module';
import { HealthController } from
  './health.controller';

@Module({
  imports: [AuthModule],
  controllers: [AppController, HealthController],
})
export class AppModule {}
