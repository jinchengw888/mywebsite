import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type PetDocument = Pet & Document;

@Schema({ timestamps: true })
export class Pet {
  @Prop({ required: true })
  ownerId: string; // 角色ID

  @Prop({ required: true })
  templateId: string; // 宠物模板ID (如 'spirit_fox')

  @Prop({ required: true })
  name: string; // 宠物昵称

  @Prop({ required: true })
  level: number;

  @Prop({ required: true, default: 0 })
  exp: number;

  // 当前属性
  @Prop({ required: true })
  hp: number;

  @Prop({ required: true })
  maxHp: number;

  @Prop({ required: true })
  atk: number;

  @Prop({ required: true })
  def: number;

  @Prop({ required: true })
  matk: number;

  @Prop({ required: true })
  mdef: number;

  @Prop({ required: true })
  spd: number;

  // 资质 (0-100)
  @Prop({ type: Object, required: true })
  aptitude: {
    hp: number;
    atk: number;
    def: number;
    matk: number;
    mdef: number;
    spd: number;
  };

  // 技能
  @Prop({ type: [String], required: true })
  skills: string[]; // 最多4个技能

  // 装备
  @Prop({ type: String })
  collar?: string; // 项圈

  @Prop({ type: String })
  armor?: string; // 护甲

  @Prop({ type: String })
  accessory?: string; // 饰品

  // 稀有度
  @Prop({ required: true, enum: ['common', 'excellent', 'rare', 'epic', 'legendary'] })
  rarity: string;

  // 类型
  @Prop({ required: true, enum: ['attack', 'magic', 'defense', 'support', 'speed'] })
  type: string;

  // 统计
  @Prop({ default: 0 })
  totalBattles: number;
}

export const PetSchema = SchemaFactory.createForClass(Pet);

// 索引
PetSchema.index({ ownerId: 1 });
PetSchema.index({ templateId: 1 });
