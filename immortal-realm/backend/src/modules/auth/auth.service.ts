import { Injectable, UnauthorizedException, BadRequestException, Inject } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from '../../schemas/user.schema';
import { RegisterDto, LoginDto } from './dto';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
    @Inject(RedisService) private redisService: RedisService,
  ) {}

  /**
   * 用户注册
   */
  async register(registerDto: RegisterDto) {
    const { email, password } = registerDto;

    // 检查邮箱是否已存在
    const existingUser = await this.userModel.findOne({ email });
    if (existingUser) {
      throw new BadRequestException('该邮箱已被注册');
    }

    // 生成盐值和密码哈希
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // 创建用户
    const user = await this.userModel.create({
      email,
      passwordHash,
      salt,
      role: 'player',
      banned: false,
    });

    // 生成Token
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

  /**
   * 用户登录
   */
  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    // 查找用户
    const user = await this.userModel.findOne({ email });
    if (!user) {
      throw new UnauthorizedException('邮箱或密码错误');
    }

    // 检查是否被封禁
    if (user.banned) {
      throw new UnauthorizedException('账号已被封禁');
    }

    // 验证密码
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('邮箱或密码错误');
    }

    // 更新最后登录时间
    await this.userModel.updateOne(
      { _id: user._id },
      { lastLogin: new Date() }
    );

    // 生成Token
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

  /**
   * 获取用户信息
   */
  async getProfile(userId: string) {
    const user = await this.userModel.findById(userId).select('-passwordHash -salt');
    if (!user) {
      throw new UnauthorizedException('用户不存在');
    }

    return {
      success: true,
      user: {
        id: user._id.toString(),
        email: user.email,
        role: user.role,
        characters: user.characters,
        createdAt: (user as any).createdAt,
        lastLogin: user.lastLogin,
      },
    };
  }

  /**
   * 刷新Token
   */
  async refreshToken(userId: string) {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new UnauthorizedException('用户不存在');
    }

    if (user.banned) {
      throw new UnauthorizedException('账号已被封禁');
    }

    const tokens = await this.generateTokens(user._id.toString(), user.email);

    return {
      success: true,
      message: 'Token刷新成功',
      ...tokens,
    };
  }

  /**
   * 登出
   */
  async logout(userId: string, token: string) {
    // 将 Token 加入黑名单
    // Token 有效期为 15 分钟 (900秒)
    await this.redisService.addToBlacklist(token, 900);
    
    return {
      success: true,
      message: '登出成功',
    };
  }

  /**
   * 生成访问令牌和刷新令牌
   */
  private async generateTokens(userId: string, email: string) {
    const payload = { sub: userId, email };

    const accessToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_SECRET,
      expiresIn: '15m', // 15分钟
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
      expiresIn: '7d', // 7天
    });

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_in: 900, // 15分钟 = 900秒
    };
  }

  /**
   * 验证Token
   */
  async validateToken(token: string) {
    try {
      const payload = this.jwtService.verify(token, {
        secret: process.env.JWT_SECRET,
      });
      return payload;
    } catch (error) {
      throw new UnauthorizedException('Token无效或已过期');
    }
  }
}
