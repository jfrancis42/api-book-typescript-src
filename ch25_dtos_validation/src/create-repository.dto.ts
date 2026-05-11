import {
  IsString,
  IsOptional,
  IsBoolean,
  MaxLength,
  MinLength,
  Matches,
} from 'class-validator';

export class CreateRepositoryDto {
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  @Matches(/^[\w.-]+$/, {
    message:
      'name may only contain letters,' +
      ' digits, hyphens, and dots',
  })
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;

  @IsOptional()
  @IsBoolean()
  isPrivate?: boolean;
}
