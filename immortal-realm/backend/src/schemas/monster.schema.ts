import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type MonsterDocument = Monster & Document;

@Schema({ timestamps: true })
export class Monster {
  @Prop({ required: true })
  monsterId: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, enum: ['mortal', 'celestial', 'demon'] })
  race: string;

  @Prop({ required: true })
  level: number;

  @Prop({ required: true, enum: ['melee', 'ranged', 'support'] })
  aiType: string;

  // 基础属性
  @Prop({ required: true })
  hp: number;

  @Prop({ required: true })
  maxHp: number;

  @Prop({ required: true })
  mp: number;

  @Prop({ required: true })
  maxMp: number;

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

  @Prop({ default: 5 })
  crit: number;

  // 技能
  @Prop({ type: [String], default: [] })
  skills: string[];

  // 掉落
  @Prop({ type: Object })
  drops: {
    exp: number;
    coins: number;
    items?: Array<{ itemId: string; chance: number; quantity: number }>;
  };

  // 外观
  @Prop({ type: String })
  sprite?: string;

  @Prop({ type: String })
  description?: string;
}

export const MonsterSchema = SchemaFactory.createForClass(Monster);

MonsterSchema.index({ monsterId: 1 }, { unique: true });
MonsterSchema.index({ level: 1 });
MonsterSchema.index({ race: 1 });
