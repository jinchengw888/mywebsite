import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { createHash } from 'crypto';

// 审计日志Schema
export interface AuditLog {
  userId: string;
  action: string;
  method: string;
  path: string;
  payloadHash: string;
  ip: string;
  userAgent: string;
  timestamp: Date;
  statusCode?: number;
  duration?: number;
}

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(
    @InjectModel('AuditLog') private auditLogModel: Model<any>,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    const startTime = Date.now();

    // 只审计写操作
    const isWriteOperation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method);
    
    if (!isWriteOperation) {
      return next.handle();
    }

    return next.handle().pipe(
      tap({
        next: async () => {
          try {
            const duration = Date.now() - startTime;
            const userId = request.user?.userId || 'anonymous';
            const payloadHash = this.hashPayload(request.body);

            await this.auditLogModel.create({
              userId,
              action: `${request.method} ${request.path}`,
              method: request.method,
              path: request.path,
              payloadHash,
              ip: request.ip || request.socket.remoteAddress,
              userAgent: request.headers['user-agent'] || 'unknown',
              timestamp: new Date(),
              statusCode: response.statusCode,
              duration,
            });
          } catch (error) {
            // 审计失败不应影响主流程
            console.error('审计日志记录失败:', error);
          }
        },
        error: async (error) => {
          try {
            const duration = Date.now() - startTime;
            const userId = request.user?.userId || 'anonymous';
            const payloadHash = this.hashPayload(request.body);

            await this.auditLogModel.create({
              userId,
              action: `${request.method} ${request.path}`,
              method: request.method,
              path: request.path,
              payloadHash,
              ip: request.ip || request.socket.remoteAddress,
              userAgent: request.headers['user-agent'] || 'unknown',
              timestamp: new Date(),
              statusCode: error.status || 500,
              duration,
            });
          } catch (auditError) {
            console.error('审计日志记录失败:', auditError);
          }
        },
      }),
    );
  }

  private hashPayload(payload: any): string {
    if (!payload) return '';
    try {
      const str = JSON.stringify(payload);
      return createHash('sha256').update(str).digest('hex').substring(0, 16);
    } catch {
      return '';
    }
  }
}
