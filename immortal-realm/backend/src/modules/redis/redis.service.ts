import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { createClient, RedisClientType } from 'redis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private client: RedisClientType;
  private isConnected: boolean = false;

  async onModuleInit() {
    try {
      this.client = createClient({
        url: process.env.REDIS_URL || 'redis://localhost:6379',
        socket: {
          connectTimeout: 5000,
          reconnectStrategy: false, // 不自动重连
        },
      });

      this.client.on('error', (err) => {
        console.warn('⚠️  Redis unavailable (optional service):', err.message);
        this.isConnected = false;
      });

      await this.client.connect();
      this.isConnected = true;
      console.log('✅ Redis connected');
    } catch (error) {
      console.warn('⚠️  Redis connection failed - running without cache (development mode)');
      this.isConnected = false;
    }
  }

  async onModuleDestroy() {
    if (this.isConnected && this.client) {
      await this.client.quit();
    }
  }

  /**
   * 获取值
   */
  async get(key: string): Promise<string | null> {
    if (!this.isConnected) return null;
    return this.client.get(key);
  }

  /**
   * 设置值
   */
  async set(key: string, value: string, ttl?: number): Promise<void> {
    if (!this.isConnected) return;
    if (ttl) {
      await this.client.setEx(key, ttl, value);
    } else {
      await this.client.set(key, value);
    }
  }

  /**
   * 删除键
   */
  async del(key: string): Promise<void> {
    if (!this.isConnected) return;
    await this.client.del(key);
  }

  /**
   * 检查键是否存在
   */
  async exists(key: string): Promise<boolean> {
    if (!this.isConnected) return false;
    const result = await this.client.exists(key);
    return result === 1;
  }

  /**
   * 递增计数器
   */
  async incr(key: string): Promise<number> {
    if (!this.isConnected) return 1;
    return this.client.incr(key);
  }

  /**
   * 设置过期时间
   */
  async expire(key: string, seconds: number): Promise<void> {
    if (!this.isConnected) return;
    await this.client.expire(key, seconds);
  }

  /**
   * 获取剩余过期时间
   */
  async ttl(key: string): Promise<number> {
    if (!this.isConnected) return -1;
    return this.client.ttl(key);
  }

  /**
   * 速率限制检查
   */
  async checkRateLimit(key: string, limit: number, window: number): Promise<boolean> {
    if (!this.isConnected) return true; // 无Redis时允许所有请求
    const current = await this.incr(key);
    
    if (current === 1) {
      await this.expire(key, window);
    }

    return current <= limit;
  }

  /**
   * JWT 黑名单
   */
  async addToBlacklist(token: string, expiresIn: number): Promise<void> {
    if (!this.isConnected) return;
    const key = `blacklist:${token}`;
    await this.set(key, '1', expiresIn);
  }

  /**
   * 检查 JWT 是否在黑名单
   */
  async isBlacklisted(token: string): Promise<boolean> {
    if (!this.isConnected) return false; // 无Redis时不检查黑名单
    const key = `blacklist:${token}`;
    return this.exists(key);
  }

  /**
   * 缓存静态数据
   */
  async cacheStaticData(key: string, data: any, ttl: number = 600): Promise<void> {
    if (!this.isConnected) return;
    await this.set(key, JSON.stringify(data), ttl);
  }

  /**
   * 获取缓存的静态数据
   */
  async getCachedData(key: string): Promise<any | null> {
    if (!this.isConnected) return null;
    const data = await this.get(key);
    return data ? JSON.parse(data) : null;
  }
}
