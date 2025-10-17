import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { StaminaService } from './stamina.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CharacterService } from '../character/character.service';

@ApiTags('体力')
@Controller('stamina')
export class StaminaController {
  constructor(
    private readonly staminaService: StaminaService,
    private readonly characterService: CharacterService,
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取体力信息' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getStamina(@Request() req) {
    const character = await this.characterService.getCharacter(req.user.userId);
    if (!character.character) {
      return {
        success: false,
        message: '角色不存在',
      };
    }

    return this.staminaService.getStamina(character.character.id);
  }
}
