import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

export interface ProblemDetail {
  type: string;
  title: string;
  status: number;
  detail?: string;
}

@Catch(HttpException)
export class ProblemFilter
  implements ExceptionFilter {

  catch(
    exception: HttpException,
    host: ArgumentsHost,
  ): void {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const status = exception.getStatus();

    const problem: ProblemDetail = {
      type:
        `https://httpstatuses.io/${status}`,
      title: exception.message,
      status,
      detail: this.#getDetail(exception),
    };

    res
      .status(status)
      .contentType('application/problem+json')
      .json(problem);
  }

  #getDetail(
    exception: HttpException,
  ): string | undefined {
    const response = exception.getResponse();
    if (typeof response === 'object' &&
        response !== null &&
        'message' in response) {
      const msg = (
        response as { message: unknown }
      ).message;
      if (Array.isArray(msg)) {
        return (msg as string[]).join('; ');
      }
      if (typeof msg === 'string') {
        return msg;
      }
    }
    return undefined;
  }
}
