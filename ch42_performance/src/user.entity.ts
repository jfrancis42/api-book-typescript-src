import {
  Exclude,
  Expose,
} from 'class-transformer';

@Exclude()
export class UserEntity {
  @Expose()
  id!: number;

  @Expose()
  login!: string;

  @Expose()
  email!: string;

  // password is excluded by @Exclude() on class
  password!: string;

  // internal token excluded
  internalToken!: string;

  constructor(partial: Partial<UserEntity>) {
    Object.assign(this, partial);
  }
}
