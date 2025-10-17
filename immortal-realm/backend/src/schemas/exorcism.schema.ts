import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ExorcismDocument = Exorcism & Document;

/**
 * 降魔任务记录
 * 每日3轮，每轮10场战斗
 */
@Schema({ timestamps: true })
export class Exorcism {
  @Prop({ required: true })
  characterId: string;

  @Prop({ required: true })
  date: string; // YYYY-MM-DD

  @Prop({ required: true, default: 0 })
  completedRounds: number; // 已完成轮数 (0-3)

  @Prop({ required: true, default: 0 })
  currentRoundBattles: number; // 当前轮次战斗数 (0-10)

  @Prop({ type: [Object], default: [] })
  rewards: Array<{
    round: number;
    exp: number;
    coins: number;
    items: Array<{ itemId: string; quantity: number }>;
  }>;

  @Prop({ default: false })
  isCompleted: boolean; // 今日是否全部完成
}

export const ExorcismSchema = SchemaFactory.createForClass(Exorcism);

ExorcismSchema.index({ characterId: 1, date: 1 }, { unique: true });
