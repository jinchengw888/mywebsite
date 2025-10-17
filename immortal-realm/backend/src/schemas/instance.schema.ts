import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type InstanceDocument = Instance & Document;

@Schema({ timestamps: true })
export class Instance {
  @Prop({ required: true })
  instanceId: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, enum: ['solo', 'team', 'raid'] })
  type: string;

  @Prop({ required: true })
  levelReq: number; // 等级要求

  @Prop({ required: true })
  staminaCost: number; // 体力消耗

  @Prop({ required: true })
  rewardsTableId: string; // 奖励表ID

  // 每日次数限制
  @Prop({ default: 0 }) // 0表示无限制
  dailyLimit: number;

  // 副本难度
  @Prop({ default: 1, enum: [1, 2, 3, 4, 5] })
  difficulty: number;

  // 推荐战力
  @Prop()
  recommendedPower: number;

  // 敌人配置
  @Prop({ type: [Object], required: true })
  enemies: Array<{
    templateId: string;
    level: number;
    count: number;
  }>;

  // 保底机制
  @Prop({ type: Object })
  pity: {
    enabled: boolean;
    counter: number; // 10抽保底
    guaranteedRarity: string; // 'rare'
  };

  @Prop()
  description: string;

  @Prop()
  icon: string;
}

export const InstanceSchema = SchemaFactory.createForClass(Instance);

// 索引
InstanceSchema.index({ instanceId: 1 }, { unique: true });
InstanceSchema.index({ type: 1 });
InstanceSchema.index({ levelReq: 1 });
