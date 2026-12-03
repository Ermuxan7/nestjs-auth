import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // 1. Sorawdi alamiz
    const request = context.switchToHttp().getRequest<Request>();
    // Headerdan tokendi ajratamiz "Authorization: Bearer abc123" -> "abc123"
    const token = this.extractToken(request);
    if (!token) throw new UnauthorizedException('Token joq');

    try {
      // Token barma, muddeti otip ketpegenbe tekseredi
      const payload = await this.jwtService.verifyAsync(token);

      // Magliwmatti requestke jazip qoyamiz, controller oqiy alsin
      request['user'] = payload;
    } catch {
      // otirik yaki eskirgen
      throw new UnauthorizedException('token joq yaki muddeti otken');
    }
    // otkerip jiber
    return true;
  }

  private extractToken(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
