import {
  createParamDecorator,
  ExecutionContext,
} from '@nestjs/common';
import { Request } from 'express';
import { UserPayload } from './auth.service';

export const CurrentUser = createParamDecorator(
  (
    _data: unknown,
    ctx: ExecutionContext,
  ): UserPayload => {
    const req = ctx
      .switchToHttp()
      .getRequest<Request & {
        user: UserPayload;
      }>();
    return req.user;
  },
);
