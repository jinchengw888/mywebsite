import { NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { Model } from 'mongoose';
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
export declare class AuditInterceptor implements NestInterceptor {
    private auditLogModel;
    constructor(auditLogModel: Model<any>);
    intercept(context: ExecutionContext, next: CallHandler): Observable<any>;
    private hashPayload;
}
