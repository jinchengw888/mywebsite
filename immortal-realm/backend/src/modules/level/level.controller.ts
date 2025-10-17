import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { LevelService } from './level.service';

@Controller('level')
@UseGuards(JwtAuthGuard)
export class LevelController {
  constructor(private readonly levelService: LevelService) {}

  /**
   * 获取角色等级信息
   */
  @Get(':characterId')
  async getLevelInfo(@Param('characterId') characterId: string) {
    return this.levelService.getLevelInfo(characterId);
  }

  /**
   * 添加经验值（测试用）
   */
  @Post(':characterId/add-exp')
  async addExp(
    @Param('characterId') characterId: string,
    @Body() body: { exp: number; reason?: string },
  ) {
    const result = await this.levelService.addExp(characterId, body.exp);
    
    return {
      success: true,
      message: result.leveledUp 
        ? `恭喜升级！等级提升 ${result.levelsGained} 级` 
        : '获得经验值',
      data: {
        character: {
          id: result.character._id,
          name: result.character.name,
          level: result.character.level,
          exp: result.character.exp,
          hp: result.character.hp,
          maxHp: result.character.maxHp,
          mp: result.character.mp,
          maxMp: result.character.maxMp,
          atk: result.character.atk,
          def: result.character.def,
          matk: result.character.matk,
          mdef: result.character.mdef,
          spd: result.character.spd,
          skillPoints: result.character.skillPoints,
          coins: result.character.coins,
          gems: result.character.gems,
        },
        leveledUp: result.leveledUp,
        levelsGained: result.levelsGained,
        rewards: result.rewards,
      },
    };
  }

  /**
   * 计算活动经验奖励
   */
  @Post('calculate-exp')
  async calculateExpReward(
    @Body() body: { 
      activityType: string; 
      params?: any 
    },
  ) {
    const exp = this.levelService.calculateExpReward(body.activityType, body.params || {});
    
    return {
      success: true,
      data: {
        activityType: body.activityType,
        expReward: exp,
        params: body.params,
      },
    };
  }

  /**
   * 获取等级排行榜
   */
  @Get('leaderboard/:limit?')
  async getLeaderboard(@Param('limit') limit?: string) {
    const leaderboard = await this.levelService.getLevelLeaderboard(
      limit ? parseInt(limit) : 100,
    );
    
    return {
      success: true,
      data: {
        leaderboard,
        total: leaderboard.length,
      },
    };
  }

  /**
   * 批量添加经验（管理员功能）
   */
  @Post('batch-add-exp')
  async batchAddExp(
    @Body() body: { 
      updates: Array<{ 
        characterId: string; 
        exp: number; 
        reason: string 
      }> 
    },
  ) {
    const results = await this.levelService.batchAddExp(body.updates);
    
    return {
      success: true,
      message: '批量添加经验完成',
      data: {
        results,
        total: results.length,
        succeeded: results.filter(r => r.success).length,
        failed: results.filter(r => !r.success).length,
      },
    };
  }
}
