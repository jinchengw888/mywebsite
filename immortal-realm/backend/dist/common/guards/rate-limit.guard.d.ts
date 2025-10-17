import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
export declare class RateLimitGuard implements CanActivate {
    private reflector;
    private store;
    private readonly defaultLimit;
    private readonly writeLimit;
    private readonly windowMs;
    constructor(reflector: Reflector);
    canActivate(context: ExecutionContext): Promise<boolean>;
    private cleanup;
}
