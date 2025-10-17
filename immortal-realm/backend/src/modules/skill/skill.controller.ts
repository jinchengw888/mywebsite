import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SkillService } from './skill.service';

@Controller('skill')
@UseGuards(JwtAuthGuard)
export class SkillController {
  constructor(private readonly skillService: SkillService) {}

  /**
   * 获取所有门派技能
   */
  @Get('all')
  getAllSkills() {
    return {
      success: true,
      data: this.skillService.getAllSkills(),
    };
  }

  /**
   * 获取角色可学习的技能
   */
  @Get(':characterId/available')
  async getAvailableSkills(@Param('characterId') characterId: string) {
    const skills = await this.skillService.getAvailableSkills(characterId);
    return {
      success: true,
      data: {
        skills,
        total: skills.length,
      },
    };
  }

  /**
   * 获取角色已学习的技能
   */
  @Get(':characterId/learned')
  async getLearnedSkills(@Param('characterId') characterId: string) {
    const skills = await this.skillService.getLearnedSkills(characterId);
    return {
      success: true,
      data: {
        skills,
        total: skills.length,
      },
    };
  }

  /**
   * 学习技能
   */
  @Post(':characterId/learn')
  async learnSkill(
    @Param('characterId') characterId: string,
    @Body() body: { skillId: string },
  ) {
    const character = await this.skillService.learnSkill(characterId, body.skillId);
    
    return {
      success: true,
      message: '成功学习技能',
      data: {
        character: {
          id: character._id,
          name: character.name,
          skillPoints: character.skillPoints,
          learnedSkills: character.learnedSkills,
        },
      },
    };
  }

  /**
   * 重置技能
   */
  @Post(':characterId/reset')
  async resetSkills(@Param('characterId') characterId: string) {
    const character = await this.skillService.resetSkills(characterId);
    
    return {
      success: true,
      message: '技能已重置',
      data: {
        character: {
          id: character._id,
          name: character.name,
          skillPoints: character.skillPoints,
          learnedSkills: character.learnedSkills,
          gems: character.gems,
        },
      },
    };
  }
}
