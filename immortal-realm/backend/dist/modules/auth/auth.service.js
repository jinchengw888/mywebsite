"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const jwt_1 = require("@nestjs/jwt");
const bcrypt = __importStar(require("bcrypt"));
const user_schema_1 = require("../../schemas/user.schema");
const redis_service_1 = require("../redis/redis.service");
let AuthService = class AuthService {
    constructor(userModel, jwtService, redisService) {
        this.userModel = userModel;
        this.jwtService = jwtService;
        this.redisService = redisService;
    }
    async register(registerDto) {
        const { email, password } = registerDto;
        const existingUser = await this.userModel.findOne({ email });
        if (existingUser) {
            throw new common_1.BadRequestException('该邮箱已被注册');
        }
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);
        const user = await this.userModel.create({
            email,
            passwordHash,
            salt,
            role: 'player',
            banned: false,
        });
        const tokens = await this.generateTokens(user._id.toString(), email);
        return {
            success: true,
            message: '注册成功',
            user: {
                id: user._id.toString(),
                email: user.email,
                role: user.role,
            },
            ...tokens,
        };
    }
    async login(loginDto) {
        const { email, password } = loginDto;
        const user = await this.userModel.findOne({ email });
        if (!user) {
            throw new common_1.UnauthorizedException('邮箱或密码错误');
        }
        if (user.banned) {
            throw new common_1.UnauthorizedException('账号已被封禁');
        }
        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
        if (!isPasswordValid) {
            throw new common_1.UnauthorizedException('邮箱或密码错误');
        }
        await this.userModel.updateOne({ _id: user._id }, { lastLogin: new Date() });
        const tokens = await this.generateTokens(user._id.toString(), email);
        return {
            success: true,
            message: '登录成功',
            user: {
                id: user._id.toString(),
                email: user.email,
                role: user.role,
            },
            ...tokens,
        };
    }
    async getProfile(userId) {
        const user = await this.userModel.findById(userId).select('-passwordHash -salt');
        if (!user) {
            throw new common_1.UnauthorizedException('用户不存在');
        }
        return {
            success: true,
            user: {
                id: user._id.toString(),
                email: user.email,
                role: user.role,
                characters: user.characters,
                createdAt: user.createdAt,
                lastLogin: user.lastLogin,
            },
        };
    }
    async refreshToken(userId) {
        const user = await this.userModel.findById(userId);
        if (!user) {
            throw new common_1.UnauthorizedException('用户不存在');
        }
        if (user.banned) {
            throw new common_1.UnauthorizedException('账号已被封禁');
        }
        const tokens = await this.generateTokens(user._id.toString(), user.email);
        return {
            success: true,
            message: 'Token刷新成功',
            ...tokens,
        };
    }
    async logout(userId, token) {
        await this.redisService.addToBlacklist(token, 900);
        return {
            success: true,
            message: '登出成功',
        };
    }
    async generateTokens(userId, email) {
        const payload = { sub: userId, email };
        const accessToken = this.jwtService.sign(payload, {
            secret: process.env.JWT_SECRET,
            expiresIn: '15m',
        });
        const refreshToken = this.jwtService.sign(payload, {
            secret: process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
            expiresIn: '7d',
        });
        return {
            access_token: accessToken,
            refresh_token: refreshToken,
            expires_in: 900,
        };
    }
    async validateToken(token) {
        try {
            const payload = this.jwtService.verify(token, {
                secret: process.env.JWT_SECRET,
            });
            return payload;
        }
        catch (error) {
            throw new common_1.UnauthorizedException('Token无效或已过期');
        }
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(2, (0, common_1.Inject)(redis_service_1.RedisService)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        jwt_1.JwtService,
        redis_service_1.RedisService])
], AuthService);
//# sourceMappingURL=auth.service.js.map