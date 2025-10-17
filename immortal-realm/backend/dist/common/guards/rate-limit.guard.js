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
Object.defineProperty(exports, "__esModule", { value: true });
exports.RateLimitGuard = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
let RateLimitGuard = class RateLimitGuard {
    constructor(reflector) {
        this.reflector = reflector;
        this.store = {};
        this.defaultLimit = 30;
        this.writeLimit = 10;
        this.windowMs = 60 * 1000;
        setInterval(() => this.cleanup(), 60000);
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const isWriteOperation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method);
        const limit = isWriteOperation ? this.writeLimit : this.defaultLimit;
        const userId = request.user?.userId;
        const ip = request.ip || request.socket.remoteAddress;
        const key = userId ? `user:${userId}` : `ip:${ip}`;
        const now = Date.now();
        const record = this.store[key];
        if (!record || now > record.resetTime) {
            this.store[key] = {
                count: 1,
                resetTime: now + this.windowMs,
            };
            return true;
        }
        if (record.count >= limit) {
            const retryAfter = Math.ceil((record.resetTime - now) / 1000);
            throw new common_1.HttpException({
                statusCode: common_1.HttpStatus.TOO_MANY_REQUESTS,
                message: `请求过于频繁，请在${retryAfter}秒后重试`,
                retryAfter,
            }, common_1.HttpStatus.TOO_MANY_REQUESTS);
        }
        record.count++;
        return true;
    }
    cleanup() {
        const now = Date.now();
        Object.keys(this.store).forEach(key => {
            if (now > this.store[key].resetTime) {
                delete this.store[key];
            }
        });
    }
};
exports.RateLimitGuard = RateLimitGuard;
exports.RateLimitGuard = RateLimitGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector])
], RateLimitGuard);
//# sourceMappingURL=rate-limit.guard.js.map