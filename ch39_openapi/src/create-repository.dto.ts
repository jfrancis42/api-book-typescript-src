import { ApiProperty, ApiPropertyOptional }
  from '@nestjs/swagger';

export class CreateRepositoryDto {
  @ApiProperty({
    description: 'Repository name',
    example: 'hello-world',
    maxLength: 100,
  })
  name!: string;

  @ApiPropertyOptional({
    description: 'Short description',
    example: 'My first repository',
  })
  description?: string;

  @ApiPropertyOptional({
    description: 'Whether the repo is private',
    default: false,
  })
  isPrivate?: boolean;
}
