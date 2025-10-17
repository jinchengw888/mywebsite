import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength, MaxLength, IsEnum } from 'class-validator';

export class CreateCharacterDto {
  @ApiProperty({ 
    description: '角色名称',
    example: '我的仙灵',
    minLength: 2,
    maxLength: 12
  })
  @IsString()
  @MinLength(2, { message: '角色名至少2个字符' })
  @MaxLength(12, { message: '角色名最多12个字符' })
  name: string;

  @ApiProperty({ 
    description: '门派ID',
    enum: ['tianxuan', 'jianxin', 'lingyin', 'youming'],
    example: 'tianxuan'
  })
  @IsEnum(['tianxuan', 'jianxin', 'lingyin', 'youming'], { message: '无效的门派' })
  sect: string;
}
