import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Character, CharacterDocument } from '../../schemas/character.schema';

@Injectable()
export class StaminaService {
  private readonly STAMINA_RECOVER_RATE = 1; // 每分钟恢复1点
  private readonly MAX_STAMINA = 120;
  private readonly DAILY_RESET_HOUR = 5; // 凌晨5点重置

  constructor(
    @InjectModel(Character.name) private characterModel: Model<CharacterDocument>,
  ) {}

  /**
   * 获取角色体力信息
   */
  async getStamina(characterId: string) {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new BadRequestException('角色不存在');
    }

    // 计算自然恢复的体力
    const recovered = this.calculateRecoveredStamina(character);
    const currentStamina = Math.min(character.stamina + recovered, this.MAX_STAMINA);

    // 检查是否需要日常重置
    const needsReset = this.needsDailyReset(character.lastDailyReset);

    return {
      current: needsReset ? this.MAX_STAMINA : currentStamina,
      max: this.MAX_STAMINA,
      recoverRate: this.STAMINA_RECOVER_RATE,
      nextResetTime: this.getNextResetTime(),
    };
  }

  /**
   * 消耗体力
   */
  async consumeStamina(characterId: string, amount: number): Promise<boolean> {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new BadRequestException('角色不存在');
    }

    // 检查日常重置
    if (this.needsDailyReset(character.lastDailyReset)) {
      await this.resetDaily(characterId);
      character.stamina = this.MAX_STAMINA;
      character.lastDailyReset = new Date();
    }

    // 计算自然恢复
    const recovered = this.calculateRecoveredStamina(character);
    const currentStamina = Math.min(character.stamina + recovered, this.MAX_STAMINA);

    // 检查体力是否足够
    if (currentStamina < amount) {
      throw new BadRequestException(`体力不足，当前体力：${currentStamina}，需要：${amount}`);
    }

    // 扣除体力
    await this.characterModel.updateOne(
      { _id: characterId },
      {
        $set: {
          stamina: currentStamina - amount,
          lastStaminaRecover: new Date(),
        },
      },
    );

    return true;
  }

  /**
   * 恢复体力（使用道具）
   */
  async recoverStamina(characterId: string, amount: number) {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new BadRequestException('角色不存在');
    }

    const newStamina = Math.min(character.stamina + amount, this.MAX_STAMINA);

    await this.characterModel.updateOne(
      { _id: characterId },
      { $set: { stamina: newStamina } },
    );

    return {
      success: true,
      stamina: newStamina,
      recovered: amount,
    };
  }

  /**
   * 计算自然恢复的体力
   */
  private calculateRecoveredStamina(character: Character): number {
    if (!character.lastStaminaRecover) {
      return 0;
    }

    const now = Date.now();
    const lastRecover = character.lastStaminaRecover.getTime();
    const minutesPassed = Math.floor((now - lastRecover) / (60 * 1000));

    return minutesPassed * this.STAMINA_RECOVER_RATE;
  }

  /**
   * 检查是否需要日常重置
   */
  private needsDailyReset(lastReset?: Date): boolean {
    if (!lastReset) return true;

    const now = new Date();
    const lastResetDate = new Date(lastReset);

    // 获取今天的重置时间点
    const todayReset = new Date(now);
    todayReset.setHours(this.DAILY_RESET_HOUR, 0, 0, 0);

    // 如果当前时间小于今天的重置点，重置点应该是昨天
    if (now < todayReset) {
      todayReset.setDate(todayReset.getDate() - 1);
    }

    return lastResetDate < todayReset;
  }

  /**
   * 获取下次重置时间
   */
  private getNextResetTime(): Date {
    const now = new Date();
    const nextReset = new Date(now);
    nextReset.setHours(this.DAILY_RESET_HOUR, 0, 0, 0);

    // 如果已经过了今天的重置点，设置为明天
    if (now >= nextReset) {
      nextReset.setDate(nextReset.getDate() + 1);
    }

    return nextReset;
  }

  /**
   * 日常重置
   */
  private async resetDaily(characterId: string) {
    await this.characterModel.updateOne(
      { _id: characterId },
      {
        $set: {
          stamina: this.MAX_STAMINA,
          lastDailyReset: new Date(),
          'dailyProgress.ghostHunt': 0,
          'dailyProgress.patrol': 0,
          'dailyProgress.dungeons': {},
        },
      },
    );
  }
}
