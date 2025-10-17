import { AuthService } from './auth.service';
import { RegisterDto, LoginDto } from './dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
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
    getProfile(req: any): Promise<{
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
    refresh(req: any): Promise<{
        access_token: string;
        refresh_token: string;
        expires_in: number;
        success: boolean;
        message: string;
    }>;
    logout(req: any): Promise<{
        success: boolean;
        message: string;
    }>;
}
