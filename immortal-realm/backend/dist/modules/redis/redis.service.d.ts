import { OnModuleInit, OnModuleDestroy } from '@nestjs/common';
export declare class RedisService implements OnModuleInit, OnModuleDestroy {
    private client;
    private isConnected;
    onModuleInit(): Promise<void>;
    onModuleDestroy(): Promise<void>;
    get(key: string): Promise<string | null>;
    set(key: string, value: string, ttl?: number): Promise<void>;
    del(key: string): Promise<void>;
    exists(key: string): Promise<boolean>;
    incr(key: string): Promise<number>;
    expire(key: string, seconds: number): Promise<void>;
    ttl(key: string): Promise<number>;
    checkRateLimit(key: string, limit: number, window: number): Promise<boolean>;
    addToBlacklist(token: string, expiresIn: number): Promise<void>;
    isBlacklisted(token: string): Promise<boolean>;
    cacheStaticData(key: string, data: any, ttl?: number): Promise<void>;
    getCachedData(key: string): Promise<any | null>;
}
