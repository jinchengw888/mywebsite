import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Character, CharacterDocument } from '../../schemas/character.schema';
import { Item, ItemDocument } from '../../schemas/item.schema';

// 商店商品接口
export interface ShopItem {
  id: string;
  name: string;
  description: string;
  type: 'consumable' | 'equipment' | 'gem' | 'material' | 'special';
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  price: {
    coins?: number;
    gems?: number;
  };
  stock: number; // -1 表示无限
  refreshDaily: boolean;
  levelRequirement: number;
  vipRequirement?: number;
}

@Injectable()
export class ShopService {
  constructor(
    @InjectModel(Character.name)
    private characterModel: Model<CharacterDocument>,
    @InjectModel(Item.name)
    private itemModel: Model<ItemDocument>,
  ) {}

  /**
   * 获取商店商品列表
   */
  getShopItems(): Record<string, ShopItem[]> {
    return {
      // 普通商店
      general: [
        {
          id: 'hp_potion_small',
          name: '小型生命药水',
          description: '恢复500点生命值',
          type: 'consumable',
          rarity: 'common',
          price: { coins: 100 },
          stock: -1,
          refreshDaily: false,
          levelRequirement: 1,
        },
        {
          id: 'hp_potion_medium',
          name: '中型生命药水',
          description: '恢复1500点生命值',
          type: 'consumable',
          rarity: 'uncommon',
          price: { coins: 300 },
          stock: -1,
          refreshDaily: false,
          levelRequirement: 10,
        },
        {
          id: 'hp_potion_large',
          name: '大型生命药水',
          description: '恢复3000点生命值',
          type: 'consumable',
          rarity: 'rare',
          price: { coins: 800 },
          stock: -1,
          refreshDaily: false,
          levelRequirement: 30,
        },
        {
          id: 'mp_potion_small',
          name: '小型法力药水',
          description: '恢复300点法力值',
          type: 'consumable',
          rarity: 'common',
          price: { coins: 80 },
          stock: -1,
          refreshDaily: false,
          levelRequirement: 1,
        },
        {
          id: 'mp_potion_medium',
          name: '中型法力药水',
          description: '恢复1000点法力值',
          type: 'consumable',
          rarity: 'uncommon',
          price: { coins: 250 },
          stock: -1,
          refreshDaily: false,
          levelRequirement: 10,
        },
        {
          id: 'revive_scroll',
          name: '复活卷轴',
          description: '复活一个死亡的队友',
          type: 'consumable',
          rarity: 'rare',
          price: { coins: 1000 },
          stock: -1,
          refreshDaily: false,
          levelRequirement: 20,
        },
      ],

      // 装备商店
      equipment: [
        {
          id: 'iron_sword',
          name: '铁剑',
          description: '普通的铁制长剑',
          type: 'equipment',
          rarity: 'common',
          price: { coins: 500 },
          stock: -1,
          refreshDaily: false,
          levelRequirement: 1,
        },
        {
          id: 'steel_sword',
          name: '钢剑',
          description: '精钢打造的长剑',
          type: 'equipment',
          rarity: 'uncommon',
          price: { coins: 2000 },
          stock: -1,
          refreshDaily: false,
          levelRequirement: 10,
        },
        {
          id: 'mithril_sword',
          name: '秘银剑',
          description: '秘银锻造的神兵',
          type: 'equipment',
          rarity: 'rare',
          price: { coins: 10000 },
          stock: -1,
          refreshDaily: false,
          levelRequirement: 30,
        },
      ],

      // 宝石商店
      gem: [
        {
          id: 'gem_atk_1',
          name: '攻击宝石Lv.1',
          description: '增加10点攻击力',
          type: 'gem',
          rarity: 'common',
          price: { coins: 500 },
          stock: -1,
          refreshDaily: false,
          levelRequirement: 10,
        },
        {
          id: 'gem_atk_2',
          name: '攻击宝石Lv.2',
          description: '增加25点攻击力',
          type: 'gem',
          rarity: 'uncommon',
          price: { coins: 1500 },
          stock: -1,
          refreshDaily: false,
          levelRequirement: 20,
        },
        {
          id: 'gem_def_1',
          name: '防御宝石Lv.1',
          description: '增加10点防御力',
          type: 'gem',
          rarity: 'common',
          price: { coins: 500 },
          stock: -1,
          refreshDaily: false,
          levelRequirement: 10,
        },
        {
          id: 'gem_hp_1',
          name: '生命宝石Lv.1',
          description: '增加100点生命值',
          type: 'gem',
          rarity: 'common',
          price: { coins: 600 },
          stock: -1,
          refreshDaily: false,
          levelRequirement: 10,
        },
      ],

      // 特殊商店（仙玉购买）
      special: [
        {
          id: 'exp_scroll',
          name: '经验卷轴',
          description: '获得5000点经验值',
          type: 'special',
          rarity: 'rare',
          price: { gems: 50 },
          stock: 10,
          refreshDaily: true,
          levelRequirement: 1,
        },
        {
          id: 'skill_reset_scroll',
          name: '技能重置卷轴',
          description: '重置所有技能点',
          type: 'special',
          rarity: 'epic',
          price: { gems: 100 },
          stock: -1,
          refreshDaily: false,
          levelRequirement: 15,
        },
        {
          id: 'stamina_potion',
          name: '体力药水',
          description: '恢复60点体力',
          type: 'special',
          rarity: 'uncommon',
          price: { gems: 20 },
          stock: 5,
          refreshDaily: true,
          levelRequirement: 1,
        },
        {
          id: 'lucky_charm',
          name: '幸运符',
          description: '提升1小时内的掉落率50%',
          type: 'special',
          rarity: 'rare',
          price: { gems: 80 },
          stock: 3,
          refreshDaily: true,
          levelRequirement: 20,
        },
      ],
    };
  }

