import {
  Controller,
  Post,
  Param,
  ParseIntPipe,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from
  '@nestjs/platform-express';

interface UploadResult {
  repoId: number;
  filename: string;
  size: number;
  mimetype: string;
}

@Controller('repositories')
export class UploadController {
  @Post(':id/avatar')
  @UseInterceptors(FileInterceptor('file', {
    limits: { fileSize: 1024 * 1024 }, // 1MB
  }))
  uploadAvatar(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file:
      Express.Multer.File | undefined,
  ): UploadResult {
    if (!file) {
      throw new BadRequestException(
        'No file provided',
      );
    }

    const allowed = [
      'image/png',
      'image/jpeg',
      'image/gif',
    ];
    if (!allowed.includes(file.mimetype)) {
      throw new BadRequestException(
        'Only PNG, JPEG, and GIF are allowed',
      );
    }

    return {
      repoId: id,
      filename: file.originalname,
      size: file.size,
      mimetype: file.mimetype,
    };
  }
}
