import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type BattleLogDocument = BattleLog & Document;

@Schema({ timestamps: true })
export class BattleLog {
  @Prop({ required: true })
  battleId: string;

  // 参与者
  @Prop({ type: [String], required: true })
  participants: string[]; // 角色ID数组

  // 战斗类型
  @Prop({ required: true, enum: ['daily', 'dungeon', 'pvp', 'boss'] })
  battleType: string;

  // 随机种子（用于战斗回放）
  @Prop({ required: true })
  seed: number;

  // 回合记录（精简版，仅关键信息）
  @Prop({ type: [Object], default: [] })
  turns: Array<{
    round: number;
    actions: Array<{
      actorId: string;
      type: string;
      targetId?: string;
      skillId?: string;
      damage?: number;
      heal?: number;
    }>;
  }>;

  // 掉落物品
  @Prop({ type: [Object], default: [] })
  drops: Array<{
    itemId: string;
    quantity: number;
    rarity: string;
  }>;

  // 战斗结果
  @Prop({ required: true, enum: ['victory', 'defeat', 'escape'] })
  result: string;

  // 奖励
  @Prop({ type: Object })
  rewards: {
    exp?: number;
    coins?: number;
    items?: Array<{ itemId: string; quantity: number }>;
  };

  // 战斗时长（秒）
  @Prop()
  duration: number;

  // 总回合数
  @Prop()
  totalRounds: number;
}

export const BattleLogSchema = SchemaFactory.createForClass(BattleLog);

// 索引
BattleLogSchema.index({ battleId: 1 });
BattleLogSchema.index({ participants: 1 });
BattleLogSchema.index({ createdAt: -1 });
BattleLogSchema.index({ battleType: 1 });
