import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { EncounterService } from '../../services/encounter.service';

@ApiTags('遭遇系统')
@Controller('encounter')
export class EncounterController {
  constructor(private encounterService: EncounterService) {}

  @Post('start')
  @ApiOperation({ summary: '生成野外遭遇' })
  async startEncounter(
    @Body()
    body: {
      playerLevel: number;
      partySize: number;
      race?: string;
    },
  ) {
    const monsters = this.encounterService.generateEncounter(
      body.playerLevel,
      body.partySize,
      body.race,
    );

    return {
      success: true,
      monsters,
      encounterType: 'wild',
    };
  }

  @Get('monsters')
  @ApiOperation({ summary: '获取怪物池' })
  async getMonsters(
    @Query('tier') tier?: number,
    @Query('race') race?: string,
  ) {
    if (tier) {
      return this.encounterService.getMonstersByTier(tier);
    }
    if (race) {
      return this.encounterService.getMonstersByRace(race);
    }
    return { message: '请提供 tier 或 race 参数' };
  }
}
