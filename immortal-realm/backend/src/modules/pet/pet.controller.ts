import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { PetService } from './pet.service';
import { CatchPetDto } from './dto/catch-pet.dto';
import { ActivatePetDto } from './dto/activate-pet.dto';
import { LearnSkillDto } from './dto/learn-skill.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('pets')
@UseGuards(JwtAuthGuard)
export class PetController {
  constructor(private readonly petService: PetService) {}

  /**
   * 获取角色的所有宠物
   */
  @Get()
  async findAll(@Request() req) {
    const characterId = req.user.characterId;
    return this.petService.findByCharacter(characterId);
  }

  /**
   * 获取单个宠物详情
   */
  @Get(':id')
  async findOne(@Param('id') id: string, @Request() req) {
    const characterId = req.user.characterId;
    return this.petService.findOne(id, characterId);
  }

  /**
   * 捕捉宠物
   */
  @Post('catch')
  async catchPet(@Body() dto: CatchPetDto, @Request() req) {
    const characterId = req.user.characterId;
    return this.petService.catchPet(characterId, dto);
  }

  /**
   * 激活宠物 (设为出战)
   */
  @Post('activate')
  async activatePet(@Body() dto: ActivatePetDto, @Request() req) {
    const characterId = req.user.characterId;
    return this.petService.activatePet(characterId, dto);
  }

  /**
   * 学习技能
   */
  @Post('learn')
  async learnSkill(@Body() dto: LearnSkillDto, @Request() req) {
    const characterId = req.user.characterId;
    return this.petService.learnSkill(characterId, dto);
  }
}
