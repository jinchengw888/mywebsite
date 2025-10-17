import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type MountDocument = Mount & Document;

@Schema({ timestamps: true })
export class Mount {
  @Prop({ required: true })
  mountId: string;

  @Prop({ required: true })
  ownerId: string; // 角色ID

  @Prop({ required: true })
  templateId: string; // 坐骑模板ID

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, enum: ['mortal', 'celestial', 'demon'] })
  race: string;

  @Prop({ required: true, default: 1 })
  level: number;

  @Prop({ required: true, default: 0 })
  exp: number;

  // 属性加成
  @Prop({ type: Object })
  bonusStats: {
    hp: number;
    atk: number;
    def: number;
    spd: number;
  };

  // 外观
  @Prop({ type: String })
  sprite: string;

  @Prop({ type: String })
  rarity: string; // common, rare, epic, legendary
}

export const MountSchema = SchemaFactory.createForClass(Mount);

MountSchema.index({ mountId: 1 }, { unique: true });
MountSchema.index({ ownerId: 1 });
