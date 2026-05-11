import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

export interface UserPayload {
  sub: number;
  login: string;
}

// Simple in-memory user store
const USERS: Record<string, {
  id: number;
  password: string;
}> = {
  octocat: { id: 1, password: 'secret' },
};

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
  ) {}

  login(
    login: string,
    password: string,
  ): string | null {
    const user = USERS[login];
    if (!user || user.password !== password) {
      return null;
    }
    const payload: UserPayload = {
      sub: user.id,
      login,
    };
    return this.jwtService.sign(payload);
  }
}
