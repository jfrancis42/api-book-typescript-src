import {
  Module,
  NestModule,
  MiddlewareConsumer,
} from '@nestjs/common';
import {
  HealthController,
  requestIdMiddleware,
} from './health.controller';

@Module({
  controllers: [HealthController],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(requestIdMiddleware).forRoutes('*');
  }
}
