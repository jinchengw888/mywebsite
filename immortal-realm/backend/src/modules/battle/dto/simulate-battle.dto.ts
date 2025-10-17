import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsObject, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class BattleUnitDto {
  @ApiProperty({ description: '单位ID' })
  id: string;

  @ApiProperty({ description: '单位名称' })
  name: string;

  @ApiProperty({ description: '单位类型', enum: ['player', 'pet', 'enemy'] })
  type: string;

  @ApiProperty({ description: '阵营', enum: ['ally', 'enemy'] })
  side: string;

  @ApiProperty({ description: '气血' })
  hp: number;

  @ApiProperty({ description: '最大气血' })
  maxHp: number;

  @ApiProperty({ description: '法力' })
  mp: number;

  @ApiProperty({ description: '最大法力' })
  maxMp: number;

  @ApiProperty({ description: '物理攻击' })
  atk: number;

  @ApiProperty({ description: '物理防御' })
  def: number;

  @ApiProperty({ description: '法术攻击' })
  matk: number;

  @ApiProperty({ description: '法术防御' })
  mdef: number;

  @ApiProperty({ description: '速度' })
  spd: number;

  @ApiProperty({ description: '暴击率' })
  crit: number;

  @ApiProperty({ description: '技能列表', type: [Object] })
  @IsOptional()
  skills?: any[];
}

export class SimulateBattleDto {
  @ApiProperty({ 
    description: '我方队伍',
    type: [BattleUnitDto],
    example: [
      {
        id: 'player1',
        name: '测试玩家',
        type: 'player',
        side: 'ally',
        hp: 200,
        maxHp: 200,
        mp: 100,
        maxMp: 100,
        atk: 50,
        def: 25,
        matk: 35,
        mdef: 20,
        spd: 45,
        crit: 10,
        skills: [
          {
            id: 'thunder_strike',
            name: '雷霆一击',
            mpCost: 20,
            type: 'magic_damage',
            target: 'single',
            power: 120
          }
        ]
      }
    ]
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BattleUnitDto)
  allyTeam: BattleUnitDto[];

  @ApiProperty({ 
    description: '敌方队伍',
    type: [BattleUnitDto],
    example: [
      {
        id: 'enemy1',
        name: '史莱姆',
        type: 'enemy',
        side: 'enemy',
        hp: 50,
        maxHp: 50,
        mp: 0,
        maxMp: 0,
        atk: 15,
        def: 10,
        matk: 10,
        mdef: 8,
        spd: 30,
        crit: 2,
        skills: []
      }
    ]
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BattleUnitDto)
  enemyTeam: BattleUnitDto[];

  @ApiProperty({ 
    description: '玩家指令（可选，用于自动战斗测试）',
    required: false,
    type: [Object]
  })
  @IsOptional()
  @IsArray()
  actions?: any[];
}
