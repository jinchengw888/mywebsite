import { Injectable, CanActivate, ExecutionContext, HttpException, HttpStatus } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

@Injectable()
export class RateLimitGuard implements CanActivate {
  private store: RateLimitStore = {};
  private readonly defaultLimit = 30; // 默认30次/分钟
  private readonly writeLimit = 10; // 写操作10次/分钟
  private readonly windowMs = 60 * 1000; // 1分钟

  constructor(private reflector: Reflector) {
    // 每分钟清理过期记录
    setInterval(() => this.cleanup(), 60000);
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const isWriteOperation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method);
    
    // 获取限制配置
    const limit = isWriteOperation ? this.writeLimit : this.defaultLimit;
    
    // 生成key（优先使用userId，否则使用IP）
    const userId = (request as any).user?.userId;
    const ip = request.ip || request.socket.remoteAddress;
    const key = userId ? `user:${userId}` : `ip:${ip}`;

    const now = Date.now();
    const record = this.store[key];

    // 如果没有记录或已过期，创建新记录
    if (!record || now > record.resetTime) {
      this.store[key] = {
        count: 1,
        resetTime: now + this.windowMs,
      };
      return true;
    }

    // 检查是否超过限制
    if (record.count >= limit) {
      const retryAfter = Math.ceil((record.resetTime - now) / 1000);
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          message: `请求过于频繁，请在${retryAfter}秒后重试`,
          retryAfter,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    // 增加计数
    record.count++;
    return true;
  }

  private cleanup() {
    const now = Date.now();
    Object.keys(this.store).forEach(key => {
      if (now > this.store[key].resetTime) {
        delete this.store[key];
      }
    });
  }
}
