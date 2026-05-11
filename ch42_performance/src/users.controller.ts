import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  UseInterceptors,
  ClassSerializerInterceptor,
} from '@nestjs/common';
import { UserEntity } from './user.entity';

const USERS: UserEntity[] = [
  new UserEntity({
    id: 1,
    login: 'octocat',
    email: 'octocat@github.com',
    password: 'hashed-secret',
    internalToken: 'tok_internal_abc',
  }),
];

@Controller('users')
@UseInterceptors(ClassSerializerInterceptor)
export class UsersController {
  @Get()
  findAll(): UserEntity[] {
    return USERS;
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
  ): UserEntity | { error: string } {
    const user = USERS.find(u => u.id === id);
    if (!user) return { error: 'Not found' };
    return user;
  }
}