  /**
   * 购买商品
   */
  async buyItem(
    characterId: string,
    shopType: string,
    itemId: string,
    quantity: number = 1,
  ): Promise<{
    character: CharacterDocument;
    item: ShopItem;
    totalCost: { coins?: number; gems?: number };
  }> {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new BadRequestException('角色不存在');
    }

    const shops = this.getShopItems();
    const shop = shops[shopType];
    if (!shop) {
      throw new BadRequestException('商店不存在');
    }

    const item = shop.find(i => i.id === itemId);
    if (!item) {
      throw new BadRequestException('商品不存在');
    }

    // 检查等级要求
    if (character.level < item.levelRequirement) {
      throw new BadRequestException(`需要等级 ${item.levelRequirement}`);
    }

    // 检查VIP要求
    if (item.vipRequirement && (!character['vipLevel'] || character['vipLevel'] < item.vipRequirement)) {
      throw new BadRequestException(`需要VIP ${item.vipRequirement}`);
    }

    // 计算总价
    const totalCost: { coins?: number; gems?: number } = {};
    if (item.price.coins) {
      totalCost.coins = item.price.coins * quantity;
    }
    if (item.price.gems) {
      totalCost.gems = item.price.gems * quantity;
    }

    // 检查货币
    if (totalCost.coins && character.coins < totalCost.coins) {
      throw new BadRequestException('金币不足');
    }
    if (totalCost.gems && character.gems < totalCost.gems) {
      throw new BadRequestException('仙玉不足');
    }

    // 扣除货币
    if (totalCost.coins) {
      character.coins -= totalCost.coins;
    }
    if (totalCost.gems) {
      character.gems -= totalCost.gems;
    }

    // 添加物品到背包
    const existingItem = character.inventory.find(i => i.itemId === itemId);
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      character.inventory.push({ itemId, quantity });
    }

    await character.save();

    return { character, item, totalCost };
  }

  /**
   * 出售物品
   */
  async sellItem(
    characterId: string,
    itemId: string,
    quantity: number = 1,
  ): Promise<{
    character: CharacterDocument;
    coinsGained: number;
  }> {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new BadRequestException('角色不存在');
    }

    const itemIndex = character.inventory.findIndex(
      i => i.itemId === itemId && i.quantity >= quantity
    );

    if (itemIndex === -1) {
      throw new BadRequestException('物品数量不足');
    }

    // 获取物品信息计算售价（售价为购买价的50%）
    const shops = this.getShopItems();
    let itemData: ShopItem | null = null;

    for (const shopType in shops) {
      const found = shops[shopType].find(i => i.id === itemId);
      if (found) {
        itemData = found;
        break;
      }
    }

    if (!itemData || !itemData.price.coins) {
      throw new BadRequestException('该物品无法出售');
    }

    const sellPrice = Math.floor(itemData.price.coins * 0.5);
    const coinsGained = sellPrice * quantity;

    // 减少物品数量
    character.inventory[itemIndex].quantity -= quantity;
    if (character.inventory[itemIndex].quantity === 0) {
      character.inventory.splice(itemIndex, 1);
    }

    // 增加金币
    character.coins += coinsGained;

    await character.save();

    return { character, coinsGained };
  }

  /**
   * 批量出售物品
   */
  async sellMultipleItems(
    characterId: string,
    items: Array<{ itemId: string; quantity: number }>,
  ): Promise<{
    character: CharacterDocument;
    totalCoinsGained: number;
  }> {
    let totalCoinsGained = 0;

    for (const item of items) {
      const result = await this.sellItem(characterId, item.itemId, item.quantity);
      totalCoinsGained += result.coinsGained;
    }

    const character = await this.characterModel.findById(characterId);
    return { character, totalCoinsGained };
  }

  /**
   * 获取角色可购买的商品（根据等级和VIP）
   */
  async getAvailableItems(characterId: string, shopType: string): Promise<ShopItem[]> {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new BadRequestException('角色不存在');
    }

    const shops = this.getShopItems();
    const shop = shops[shopType];
    if (!shop) {
      throw new BadRequestException('商店不存在');
    }

    return shop.filter(item => {
      if (item.levelRequirement > character.level) return false;
      if (item.vipRequirement && (!character['vipLevel'] || character['vipLevel'] < item.vipRequirement)) {
        return false;
      }
      return true;
    });
  }
}
