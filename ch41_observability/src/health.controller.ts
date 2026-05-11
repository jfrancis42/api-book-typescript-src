import {
  Controller,
  Get,
  Req,
  Res,
  Next,
} from '@nestjs/common';
import {
  Request,
  Response,
  NextFunction,
} from 'express';
import { randomUUID } from 'node:crypto';

// Simple request-id middleware
export function requestIdMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const requestId =
    (req.headers['x-request-id'] as
      string | undefined) ??
    randomUUID();

  req.headers['x-request-id'] = requestId;
  res.setHeader('x-request-id', requestId);
  next();
}

interface HealthResponse {
  status: string;
  uptime: number;
  requestId: string;
  timestamp: string;
}

@Controller('health')
export class HealthController {
  @Get()
  getHealth(
    @Req() req: Request,
    @Res() res: Response,
  ): void {
    const requestId =
      req.headers['x-request-id'] as string;

    const health: HealthResponse = {
      status: 'ok',
      uptime: process.uptime(),
      requestId,
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(health);
  }
}
