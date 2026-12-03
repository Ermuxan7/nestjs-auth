import {
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    private userService: UsersService,
    private jwtService: JwtService,
    private config: ConfigService,
  ) {}

  async register(username: string, password: string) {
    const exists = await this.userService.findByUsername(username);
    if (exists) throw new ConflictException('User alredy exists');

    const hashed = await bcrypt.hash(password, 10);
    const user = await this.userService.createUser(username, hashed);
    return { id: user.id, username: user.username };
  }

  async login(username: string, password: string) {
    const user = await this.userService.findByUsername(username);
    if (!user) throw new ConflictException('Login or password qate!');

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) throw new UnauthorizedException('Login yoki parol xato');

    return this.issueTokens(user.id, user.username);
  }

  async refresh(refreshToken: string) {
    // 1. Token imzosi va muddatini tekshiramiz
    let payload: { sub: number; username: string };
    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.config.getOrThrow('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Refresh token yaroqsiz');
    }

    const user = await this.userService.findById(payload.sub);
    if (!user || !user.refreshTokenHash) throw new ForbiddenException();

    const match = await bcrypt.compare(refreshToken, user.refreshTokenHash);
    if (!match) throw new ForbiddenException();

    // 3. Yangi juftlik beramiz (eskisi bekor bo'ladi)
    return this.issueTokens(user.id, user.username);
  }

  async logout(userId: number) {
    await this.userService.setRefreshTokenHash(userId, null);
  }

  private async issueTokens(userId: number, username: string) {
    const payload = { sub: userId, username };

    const [access_token, refresh_token] = await Promise.all([
      this.jwtService.signAsync(payload), // global sozlama: JWT_SECRET, 15m
      this.jwtService.signAsync(payload, {
        secret: this.config.getOrThrow('JWT_REFRESH_SECRET'),
        expiresIn: this.config.get('JWT_REFRESH_EXPIRES_IN') ?? '7d',
      }),
    ]);

    // Refresh'ni hash qilib saqlaymiz
    const hash = await bcrypt.hash(refresh_token, 10);
    await this.userService.setRefreshTokenHash(userId, hash);

    return { access_token, refresh_token };
  }
}
