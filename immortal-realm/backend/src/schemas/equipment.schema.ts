import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type EquipmentDocument = Equipment & Document;

@Schema({ timestamps: true })
export class Equipment {
  @Prop({ required: true })
  equipId: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, enum: ['weapon', 'armor', 'helmet', 'boots', 'necklace', 'ring', 'pants', 'accessory'] })
  slot: string;

  @Prop({ required: true, enum: ['weapon', 'armor', 'helmet', 'boots', 'necklace', 'ring', 'pants', 'accessory'] })
  type: string; // 装备类型

  @Prop({ required: true, enum: ['common', 'excellent', 'rare', 'epic', 'legendary', 'uncommon'] })
  rarity: string;

  @Prop({ required: true })
  level: number; // 装备等级要求

  @Prop()
  ownerId: string; // 装备所有者ID

  // 基础属性
  @Prop({ type: Object, default: {} })
  baseStats: {
    hp?: number;
    mp?: number;
    atk?: number;
    def?: number;
    matk?: number;
    mdef?: number;
    spd?: number;
    crit?: number;
  };

  // 当前属性（包含强化加成）
  @Prop({ type: Object, default: {} })
  stats: {
    hp?: number;
    mp?: number;
    atk?: number;
    def?: number;
    matk?: number;
    mdef?: number;
    spd?: number;
    crit?: number;
  };

  // 主属性
  @Prop({ type: Object, required: true })
  mainStat: {
    type: string; // 'atk', 'def', 'hp', 'matk', 'mdef', 'spd'
    value: number;
  };

  // 副属性
  @Prop({ type: [Object], default: [] })
  subStats: Array<{
    type: string;
    value: number;
  }>;

  // 强化等级
  @Prop({ default: 0, min: 0, max: 15 })
  enhanceLevel: number;

  // 最大强化等级
  @Prop({ default: 15 })
  maxEnhanceLevel: number;

  // 宝石槽
  @Prop({ default: 0 })
  gemSlots: number;

  @Prop({ type: [String], default: [] })
  gems: string[]; // 已镶嵌的宝石ID

  // 绑定状态
  @Prop({ default: true })
  bound: boolean; // 所有装备默认绑定

  @Prop()
  bindTo: string; // 绑定的角色ID

  // 锁定状态（防止误操作）
  @Prop({ default: false })
  locked: boolean;

  @Prop()
  icon: string;

  @Prop()
  description: string;

  @Prop({ default: 0 })
  price: number; // 装备价格
}

export const EquipmentSchema = SchemaFactory.createForClass(Equipment);

// 索引
EquipmentSchema.index({ equipId: 1 });
EquipmentSchema.index({ bindTo: 1 });
EquipmentSchema.index({ slot: 1 });
EquipmentSchema.index({ rarity: 1 });
