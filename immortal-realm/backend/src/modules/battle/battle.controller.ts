import { Controller, Post, Body, UseGuards, Request, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { BattleService } from './battle.service';
import { SimulateBattleDto, BattleActionDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('战斗')
@Controller('battle')
export class BattleController {
  constructor(private readonly battleService: BattleService) {}

  @Post('simulate')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '模拟战斗（测试用）' })
  @ApiResponse({ status: 200, description: '战斗模拟成功' })
  async simulate(@Body() dto: SimulateBattleDto, @Request() req) {
    return this.battleService.simulate(dto, req.user.userId);
  }

  @Post('instance/:instanceId/start')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '开始副本战斗' })
  @ApiResponse({ status: 200, description: '战斗开始' })
  @ApiResponse({ status: 400, description: '体力不足或次数已用完' })
  async startInstance(
    @Param('instanceId') instanceId: string,
    @Request() req
  ) {
    return this.battleService.startInstance(instanceId, req.user.userId);
  }

  @Post('instance/:battleId/action')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '提交战斗指令' })
  @ApiResponse({ status: 200, description: '指令执行成功' })
  async submitAction(
    @Param('battleId') battleId: string,
    @Body() dto: BattleActionDto,
    @Request() req
  ) {
    return this.battleService.submitAction(battleId, dto, req.user.userId);
  }

  @Get('instance/:battleId/state')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取战斗状态' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getBattleState(
    @Param('battleId') battleId: string,
    @Request() req
  ) {
    return this.battleService.getBattleState(battleId, req.user.userId);
  }

  @Post('instance/:battleId/finish')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '结束战斗并结算' })
  @ApiResponse({ status: 200, description: '结算成功' })
  async finishBattle(
    @Param('battleId') battleId: string,
    @Request() req
  ) {
    return this.battleService.finishBattle(battleId, req.user.userId);
  }
}
