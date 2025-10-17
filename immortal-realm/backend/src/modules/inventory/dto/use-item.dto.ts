import { IsString, IsNumber, Min } from 'class-validator';

export class UseItemDto {
  @IsString()
  itemId: string; // 物品ID

  @IsNumber()
  @Min(1)
  quantity: number; // 使用数量
}
