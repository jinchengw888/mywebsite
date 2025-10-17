import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true })
  passwordHash: string;

  @Prop({ required: true })
  salt: string;

  @Prop({ default: false })
  banned: boolean;

  @Prop({ default: 'player', enum: ['player', 'admin', 'moderator'] })
  role: string;

  @Prop({ type: Date })
  lastLogin: Date;

  @Prop({ default: 0 })
  totalPlayTime: number; // 总游戏时长（秒）

  @Prop({ type: [String], default: [] })
  characters: string[]; // 角色ID列表
}

export const UserSchema = SchemaFactory.createForClass(User);

// 索引
UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ createdAt: -1 });
UserSchema.index({ banned: 1 });
