import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Character, CharacterDocument } from '../../schemas/character.schema';
import { Equipment, EquipmentDocument } from '../../schemas/equipment.schema';

// 装备数据接口
export interface EquipmentData {
  id: string;
  name: string;
  type: 'weapon' | 'helmet' | 'armor' | 'pants' | 'boots' | 'accessory';
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  level: number; // 装备等级要求
  stats: {
    hp?: number;
    mp?: number;
    atk?: number;
    def?: number;
    matk?: number;
    mdef?: number;
    spd?: number;
    crit?: number;
  };
  gemSlots: number; // 宝石槽数量
  enhanceLevel: number; // 强化等级 (0-15)
  maxEnhanceLevel: number;
  price: number;
}

// 宝石数据接口
export interface GemData {
  id: string;
  name: string;
  level: number; // 宝石等级 (1-10)
  type: 'hp' | 'mp' | 'atk' | 'def' | 'matk' | 'mdef' | 'spd' | 'crit';
  value: number;
  price: number;
}

@Injectable()
export class EquipmentEnhanceService {
  constructor(
    @InjectModel(Character.name)
    private characterModel: Model<CharacterDocument>,
    @InjectModel(Equipment.name)
    private equipmentModel: Model<EquipmentDocument>,
  ) {}

  /**
   * 强化装备
   */
  async enhanceEquipment(
    characterId: string,
    equipmentId: string,
  ): Promise<{
    success: boolean;
    newLevel: number;
    cost: number;
    bonus: any;
  }> {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new BadRequestException('角色不存在');
    }

    const equipment = await this.equipmentModel.findById(equipmentId);
    if (!equipment) {
      throw new BadRequestException('装备不存在');
    }

    // 检查装备是否属于该角色
    if (equipment.ownerId !== characterId) {
      throw new BadRequestException('装备不属于该角色');
    }

    // 检查是否已达到最大强化等级
    if (equipment.enhanceLevel >= equipment.maxEnhanceLevel) {
      throw new BadRequestException('已达到最大强化等级');
    }

    // 计算强化费用
    const baseCost = 1000;
    const cost = Math.floor(baseCost * Math.pow(1.5, equipment.enhanceLevel));

    if (character.coins < cost) {
      throw new BadRequestException('金币不足');
    }

    // 计算成功率
    const baseSuccessRate = 100;
    const successRate = Math.max(
      10,
      baseSuccessRate - equipment.enhanceLevel * 5
    );

    const success = Math.random() * 100 < successRate;

    // 扣除金币
    character.coins -= cost;

