import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Instance, InstanceDocument } from '../../schemas/instance.schema';
import { PityCounter, PityCounterDocument } from '../../schemas/pity-counter.schema';

interface LootItem {
  itemId: string;
  quantity: number;
  rarity: string;
}

interface PityResult {
  before: number;
  after: number;
  triggered: boolean;
}

@Injectable()
export class LootService {
  private readonly PITY_BASELINE = 10; // 10抽保底

  constructor(
    @InjectModel(Instance.name) private instanceModel: Model<InstanceDocument>,
    @InjectModel(PityCounter.name) private pityCounterModel: Model<PityCounterDocument>,
  ) {}

  /**
   * 生成掉落（带保底持久化）
   */
  async generateLoot(instanceId: string, characterId: string): Promise<{ drops: LootItem[]; pity: PityResult }> {
    const instance = await this.instanceModel.findOne({ instanceId });
    if (!instance) {
      return { drops: [], pity: { before: 0, after: 0, triggered: false } };
    }

    const drops: LootItem[] = [];

    // 获取或创建保底计数器
    let pityCounter = await this.pityCounterModel.findOne({ characterId, instanceId });
    
    if (!pityCounter) {
      pityCounter = await this.pityCounterModel.create({
        characterId,
        instanceId,
        pulls: 0,
        threshold: this.PITY_BASELINE,
      });
    }

    const before = pityCounter.pulls;

    // 增加保底计数
    pityCounter.pulls++;
    pityCounter.lastPullAt = new Date();

    // 检查是否触发保底
    const hitPity = pityCounter.pulls >= pityCounter.threshold;

    if (hitPity && instance.pity?.enabled) {
      // 保底：必出蓝品或灵尘
      drops.push({
        itemId: 'eq_blue_sword', // 示例蓝品
        quantity: 1,
        rarity: 'rare',
      });

      // 重置保底计数
      pityCounter.pulls = 0;
      pityCounter.lastPityAt = new Date();
    } else {
      // 正常掉落
      const lootTable = this.getLootTable(instance.difficulty);
      const rolled = this.rollLoot(lootTable);
      drops.push(...rolled);
    }

    // 保存保底计数器
    await pityCounter.save();

    return {
      drops,
      pity: {
        before,
        after: pityCounter.pulls,
        triggered: hitPity,
      },
    };
  }

  /**
   * 获取掉落表
   */
  private getLootTable(difficulty: number) {
    // 根据难度返回不同的掉落表
    const baseLoot = [
      { itemId: 'hp_potion_small', rarity: 'common', weight: 40, quantity: [1, 3] },
      { itemId: 'mp_potion_small', rarity: 'common', weight: 40, quantity: [1, 3] },
      { itemId: 'enhance_stone', rarity: 'common', weight: 30, quantity: [1, 2] },
      { itemId: 'gem_red_1', rarity: 'common', weight: 15, quantity: 1 },
      { itemId: 'gem_blue_1', rarity: 'common', weight: 15, quantity: 1 },
      { itemId: 'eq_blue_sword', rarity: 'rare', weight: 5, quantity: 1 },
    ];

    return baseLoot;
  }

  /**
   * 权重抽取
   */
  private rollLoot(lootTable: any[]): LootItem[] {
    const drops: LootItem[] = [];

    // 抽取2-4个物品
    const numDrops = 2 + Math.floor(Math.random() * 3);

    for (let i = 0; i < numDrops; i++) {
      const item = this.weightedRandom(lootTable);
      if (item) {
        const quantity = Array.isArray(item.quantity)
          ? item.quantity[0] + Math.floor(Math.random() * (item.quantity[1] - item.quantity[0] + 1))
          : item.quantity;

        drops.push({
          itemId: item.itemId,
          quantity,
          rarity: item.rarity,
        });
      }
    }

    return drops;
  }

  /**
   * 权重随机
   */
  private weightedRandom(items: any[]) {
    const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
    let random = Math.random() * totalWeight;

    for (const item of items) {
      random -= item.weight;
      if (random <= 0) {
        return item;
      }
    }

    return items[items.length - 1];
  }

  /**
   * 获取保底计数
   */
  async getPityCounter(characterId: string, instanceId: string): Promise<number> {
    const counter = await this.pityCounterModel.findOne({ characterId, instanceId });
    return counter?.pulls || 0;
  }

  /**
   * 重置保底计数
   */
  async resetPityCounter(characterId: string, instanceId: string) {
    await this.pityCounterModel.updateOne(
      { characterId, instanceId },
      { $set: { pulls: 0, lastPityAt: new Date() } },
    );
  }
}
