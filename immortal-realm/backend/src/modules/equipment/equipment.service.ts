import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Character, CharacterDocument } from '../../schemas/character.schema';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class EquipmentService {
  private weaponsData: any;
  private itemsData: any;

  constructor(
    @InjectModel(Character.name)
    private characterModel: Model<CharacterDocument>,
  ) {
    // 加载装备数据
    const weaponsPath = path.join(__dirname, '../../../data/weapons.json');
    const itemsPath = path.join(__dirname, '../../../data/items.json');
    this.weaponsData = JSON.parse(fs.readFileSync(weaponsPath, 'utf-8'));
    this.itemsData = JSON.parse(fs.readFileSync(itemsPath, 'utf-8'));
  }

  /**
   * 穿戴装备
   */
  async equipItem(
    characterId: string,
    itemId: string,
    slot: string,
  ): Promise<any> {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new NotFoundException('角色不存在');
    }

    // 查找物品
    const item = this.findItem(itemId);
    if (!item) {
      throw new NotFoundException('物品不存在');
    }

    // 检查等级需求
    if (item.levelReq && character.level < item.levelReq) {
      throw new Error(`需要等级 ${item.levelReq}`);
    }

    // 检查背包中是否有该物品
    const inventoryItem = character.inventory.find((i) => i.itemId === itemId);
    if (!inventoryItem) {
      throw new Error('背包中没有该物品');
    }

    // 卸下旧装备（如果有）
    const oldItem = character.equipment[slot];
    if (oldItem) {
      // 将旧装备放回背包
      const existingInInventory = character.inventory.find(
        (i) => i.itemId === oldItem,
      );
      if (existingInInventory) {
        existingInInventory.quantity += 1;
      } else {
        character.inventory.push({ itemId: oldItem, quantity: 1 });
      }
    }

    // 穿戴新装备
    character.equipment[slot] = itemId;

    // 从背包移除
    inventoryItem.quantity -= 1;
    if (inventoryItem.quantity <= 0) {
      character.inventory = character.inventory.filter(
        (i) => i.itemId !== itemId,
      );
    }

    // 更新武器类型
    if (slot === 'weapon' && item.type) {
      character.weaponType = item.type;
    }

    // 重新计算属性
    this.recalculateStats(character);

    await character.save();

    return {
      success: true,
      character,
      equipped: item,
      unequipped: oldItem ? this.findItem(oldItem) : null,
    };
  }

  /**
   * 卸下装备
   */
  async unequipItem(characterId: string, slot: string): Promise<any> {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new NotFoundException('角色不存在');
    }

    const itemId = character.equipment[slot];
    if (!itemId) {
      throw new Error('该槽位没有装备');
    }

    // 放回背包
    const existingInInventory = character.inventory.find(
      (i) => i.itemId === itemId,
    );
    if (existingInInventory) {
      existingInInventory.quantity += 1;
    } else {
      character.inventory.push({ itemId, quantity: 1 });
    }

    // 移除装备
    delete character.equipment[slot];

    // 重新计算属性
    this.recalculateStats(character);

    await character.save();

    return {
      success: true,
      character,
      unequipped: this.findItem(itemId),
    };
  }

  /**
   * 获取装备信息
   */
  getEquipmentInfo(characterId: string): any {
    // 返回当前装备的详细信息
  }

  /**
   * 查找物品
   */
  private findItem(itemId: string): any {
    // 先在武器中查找
    const weapon = this.weaponsData.weapons?.find(
      (w: any) => w.itemId === itemId,
    );
    if (weapon) return weapon;

    // 再在装备中查找
    const equipment = this.itemsData.equipment?.find(
      (e: any) => e.itemId === itemId,
    );
    if (equipment) return equipment;

    return null;
  }

  /**
   * 重新计算角色属性
   */
  private recalculateStats(character: any): void {
    // 这里应该重新计算所有装备带来的属性加成
    // 暂时简化处理
  }
}