    if (success) {
      // 强化成功
      equipment.enhanceLevel += 1;

      // 计算属性加成 (每级+5%)
      const bonusMultiplier = 0.05;
      const bonus = {};

      Object.keys(equipment.baseStats).forEach(stat => {
        const baseValue = equipment.baseStats[stat];
        const bonusValue = Math.floor(baseValue * bonusMultiplier);
        bonus[stat] = bonusValue;
        equipment.stats[stat] = equipment.baseStats[stat] + bonusValue * equipment.enhanceLevel;
      });

      await equipment.save();
      await character.save();

      // 如果装备已穿戴，更新角色属性
      if (this.isEquipped(character, equipmentId)) {
        await this.updateCharacterStats(character);
      }

      return {
        success: true,
        newLevel: equipment.enhanceLevel,
        cost,
        bonus,
      };
    } else {
      // 强化失败
      await character.save();

      // 高等级强化失败可能降级
      if (equipment.enhanceLevel >= 10) {
        equipment.enhanceLevel = Math.max(0, equipment.enhanceLevel - 1);
        await equipment.save();
      }

      return {
        success: false,
        newLevel: equipment.enhanceLevel,
        cost,
        bonus: null,
      };
    }
  }

  /**
   * 镶嵌宝石
   */
  async embedGem(
    characterId: string,
    equipmentId: string,
    gemId: string,
    slotIndex: number,
  ): Promise<EquipmentDocument> {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new BadRequestException('角色不存在');
    }

    const equipment = await this.equipmentModel.findById(equipmentId);
    if (!equipment) {
      throw new BadRequestException('装备不存在');
    }

    if (equipment.ownerId !== characterId) {
      throw new BadRequestException('装备不属于该角色');
    }

    // 检查槽位
    if (slotIndex >= equipment.gemSlots) {
      throw new BadRequestException('槽位不存在');
    }

    // 检查槽位是否已有宝石
    if (equipment.gems && equipment.gems[slotIndex]) {
      throw new BadRequestException('槽位已有宝石，请先拆除');
    }

    // 检查背包中是否有该宝石
    const gemIndex = character.inventory.findIndex(
      item => item.itemId === gemId && item.quantity > 0
    );

    if (gemIndex === -1) {
      throw new BadRequestException('背包中没有该宝石');
    }

    // 镶嵌宝石
    if (!equipment.gems) {
      equipment.gems = [];
    }
    equipment.gems[slotIndex] = gemId;

    // 减少背包中的宝石
    character.inventory[gemIndex].quantity -= 1;
    if (character.inventory[gemIndex].quantity === 0) {
      character.inventory.splice(gemIndex, 1);
    }

    await equipment.save();
    await character.save();

    // 如果装备已穿戴，更新角色属性
    if (this.isEquipped(character, equipmentId)) {
      await this.updateCharacterStats(character);
    }

    return equipment;
  }

  /**
   * 拆除宝石
   */
  async removeGem(
    characterId: string,
    equipmentId: string,
    slotIndex: number,
  ): Promise<{ equipment: EquipmentDocument; gemId: string }> {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new BadRequestException('角色不存在');
    }

    const equipment = await this.equipmentModel.findById(equipmentId);
    if (!equipment) {
      throw new BadRequestException('装备不存在');
    }

    if (equipment.ownerId !== characterId) {
      throw new BadRequestException('装备不属于该角色');
    }

    // 检查槽位是否有宝石
    if (!equipment.gems || !equipment.gems[slotIndex]) {
      throw new BadRequestException('槽位没有宝石');
    }

    const gemId = equipment.gems[slotIndex];
    const removeCost = 500; // 拆除费用

    if (character.coins < removeCost) {
      throw new BadRequestException('金币不足');
    }

    // 拆除宝石
    equipment.gems[slotIndex] = null;
    character.coins -= removeCost;

    // 宝石返回背包
    const existingGem = character.inventory.find(item => item.itemId === gemId);
    if (existingGem) {
      existingGem.quantity += 1;
    } else {
      character.inventory.push({ itemId: gemId, quantity: 1 });
    }

    await equipment.save();
    await character.save();

    // 如果装备已穿戴，更新角色属性
    if (this.isEquipped(character, equipmentId)) {
      await this.updateCharacterStats(character);
    }

    return { equipment, gemId };
  }

  /**
   * 装备升星
   */
  async upgradeRarity(
    characterId: string,
    equipmentId: string,
  ): Promise<EquipmentDocument> {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new BadRequestException('角色不存在');
    }

    const equipment = await this.equipmentModel.findById(equipmentId);
    if (!equipment) {
      throw new BadRequestException('装备不存在');
    }

    if (equipment.ownerId !== characterId) {
      throw new BadRequestException('装备不属于该角色');
    }

    const rarityOrder = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
    const currentIndex = rarityOrder.indexOf(equipment.rarity);

    if (currentIndex === rarityOrder.length - 1) {
      throw new BadRequestException('已达到最高品质');
    }

    // 升星费用
    const upgradeCost = {
      coins: 10000 * (currentIndex + 1),
      gems: 100 * (currentIndex + 1),
    };

    if (character.coins < upgradeCost.coins) {
      throw new BadRequestException('金币不足');
    }

    if (character.gems < upgradeCost.gems) {
      throw new BadRequestException('仙玉不足');
    }

    // 扣除费用
    character.coins -= upgradeCost.coins;
    character.gems -= upgradeCost.gems;

    // 升星
    equipment.rarity = rarityOrder[currentIndex + 1];
    equipment.gemSlots += 1; // 增加一个宝石槽

    // 提升基础属性 (30%)
    Object.keys(equipment.baseStats).forEach(stat => {
      equipment.baseStats[stat] = Math.floor(equipment.baseStats[stat] * 1.3);
      equipment.stats[stat] = Math.floor(equipment.stats[stat] * 1.3);
    });

    await equipment.save();
    await character.save();

    // 如果装备已穿戴，更新角色属性
    if (this.isEquipped(character, equipmentId)) {
      await this.updateCharacterStats(character);
    }

    return equipment;
  }

  /**
   * 检查装备是否已穿戴
   */
  private isEquipped(character: CharacterDocument, equipmentId: string): boolean {
    return Object.values(character.equipment).includes(equipmentId);
  }

  /**
   * 更新角色属性（根据装备）
   */
  private async updateCharacterStats(character: CharacterDocument): Promise<void> {
    // 这里需要重新计算角色的所有属性
    // 包括基础属性 + 装备属性 + 宝石属性
    // 实际实现需要获取所有装备并累加属性
    await character.save();
  }

  /**
   * 获取装备详情（包含强化和宝石信息）
   */
  async getEquipmentDetails(equipmentId: string): Promise<any> {
    const equipment = await this.equipmentModel.findById(equipmentId);
    if (!equipment) {
      throw new BadRequestException('装备不存在');
    }

    return {
      id: equipment._id,
      name: equipment.name,
      type: equipment.type,
      rarity: equipment.rarity,
      level: equipment.level,
      enhanceLevel: equipment.enhanceLevel,
      maxEnhanceLevel: equipment.maxEnhanceLevel,
      baseStats: equipment.baseStats,
      stats: equipment.stats,
      gemSlots: equipment.gemSlots,
      gems: equipment.gems || [],
      price: equipment.price,
    };
  }
}
