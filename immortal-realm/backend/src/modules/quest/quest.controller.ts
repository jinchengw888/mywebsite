import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { QuestService } from './quest.service';
import { AcceptQuestDto } from './dto/accept-quest.dto';
import { CompleteQuestDto } from './dto/complete-quest.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('quests')
@UseGuards(JwtAuthGuard)
export class QuestController {
  constructor(private readonly questService: QuestService) {}

  /**
   * 获取所有日常任务
   */
  @Get('daily')
  async getDailyQuests(@Request() req) {
    const characterId = req.user.characterId;
    return this.questService.getDailyQuests(characterId);
  }

  /**
   * 接受任务
   */
  @Post('accept')
  async acceptQuest(@Body() dto: AcceptQuestDto, @Request() req) {
    const characterId = req.user.characterId;
    return this.questService.acceptQuest(characterId, dto);
  }

  /**
   * 完成任务
   */
  @Post('complete')
  async completeQuest(@Body() dto: CompleteQuestDto, @Request() req) {
    const characterId = req.user.characterId;
    return this.questService.completeQuest(characterId, dto);
  }
}
