import { Controller, Get, Post, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DailyService } from './daily.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('每日任务')
@Controller('daily')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DailyController {
  constructor(private dailyService: DailyService) {}

  @Get('progress')
  @ApiOperation({ summary: '获取今日任务进度' })
  async getProgress(@Request() req) {
    const characterId = req.user.sub;
    return this.dailyService.getTodayProgress(characterId);
  }

  @Post('add-kill')
  @ApiOperation({ summary: '添加野外击杀' })
  async addKill(@Request() req) {
    const characterId = req.user.sub;
    return this.dailyService.addWildKill(characterId);
  }

  @Post('claim-reward')
  @ApiOperation({ summary: '领取每日奖励' })
  async claimReward(@Request() req) {
    const characterId = req.user.sub;
    return this.dailyService.claimReward(characterId);
  }
}
