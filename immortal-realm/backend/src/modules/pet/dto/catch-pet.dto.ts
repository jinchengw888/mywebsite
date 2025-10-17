import { IsString, IsOptional } from 'class-validator';

export class CatchPetDto {
  @IsString()
  petTemplateId: string; // 宠物模板ID

  @IsOptional()
  @IsString()
  itemId?: string; // 使用的捕捉道具ID (可选，提升成功率)
}
