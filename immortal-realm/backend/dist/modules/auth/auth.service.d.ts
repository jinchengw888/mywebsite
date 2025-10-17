import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import { UserDocument } from '../../schemas/user.schema';
import { RegisterDto, LoginDto } from './dto';
import { RedisService } from '../redis/redis.service';
export declare class AuthService {
    private userModel;
    private jwtService;
    private redisService;
    constructor(userModel: Model<UserDocument>, jwtService: JwtService, redisService: RedisService);
    register(registerDto: RegisterDto): Promise<{
        access_token: string;
        refresh_token: string;
        expires_in: number;
        success: boolean;
        message: string;
        user: {
            id: string;
            email: string;
            role: string;
        };
    }>;
    login(loginDto: LoginDto): Promise<{
        access_token: string;
        refresh_token: string;
        expires_in: number;
        success: boolean;
        message: string;
        user: {
            id: string;
            email: string;
            role: string;
        };
    }>;
    getProfile(userId: string): Promise<{
        success: boolean;
        user: {
            id: string;
            email: string;
            role: string;
            characters: string[];
            createdAt: any;
            lastLogin: Date;
        };
    }>;
    refreshToken(userId: string): Promise<{
        access_token: string;
        refresh_token: string;
        expires_in: number;
        success: boolean;
        message: string;
    }>;
    logout(userId: string, token: string): Promise<{
        success: boolean;
        message: string;
    }>;
    private generateTokens;
    validateToken(token: string): Promise<any>;
}
