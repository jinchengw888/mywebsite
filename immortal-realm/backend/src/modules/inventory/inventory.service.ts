import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Inventory, InventoryDocument } from '../../schemas/inventory.schema';
import { Item, ItemDocument } from '../../schemas/item.schema';
import { Equipment, EquipmentDocument } from '../../schemas/equipment.schema';
import { Character, CharacterDocument } from '../../schemas/character.schema';
import { AuditLog, AuditLogDocument } from '../../schemas/audit-log.schema';
import { UseItemDto } from './dto/use-item.dto';
import { EnhanceEquipmentDto } from './dto/enhance-equipment.dto';

@Injectable()
export class InventoryService {
  constructor(
    @InjectModel(Inventory.name) private inventoryModel: Model<InventoryDocument>,
    @InjectModel(Item.name) private itemModel: Model<ItemDocument>,
    @InjectModel(Equipment.name) private equipmentModel: Model<EquipmentDocument>,
    @InjectModel(Character.name) private characterModel: Model<CharacterDocument>,
    @InjectModel(AuditLog.name) private auditLogModel: Model<AuditLogDocument>,
  ) {}

  /**
   * 获取角色背包
   */
  async getInventory(characterId: string): Promise<{
    inventory: Inventory;
    items: any[];
    equipments: Equipment[];
  }> {
    // 查找或创建背包
    let inventory = await this.inventoryModel.findOne({ ownerId: characterId });
    if (!inventory) {
      inventory = await this.inventoryModel.create({
        ownerId: characterId,
        items: [],
        equips: [],
      });
    }

    // 获取物品详情 (这里简化处理，实际应该从物品模板获取)
    const items = inventory.items || [];

    // 获取装备详情
    const equipments = await this.equipmentModel.find({
      _id: { $in: inventory.equips },
    });

    return {
      inventory,
      items,
      equipments,
    };
  }

  /**
   * 使用物品
   */
  async useItem(characterId: string, dto: UseItemDto): Promise<{
    success: boolean;
    effect: any;
    message: string;
  }> {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new NotFoundException('角色不存在');
    }

    const inventory = await this.inventoryModel.findOne({ ownerId: characterId });
    if (!inventory) {
      throw new NotFoundException('背包不存在');
    }

    // 查找物品
    const itemEntry = inventory.items.find(i => i.itemId === dto.itemId);
    if (!itemEntry || itemEntry.quantity < dto.quantity) {
      throw new BadRequestException('物品数量不足');
    }

    // 获取物品模板 (这里简化处理，实际应该从物品模板获取)
    const item = await this.itemModel.findOne({ itemId: dto.itemId });
    if (!item) {
      throw new NotFoundException('物品模板不存在');
    }

    // 应用物品效果
    const effect = await this.applyItemEffect(character, item);

    // 扣除物品
    itemEntry.quantity -= dto.quantity;
    if (itemEntry.quantity <= 0) {
      inventory.items = inventory.items.filter(i => i.itemId !== dto.itemId);
    }

    await inventory.save();
    await character.save();

    // 记录审计日志
    await this.auditLogModel.create({
      userId: character.userId,
      action: 'item_use',
      targetType: 'item',
      targetId: dto.itemId,
      changes: {
        itemName: item.name,
        quantity: dto.quantity,
        effect,
      },
    });

