"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditInterceptor = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const crypto_1 = require("crypto");
let AuditInterceptor = class AuditInterceptor {
    constructor(auditLogModel) {
        this.auditLogModel = auditLogModel;
    }
    intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        const response = context.switchToHttp().getResponse();
        const startTime = Date.now();
        const isWriteOperation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method);
        if (!isWriteOperation) {
            return next.handle();
        }
        return next.handle().pipe((0, operators_1.tap)({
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
                }
                catch (error) {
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
                }
                catch (auditError) {
                    console.error('审计日志记录失败:', auditError);
                }
            },
        }));
    }
    hashPayload(payload) {
        if (!payload)
            return '';
        try {
            const str = JSON.stringify(payload);
            return (0, crypto_1.createHash)('sha256').update(str).digest('hex').substring(0, 16);
        }
        catch {
            return '';
        }
    }
};
exports.AuditInterceptor = AuditInterceptor;
exports.AuditInterceptor = AuditInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)('AuditLog')),
    __metadata("design:paramtypes", [mongoose_2.Model])
], AuditInterceptor);
//# sourceMappingURL=audit.interceptor.js.map