import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type QuestDocument = Quest & Document;

@Schema({ timestamps: true })
export class Quest {
  @Prop({ required: true })
  questId: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, enum: ['mainline', 'daily', 'weekly', 'achievement'] })
  type: string;

  @Prop({ required: true })
  description: string;

  // 任务步骤
  @Prop({ type: [Object], required: true })
  steps: Array<{
    stepId: string;
    description: string;
    type: string; // 'kill', 'collect', 'talk', 'battle'
    target?: string;
    count?: number;
  }>;

  // 奖励
  @Prop({ type: Object, required: true })
  rewards: {
    exp?: number;
    coins?: number;
    gems?: number;
    items?: Array<{ itemId: string; quantity: number }>;
    stamina?: number;
  };

  // 是否可重复
  @Prop({ default: false })
  repeatable: boolean;

  // 每日限制次数
  @Prop({ default: 0 })
  limitPerDay: number;

  // 等级要求
  @Prop({ default: 1 })
  levelReq: number;

  // 前置任务
  @Prop({ type: [String], default: [] })
  prerequisites: string[];

  @Prop()
  icon: string;
}

export const QuestSchema = SchemaFactory.createForClass(Quest);

// 索引
QuestSchema.index({ questId: 1 }, { unique: true });
QuestSchema.index({ type: 1 });
QuestSchema.index({ levelReq: 1 });
