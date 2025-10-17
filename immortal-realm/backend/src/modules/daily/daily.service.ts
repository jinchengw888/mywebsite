import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { DailyTask, DailyTaskDocument } from '../../schemas/daily-task.schema';
import { Character, CharacterDocument } from '../../schemas/character.schema';

@Injectable()
export class DailyService {
  constructor(
    @InjectModel(DailyTask.name)
    private dailyTaskModel: Model<DailyTaskDocument>,
    @InjectModel(Character.name)
    private characterModel: Model<CharacterDocument>,
  ) {}

  /**
   * 获取今日任务进度
   */
  async getTodayProgress(characterId: string): Promise<DailyTaskDocument> {
    const today = this.getTodayDate();

    let progress = await this.dailyTaskModel.findOne({
      characterId,
      date: today,
    });

    if (!progress) {
      progress = await this.dailyTaskModel.create({
        characterId,
        date: today,
        wildKills: 0,
        wildKillsRewarded: false,
        rewards: {},
      });
    }

    return progress;
  }

  /**
   * 添加野外击杀
   */
  async addWildKill(characterId: string): Promise<{
    progress: DailyTaskDocument;
    completed: boolean;
  }> {
    const progress = await this.getTodayProgress(characterId);

    if (progress.wildKills < 50) {
      progress.wildKills += 1;
      await progress.save();
    }

    return {
      progress,
      completed: progress.wildKills >= 50,
    };
  }

  /**
   * 领取每日奖励
   */
  async claimReward(characterId: string): Promise<{
    success: boolean;
    reward?: any;
    reason?: string;
  }> {
    const progress = await this.getTodayProgress(characterId);

    // 检查是否已领取
    if (progress.wildKillsRewarded) {
      return {
        success: false,
        reason: '今日奖励已领取',
      };
    }

    // 检查是否完成
    if (progress.wildKills < 50) {
      return {
        success: false,
        reason: `还需击杀 ${50 - progress.wildKills} 只怪物`,
      };
    }

    // 计算奖励
    const reward = {
      exp: 1000,
      coins: 500,
      items: [
        { itemId: 'health_potion_medium', quantity: 5 },
        { itemId: 'mana_potion_medium', quantity: 5 },
        { itemId: 'exp_pill', quantity: 2 },
      ],
    };

    // 发放奖励到角色
    const character = await this.characterModel.findById(characterId);
    if (character) {
      character.exp += reward.exp;
      character.coins += reward.coins;

      // 添加物品到背包
      reward.items.forEach((item) => {
        const existing = character.inventory.find(
          (i) => i.itemId === item.itemId,
        );
        if (existing) {
          existing.quantity += item.quantity;
        } else {
          character.inventory.push({
            itemId: item.itemId,
            quantity: item.quantity,
          });
        }
      });

      await character.save();
    }

    // 标记已领取
    progress.wildKillsRewarded = true;
    progress.rewards = reward;
    await progress.save();

    return {
      success: true,
      reward,
    };
  }

  private getTodayDate(): string {
    const now = new Date();
    return now.toISOString().split('T')[0];
  }
}
