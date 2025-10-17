import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type DailyTaskDocument = DailyTask & Document;

/**
 * 每日任务记录
 */
@Schema({ timestamps: true })
export class DailyTask {
  @Prop({ required: true })
  characterId: string;

  @Prop({ required: true })
  date: string; // YYYY-MM-DD

  @Prop({ required: true, default: 0 })
  wildKills: number; // 野外击杀数 (目标50)

  @Prop({ default: false })
  wildKillsRewarded: boolean; // 是否已领取奖励

  @Prop({ type: Object, default: {} })
  rewards: {
    exp?: number;
    coins?: number;
    items?: Array<{ itemId: string; quantity: number }>;
  };
}

export const DailyTaskSchema = SchemaFactory.createForClass(DailyTask);

DailyTaskSchema.index({ characterId: 1, date: 1 }, { unique: true });
