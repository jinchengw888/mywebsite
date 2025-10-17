import { IsString } from 'class-validator';

export class EnhanceEquipmentDto {
  @IsString()
  equipmentId: string; // 装备ID
}
