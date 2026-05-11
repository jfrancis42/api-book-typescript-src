import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import {
  Strategy,
  ExtractJwt,
} from 'passport-jwt';
import { JWT_SECRET } from './auth.module';
import { UserPayload } from './auth.service';

@Injectable()
export class JwtStrategy
  extends PassportStrategy(Strategy) {

  constructor() {
    super({
      jwtFromRequest:
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: JWT_SECRET,
    });
  }

  validate(payload: UserPayload): UserPayload {
    return payload;
  }
}
