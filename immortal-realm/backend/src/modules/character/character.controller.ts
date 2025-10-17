import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { CharacterService } from './character.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateCharacterDto } from './dto/create-character.dto';

@ApiTags('角色')
@Controller('character')
export class CharacterController {
  constructor(private readonly characterService: CharacterService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取角色信息' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getCharacter(@Request() req) {
    return this.characterService.getCharacter(req.user.userId);
  }

  @Post('create')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '创建角色' })
  @ApiResponse({ status: 201, description: '创建成功' })
  @ApiResponse({ status: 400, description: '角色名已存在或已有角色' })
  async createCharacter(@Body() dto: CreateCharacterDto, @Request() req) {
    return this.characterService.createCharacter(req.user.userId, dto.name, dto.sect);
  }
}
