import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ExorcismService } from '../../services/exorcism.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('降魔任务')
@Controller('exorcism')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ExorcismController {
  constructor(private exorcismService: ExorcismService) {}

  @Get('progress')
  @ApiOperation({ summary: '获取今日降魔进度' })
  async getProgress(@Request() req) {
    // 从用户获取角色ID - 需要先实现获取当前角色的逻辑
    const characterId = req.user.sub; // 暂时使用userId
    return this.exorcismService.getTodayProgress(characterId);
  }

  @Post('start')
  @ApiOperation({ summary: '开始降魔战斗' })
  async startBattle(
    @Request() req,
    @Body() body: { characterLevel: number },
  ) {
    const characterId = req.user.sub;
    return this.exorcismService.startExorcismBattle(
      characterId,
      body.characterLevel,
    );
  }

  @Post('complete')
  @ApiOperation({ summary: '完成降魔战斗' })
  async completeBattle(@Request() req, @Body() body: { victory: boolean }) {
    const characterId = req.user.sub;
    return this.exorcismService.completeBattle(characterId, body.victory);
  }

  @Post('claim-reward')
  @ApiOperation({ summary: '领取轮次奖励' })
  async claimReward(@Request() req, @Body() body: { round: number }) {
    const characterId = req.user.sub;
    return this.exorcismService.claimRoundReward(characterId, body.round);
  }
}