    return {
      success: true,
      effect,
      message: `使用了 ${item.name} x${dto.quantity}`,
    };
  }

  /**
   * 应用物品效果
   */
  private async applyItemEffect(character: any, item: any): Promise<any> {
    const effect = item.effects || {};
    const result: any = {};

    // HP恢复
    if (effect.type === 'heal_hp') {
      const healAmount = effect.value || 0;
      const oldHp = character.hp;
      character.hp = Math.min(character.hp + healAmount, character.maxHp);
      result.hp = character.hp - oldHp;
    }

    // MP恢复 (如果有MP系统)
    if (effect.type === 'heal_mp') {
      const healAmount = effect.value || 0;
      result.mp = healAmount;
    }

    // 体力恢复
    if (effect.type === 'restore_stamina') {
      const restoreAmount = effect.value || 0;
      const oldStamina = character.stamina;
      character.stamina = Math.min(character.stamina + restoreAmount, character.maxStamina);
      result.stamina = character.stamina - oldStamina;
    }

    // Buff效果 (这里简化处理)
    if (effect.type === 'buff') {
      result.buff = {
        type: effect.bonus,
        duration: effect.duration,
      };
    }

    return result;
  }

  /**
   * 强化装备
   */
  async enhanceEquipment(characterId: string, dto: EnhanceEquipmentDto): Promise<{
    success: boolean;
    equipment: Equipment;
    message: string;
    refund?: number;
  }> {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new NotFoundException('角色不存在');
    }

    const equipment = await this.equipmentModel.findOne({
      _id: dto.equipmentId,
      bindTo: characterId,
    });

    if (!equipment) {
      throw new NotFoundException('装备不存在或不属于该角色');
    }

    if (equipment.enhanceLevel >= 15) {
      throw new BadRequestException('装备已达最大强化等级');
    }

    // 计算强化成功率 (等级越高越难)
    const baseRate = 100;
    const levelPenalty = equipment.enhanceLevel * 5;
    const successRate = Math.max(10, baseRate - levelPenalty);

    // 计算强化消耗 (强化石 + 金币)
    const stoneCost = Math.pow(2, equipment.enhanceLevel);
    const coinCost = 100 * (equipment.enhanceLevel + 1);

    // 检查材料 (这里简化处理，假设有强化石物品)
    const inventory = await this.inventoryModel.findOne({ ownerId: characterId });
    if (!inventory) {
      throw new NotFoundException('背包不存在');
    }

    const stoneEntry = inventory.items.find(i => i.itemId === 'enhance_stone');
    if (!stoneEntry || stoneEntry.quantity < stoneCost) {
      throw new BadRequestException(`强化石不足，需要 ${stoneCost} 个`);
    }

    if (character.coins < coinCost) {
      throw new BadRequestException(`金币不足，需要 ${coinCost} 金币`);
    }

    // 扣除消耗
    stoneEntry.quantity -= stoneCost;
    if (stoneEntry.quantity <= 0) {
      inventory.items = inventory.items.filter(i => i.itemId !== 'enhance_stone');
    }
    character.coins -= coinCost;

    // 判断是否成功
    const roll = Math.random() * 100;
    const success = roll < successRate;

    let refund = 0;
    if (success) {
      // 强化成功
      equipment.enhanceLevel += 1;

      // 更新属性 (每级+5%)
      equipment.mainStat.value = Math.floor(equipment.mainStat.value * 1.05);
      equipment.subStats.forEach(stat => {
        stat.value = Math.floor(stat.value * 1.05);
      });

      await equipment.save();

      // 记录审计日志
      await this.auditLogModel.create({
        userId: character.userId,
        action: 'equipment_enhance_success',
        targetType: 'equipment',
        targetId: dto.equipmentId,
        changes: {
          equipmentName: equipment.name,
          oldLevel: equipment.enhanceLevel - 1,
          newLevel: equipment.enhanceLevel,
          successRate,
          roll,
        },
      });
    } else {
      // 强化失败，返还50%强化石
      refund = Math.floor(stoneCost * 0.5);
      const refundEntry = inventory.items.find(i => i.itemId === 'enhance_stone');
      if (refundEntry) {
        refundEntry.quantity += refund;
      } else {
        inventory.items.push({
          itemId: 'enhance_stone',
          quantity: refund,
        });
      }

      // 记录审计日志
      await this.auditLogModel.create({
        userId: character.userId,
        action: 'equipment_enhance_failed',
        targetType: 'equipment',
        targetId: dto.equipmentId,
        changes: {
          equipmentName: equipment.name,
          level: equipment.enhanceLevel,
          successRate,
          roll,
          refund,
        },
      });
    }

    await inventory.save();
    await character.save();

    return {
      success,
      equipment,
      message: success
        ? `强化成功！${equipment.name} +${equipment.enhanceLevel}`
        : `强化失败！返还 ${refund} 个强化石`,
      refund: success ? undefined : refund,
    };
  }

  /**
   * 添加物品到背包
   */
  async addItem(characterId: string, itemId: string, quantity: number): Promise<void> {
    let inventory = await this.inventoryModel.findOne({ ownerId: characterId });
    if (!inventory) {
      inventory = await this.inventoryModel.create({
        ownerId: characterId,
        items: [],
        equips: [],
      });
    }

    const itemEntry = inventory.items.find(i => i.itemId === itemId);
    if (itemEntry) {
      itemEntry.quantity += quantity;
    } else {
      inventory.items.push({ itemId, quantity });
    }

    await inventory.save();
  }

  /**
   * 添加装备到背包
   */
  async addEquipment(characterId: string, equipmentId: string): Promise<void> {
    let inventory = await this.inventoryModel.findOne({ ownerId: characterId });
    if (!inventory) {
      inventory = await this.inventoryModel.create({
        ownerId: characterId,
        items: [],
        equips: [],
      });
    }

    if (!inventory.equips.includes(equipmentId)) {
      inventory.equips.push(equipmentId);
      await inventory.save();
    }
  }
}
