import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum } from 'class-validator';

export class BattleActionDto {
  @ApiProperty({ description: '行动者ID', example: 'player' })
  @IsString()
  actorId: string;

  @ApiProperty({ 
    description: '行动类型', 
    enum: ['attack', 'skill', 'item', 'defend', 'escape'],
    example: 'skill'
  })
  @IsEnum(['attack', 'skill', 'item', 'defend', 'escape'])
  type: string;

  @ApiProperty({ description: '技能ID（type=skill时必填）', required: false, example: 'thunder_strike' })
  @IsOptional()
  @IsString()
  skillId?: string;

  @ApiProperty({ description: '目标ID', required: false, example: 'enemy1' })
  @IsOptional()
  @IsString()
  targetId?: string;

  @ApiProperty({ description: '物品ID（type=item时必填）', required: false })
  @IsOptional()
  @IsString()
  itemId?: string;
}
