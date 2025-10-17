import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type CharacterDocument = Character & Document;

@Schema({ timestamps: true })
export class Character {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  userId: string;

  // 种族与门派
  @Prop({ required: true, enum: ['mortal', 'celestial', 'demon'] })
  race: string; // 凡民/上仙/地魔

  @Prop({ required: true, enum: ['male', 'female'] })
  gender: string;

  @Prop({ required: true, enum: ['tianxuan', 'jianxin', 'lingyin', 'youming', 'wudang', 'shaolin', 'emei', 'tangmen', 'beggars'] })
  sect: string;

  // 外观
  @Prop({ 
    required: true,
    type: Object
  })
  appearance: {
    bodyType: string; // race_gender 组合，如 'mortal_male'
    hairStyle: number; // 1-3
    hairColor: string;
    faceStyle: number; // 1-3
  };

  @Prop({ required: true, default: 1 })
  level: number;

  @Prop({ required: true, default: 0 })
  exp: number;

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
  atk: number; // 物理攻击

  @Prop({ required: true })
  def: number; // 物理防御

  @Prop({ required: true })
  matk: number; // 法术攻击

  @Prop({ required: true })
  mdef: number; // 法术防御

  @Prop({ required: true })
  spd: number; // 速度

  @Prop({ required: true, default: 5 })
  crit: number; // 暴击率

  @Prop({ required: true, default: 0 })
  hitRate: number; // 命中率加成

  @Prop({ required: true, default: 0 })
  resistCtrl: number; // 控制抗性基础值

  @Prop({ required: true, default: 0 })
  luck: number; // 幸运值（速度平手时决胜）

  @Prop({ required: true, default: 0 })
  rage: number; // 怒气值 (0-100)

  @Prop({ required: true, default: 100 })
  maxRage: number;

  // 货币
  @Prop({ required: true, default: 1000 })
  coins: number; // 金币（改名为coins）

  @Prop({ required: true, default: 100 })
  gems: number; // 仙玉

  // 体力系统
  @Prop({ required: true, default: 120 })
  stamina: number;

  @Prop({ required: true, default: 120 })
  maxStamina: number;

  @Prop({ type: Date })
  lastStaminaRecover: Date;

  @Prop({ type: Date })
  lastDailyReset: Date; // 上次日常重置时间（凌晨5点）

  // 技能
  @Prop({ type: [String], default: [] })
  learnedSkills: string[];

  @Prop({ default: 0 })
  skillPoints: number;

  // 装备
  @Prop({ type: Object, default: {} })
  equipment: {
    weapon?: string; // 武器ID
    helmet?: string; // 帽子ID
    armor?: string; // 衣服ID
    pants?: string; // 裤子ID
    boots?: string; // 鞋子ID
  };

  @Prop({ type: String })
  weaponType?: string; // 'sword' | 'spear' | 'staff' | 'blade'

  // 背包
  @Prop({ type: [Object], default: [] })
  inventory: Array<{
    itemId: string;
    quantity: number;
    enhanceLevel?: number;
    gems?: string[];
  }>;

  // 宠物与坐骑
  @Prop({ type: [String], default: [] })
  pets: string[]; // 宠物ID数组 (最多6个)

  @Prop({ type: String })
  activePet?: string; // 当前出战宠物

  @Prop({ type: [String], default: [] })
  mounts: string[]; // 坐骑ID数组 (最多3个)

  @Prop({ type: String })
  activeMount?: string; // 当前骑乘坐骑

  // 任务进度
  @Prop({ type: Object, default: {} })
  dailyProgress: {
    wildKills?: number; // 野外击杀次数
    exorcismRounds?: number; // 降魔已完成轮数 (0-3)
    exorcismBattles?: number; // 当前轮次战斗数 (0-10)
    dungeons?: { [key: string]: number }; // 副本次数
  };

  // 位置信息
  @Prop({ type: Object, default: { mapId: 'main_city', x: 0, y: 0 } })
  position: {
    mapId: string;
    x: number;
    y: number;
  };

  // 阵型
  @Prop({ default: 'sky' })
  formation: string; // 天覆/地载/风扬/云垂/龙飞/虎翼/鸟翔/蛇蟠/鱼鳞

  // 社交
  @Prop({ type: [String], default: [] })
  friends: string[];

  @Prop({ type: String })
  guildId?: string;

  // 统计
  @Prop({ default: 0 })
  totalBattles: number;

  @Prop({ default: 0 })
  wins: number;

  @Prop({ default: 0 })
  losses: number;
}

export const CharacterSchema = SchemaFactory.createForClass(Character);

// 索引
CharacterSchema.index({ userId: 1 });
CharacterSchema.index({ name: 1 }, { unique: true });
CharacterSchema.index({ level: -1 });
