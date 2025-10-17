import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type AuditLogDocument = AuditLog & Document;

@Schema({ timestamps: true })
export class AuditLog {
  @Prop({ required: true })
  userId: string;

  @Prop({ required: true })
  action: string;

  @Prop({ required: true })
  method: string;

  @Prop({ required: true })
  path: string;

  @Prop()
  payloadHash: string;

  @Prop()
  ip: string;

  @Prop()
  userAgent: string;

  @Prop({ type: Date, default: Date.now })
  timestamp: Date;

  @Prop()
  statusCode: number;

  @Prop()
  duration: number; // 毫秒
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);

// 索引
AuditLogSchema.index({ userId: 1, timestamp: -1 });
AuditLogSchema.index({ timestamp: -1 });
AuditLogSchema.index({ action: 1 });
