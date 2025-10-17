import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type CharacterQuestDocument = CharacterQuest & Document;

@Schema({ timestamps: true })
export class CharacterQuest {
  @Prop({ required: true })
  characterId: string;

  @Prop({ required: true })
  questId: string;

  @Prop({ required: true, enum: ['active', 'completed', 'failed', 'abandoned'] })
  status: string;

  // 当前进度
  @Prop({ type: [Object], default: [] })
  progress: Array<{
    stepId: string;
    current: number;
    required: number;
    completed: boolean;
  }>;

  // 今日完成次数（用于日常任务）
  @Prop({ default: 0 })
  todayCount: number;

  @Prop({ type: Date })
  acceptedAt: Date;

  @Prop({ type: Date })
  completedAt: Date;
}

export const CharacterQuestSchema = SchemaFactory.createForClass(CharacterQuest);

// 索引
CharacterQuestSchema.index({ characterId: 1, questId: 1 }, { unique: true });
CharacterQuestSchema.index({ characterId: 1, status: 1 });
CharacterQuestSchema.index({ completedAt: -1 });
