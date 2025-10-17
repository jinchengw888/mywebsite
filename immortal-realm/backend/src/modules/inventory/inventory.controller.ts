import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { UseItemDto } from './dto/use-item.dto';
import { EnhanceEquipmentDto } from './dto/enhance-equipment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('inventory')
@UseGuards(JwtAuthGuard)
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  /**
   * 获取背包
   */
  @Get()
  async getInventory(@Request() req) {
    const characterId = req.user.characterId;
    return this.inventoryService.getInventory(characterId);
  }

  /**
   * 使用物品
   */
  @Post('use')
  async useItem(@Body() dto: UseItemDto, @Request() req) {
    const characterId = req.user.characterId;
    return this.inventoryService.useItem(characterId, dto);
  }

  /**
   * 强化装备
   */
  @Post('enhance')
  async enhanceEquipment(@Body() dto: EnhanceEquipmentDto, @Request() req) {
    const characterId = req.user.characterId;
    return this.inventoryService.enhanceEquipment(characterId, dto);
  }
}
