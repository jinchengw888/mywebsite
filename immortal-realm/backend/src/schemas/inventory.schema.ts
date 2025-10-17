import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type InventoryDocument = Inventory & Document;

@Schema({ timestamps: true })
export class Inventory {
  @Prop({ required: true })
  ownerId: string; // 角色ID

  // 物品列表
  @Prop({ type: [Object], default: [] })
  items: Array<{
    itemId: string;
    quantity: number;
  }>;

  // 装备列表
  @Prop({ type: [String], default: [] })
  equips: string[]; // 装备ID数组

  // 背包容量
  @Prop({ default: 100 })
  capacity: number;

  // 装备栏容量
  @Prop({ default: 50 })
  equipCapacity: number;
}

export const InventorySchema = SchemaFactory.createForClass(Inventory);

// 索引
InventorySchema.index({ ownerId: 1 }, { unique: true });
