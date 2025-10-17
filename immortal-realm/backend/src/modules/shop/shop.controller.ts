import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ShopService } from './shop.service';

@Controller('shop')
@UseGuards(JwtAuthGuard)
export class ShopController {
  constructor(private readonly shopService: ShopService) {}

  /**
   * 获取所有商店商品
   */
  @Get('all')
  getAllShops() {
    return {
      success: true,
      data: this.shopService.getShopItems(),
    };
  }

  /**
   * 获取角色可购买的商品
   */
  @Get(':characterId/:shopType')
  async getAvailableItems(
    @Param('characterId') characterId: string,
    @Param('shopType') shopType: string,
  ) {
    const items = await this.shopService.getAvailableItems(characterId, shopType);
    return {
      success: true,
      data: {
        shopType,
        items,
        total: items.length,
      },
    };
  }

  /**
   * 购买商品
   */
  @Post(':characterId/buy')
  async buyItem(
    @Param('characterId') characterId: string,
    @Body() body: {
      shopType: string;
      itemId: string;
      quantity?: number;
    },
  ) {
    const result = await this.shopService.buyItem(
      characterId,
      body.shopType,
      body.itemId,
      body.quantity || 1,
    );

    return {
      success: true,
      message: '购买成功',
      data: {
        item: result.item,
        totalCost: result.totalCost,
        character: {
          coins: result.character.coins,
          gems: result.character.gems,
          inventory: result.character.inventory,
        },
      },
    };
  }

  /**
   * 出售物品
   */
  @Post(':characterId/sell')
  async sellItem(
    @Param('characterId') characterId: string,
    @Body() body: {
      itemId: string;
      quantity?: number;
    },
  ) {
    const result = await this.shopService.sellItem(
      characterId,
      body.itemId,
      body.quantity || 1,
    );

    return {
      success: true,
      message: `出售成功，获得 ${result.coinsGained} 金币`,
      data: {
        coinsGained: result.coinsGained,
        character: {
          coins: result.character.coins,
          inventory: result.character.inventory,
        },
      },
    };
  }

  /**
   * 批量出售物品
   */
  @Post(':characterId/sell-multiple')
  async sellMultipleItems(
    @Param('characterId') characterId: string,
    @Body() body: {
      items: Array<{ itemId: string; quantity: number }>;
    },
  ) {
    const result = await this.shopService.sellMultipleItems(
      characterId,
      body.items,
    );

    return {
      success: true,
      message: `批量出售成功，获得 ${result.totalCoinsGained} 金币`,
      data: {
        totalCoinsGained: result.totalCoinsGained,
        character: {
          coins: result.character.coins,
          inventory: result.character.inventory,
        },
      },
    };
  }
}
