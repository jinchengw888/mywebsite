"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisService = void 0;
const common_1 = require("@nestjs/common");
const redis_1 = require("redis");
let RedisService = class RedisService {
    constructor() {
        this.isConnected = false;
    }
    async onModuleInit() {
        try {
            this.client = (0, redis_1.createClient)({
                url: process.env.REDIS_URL || 'redis://localhost:6379',
                socket: {
                    connectTimeout: 5000,
                    reconnectStrategy: false,
                },
            });
            this.client.on('error', (err) => {
                console.warn('⚠️  Redis unavailable (optional service):', err.message);
                this.isConnected = false;
            });
            await this.client.connect();
            this.isConnected = true;
            console.log('✅ Redis connected');
        }
        catch (error) {
            console.warn('⚠️  Redis connection failed - running without cache (development mode)');
            this.isConnected = false;
        }
    }
    async onModuleDestroy() {
        if (this.isConnected && this.client) {
            await this.client.quit();
        }
    }
    async get(key) {
        if (!this.isConnected)
            return null;
        return this.client.get(key);
    }
    async set(key, value, ttl) {
        if (!this.isConnected)
            return;
        if (ttl) {
            await this.client.setEx(key, ttl, value);
        }
        else {
            await this.client.set(key, value);
        }
    }
    async del(key) {
        if (!this.isConnected)
            return;
        await this.client.del(key);
    }
    async exists(key) {
        if (!this.isConnected)
            return false;
        const result = await this.client.exists(key);
        return result === 1;
    }
    async incr(key) {
        if (!this.isConnected)
            return 1;
        return this.client.incr(key);
    }
    async expire(key, seconds) {
        if (!this.isConnected)
            return;
        await this.client.expire(key, seconds);
    }
    async ttl(key) {
        if (!this.isConnected)
            return -1;
        return this.client.ttl(key);
    }
    async checkRateLimit(key, limit, window) {
        if (!this.isConnected)
            return true;
        const current = await this.incr(key);
        if (current === 1) {
            await this.expire(key, window);
        }
        return current <= limit;
    }
    async addToBlacklist(token, expiresIn) {
        if (!this.isConnected)
            return;
        const key = `blacklist:${token}`;
        await this.set(key, '1', expiresIn);
    }
    async isBlacklisted(token) {
        if (!this.isConnected)
            return false;
        const key = `blacklist:${token}`;
        return this.exists(key);
    }
    async cacheStaticData(key, data, ttl = 600) {
        if (!this.isConnected)
            return;
        await this.set(key, JSON.stringify(data), ttl);
    }
    async getCachedData(key) {
        if (!this.isConnected)
            return null;
        const data = await this.get(key);
        return data ? JSON.parse(data) : null;
    }
};
exports.RedisService = RedisService;
exports.RedisService = RedisService = __decorate([
    (0, common_1.Injectable)()
], RedisService);
//# sourceMappingURL=redis.service.js.map