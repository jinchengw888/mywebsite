import { IsString, IsOptional, IsNumber, Min, Max } from 'class-validator';

export class LearnSkillDto {
  @IsString()
  petId: string; // 宠物ID

  @IsString()
  skillBookId: string; // 技能书ID

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(3)
  slotIndex?: number; // 要替换的技能槽位 (0-3)，如果满了需要指定
}
