import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type PityCounterDocument = PityCounter & Document;

@Schema({ timestamps: true })
export class PityCounter {
  @Prop({ required: true })
  characterId: string;

  @Prop({ required: true })
  instanceId: string;

  @Prop({ required: true, default: 0 })
  pulls: number; // 当前抽数

  @Prop({ required: true, default: 10 })
  threshold: number; // 保底阈值

  @Prop({ type: Date })
  lastPullAt: Date;

  @Prop({ type: Date })
  lastPityAt: Date; // 上次触发保底时间
}

export const PityCounterSchema = SchemaFactory.createForClass(PityCounter);

// 复合索引
PityCounterSchema.index({ characterId: 1, instanceId: 1 }, { unique: true });
PityCounterSchema.index({ characterId: 1 });
