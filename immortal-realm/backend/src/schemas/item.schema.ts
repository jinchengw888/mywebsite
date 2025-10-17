import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ItemDocument = Item & Document;

@Schema({ timestamps: true })
export class Item {
  @Prop({ required: true })
  itemId: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, enum: ['consumable', 'material', 'tool', 'gem', 'quest'] })
  type: string;

  @Prop({ required: true, enum: ['common', 'excellent', 'rare', 'epic', 'legendary'] })
  rarity: string;

  @Prop({ default: true })
  stackable: boolean;

  @Prop({ default: 99 })
  maxStack: number;

  @Prop({ type: Object })
  effects: {
    type?: string;
    value?: number;
    duration?: number;
    bonus?: number;
  };

  @Prop({ default: 0 })
  sellPrice: number;

  @Prop({ default: 0 })
  buyPrice: number;

  @Prop({ default: 0 })
  gemPrice: number; // 仙玉价格

  @Prop()
  description: string;

  @Prop()
  icon: string;
}

export const ItemSchema = SchemaFactory.createForClass(Item);

// 索引
ItemSchema.index({ itemId: 1 }, { unique: true });
ItemSchema.index({ type: 1 });
ItemSchema.index({ rarity: 1 });
