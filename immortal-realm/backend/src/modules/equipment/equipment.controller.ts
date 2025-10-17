import { Controller, Post, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { EquipmentService } from './equipment.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('装备系统')
@Controller('equipment')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class EquipmentController {
  constructor(private equipmentService: EquipmentService) {}

  @Post('equip')
  @ApiOperation({ summary: '穿戴装备' })
  async equipItem(
    @Request() req,
    @Body() body: { itemId: string; slot: string },
  ) {
    const characterId = req.user.sub;
    return this.equipmentService.equipItem(
      characterId,
      body.itemId,
      body.slot,
    );
  }

  @Delete('unequip/:slot')
  @ApiOperation({ summary: '卸下装备' })
  async unequipItem(@Request() req, @Param('slot') slot: string) {
    const characterId = req.user.sub;
    return this.equipmentService.unequipItem(characterId, slot);
  }
}
