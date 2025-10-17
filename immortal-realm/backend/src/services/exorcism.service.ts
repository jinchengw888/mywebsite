import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Exorcism, ExorcismDocument } from '../schemas/exorcism.schema';
import { EncounterService } from './encounter.service';

/**
 * 降魔任务服务
 * 每日3轮，每轮10场战斗
 */
@Injectable()
export class ExorcismService {
  constructor(
    @InjectModel(Exorcism.name) private exorcismModel: Model<ExorcismDocument>,
    private encounterService: EncounterService,
  ) {}

  /**
   * 获取今日降魔进度
   */
  async getTodayProgress(characterId: string): Promise<ExorcismDocument> {
    const today = this.getTodayDate();

    let progress = await this.exorcismModel.findOne({
      characterId,
      date: today,
    });

    if (!progress) {
      progress = await this.exorcismModel.create({
        characterId,
        date: today,
        completedRounds: 0,
        currentRoundBattles: 0,
        rewards: [],
        isCompleted: false,
      });
    }

    return progress;
  }

  /**
   * 开始降魔战斗
   */
  async startExorcismBattle(characterId: string, characterLevel: number): Promise<{
    canStart: boolean;
    reason?: string;
    monsters?: any[];
    round?: number;
    battle?: number;
  }> {
    const progress = await this.getTodayProgress(characterId);

    // 检查是否已完成
    if (progress.isCompleted) {
      return {
        canStart: false,
        reason: '今日降魔任务已全部完成',
      };
    }

    // 检查当前轮次是否已完成
    if (progress.currentRoundBattles >= 10) {
      return {
        canStart: false,
        reason: '当前轮次已完成，请领取奖励后开始下一轮',
      };
    }

    // 生成怪物（降魔任务固定3个怪物）
    const monsters = this.encounterService.generateEncounter(
      characterLevel,
      3,
    );

    return {
      canStart: true,
      monsters,
      round: progress.completedRounds + 1,
      battle: progress.currentRoundBattles + 1,
    };
  }

  /**
   * 完成一场降魔战斗
   */
  async completeBattle(characterId: string, victory: boolean): Promise<{
    progress: ExorcismDocument;
    roundCompleted: boolean;
    allCompleted: boolean;
  }> {
    if (!victory) {
      return {
        progress: await this.getTodayProgress(characterId),
        roundCompleted: false,
        allCompleted: false,
      };
    }

    const progress = await this.getTodayProgress(characterId);

    // 增加战斗计数
    progress.currentRoundBattles += 1;

    let roundCompleted = false;
    let allCompleted = false;

    // 检查是否完成当前轮次
    if (progress.currentRoundBattles >= 10) {
      roundCompleted = true;
      progress.completedRounds += 1;
      progress.currentRoundBattles = 0;

      // 检查是否完成全部3轮
      if (progress.completedRounds >= 3) {
        allCompleted = true;
        progress.isCompleted = true;
      }
    }

    await progress.save();

    return {
      progress,
      roundCompleted,
      allCompleted,
    };
  }

  /**
   * 领取轮次奖励
   */
  async claimRoundReward(characterId: string, round: number): Promise<{
    success: boolean;
    reward?: any;
    reason?: string;
  }> {
    const progress = await this.getTodayProgress(characterId);

    // 检查是否已领取
    const alreadyClaimed = progress.rewards.some((r) => r.round === round);
    if (alreadyClaimed) {
      return {
        success: false,
        reason: '该轮次奖励已领取',
      };
    }

    // 检查是否完成该轮次
    if (progress.completedRounds < round) {
      return {
        success: false,
        reason: '该轮次尚未完成',
      };
    }

    // 计算奖励（每轮翻倍）
    const baseExp = 500;
    const baseCoins = 200;

    const reward = {
      round,
      exp: baseExp * Math.pow(2, round - 1), // 500, 1000, 2000
      coins: baseCoins * Math.pow(2, round - 1), // 200, 400, 800
      items: this.generateRoundItems(round),
    };

    progress.rewards.push(reward);
    await progress.save();

    return {
      success: true,
      reward,
    };
  }

  /**
   * 生成轮次奖励物品
   */
  private generateRoundItems(round: number): Array<{ itemId: string; quantity: number }> {
    const items = [];

    // 第1轮：基础药水
    if (round === 1) {
      items.push({ itemId: 'health_potion_medium', quantity: 3 });
      items.push({ itemId: 'mana_potion_medium', quantity: 3 });
    }

    // 第2轮：高级药水 + 材料
    if (round === 2) {
      items.push({ itemId: 'health_potion_medium', quantity: 5 });
      items.push({ itemId: 'mana_potion_medium', quantity: 5 });
      items.push({ itemId: 'refine_stone', quantity: 2 });
    }

    // 第3轮：大量奖励
    if (round === 3) {
      items.push({ itemId: 'exp_pill', quantity: 5 });
      items.push({ itemId: 'refine_stone', quantity: 5 });
      items.push({ itemId: 'gem_ruby', quantity: 1 });
    }

    return items;
  }

  /**
   * 获取今日日期字符串
   */
  private getTodayDate(): string {
    const now = new Date();
    return now.toISOString().split('T')[0]; // YYYY-MM-DD
  }
}
