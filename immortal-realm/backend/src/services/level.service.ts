import { Injectable } from '@nestjs/common';

/**
 * 等级与经验系统服务
 */
@Injectable()
export class LevelService {
  /**
   * 计算升级所需经验
   * 使用指数曲线: baseExp * (level ^ 1.5)
   */
  getExpForLevel(level: number): number {
    const baseExp = 100;
    return Math.floor(baseExp * Math.pow(level, 1.5));
  }

  /**
   * 计算总经验值对应的等级
   */
  getLevelFromExp(totalExp: number): { level: number; currentExp: number; nextLevelExp: number } {
    let level = 1;
    let expUsed = 0;

    while (true) {
      const expNeeded = this.getExpForLevel(level);
      if (expUsed + expNeeded > totalExp) {
        break;
      }
      expUsed += expNeeded;
      level++;
    }

    const currentExp = totalExp - expUsed;
    const nextLevelExp = this.getExpForLevel(level);

    return { level, currentExp, nextLevelExp };
  }

  /**
   * 添加经验并返回升级信息
   */
  addExp(currentLevel: number, currentExp: number, expGain: number): {
    newLevel: number;
    newExp: number;
    leveledUp: boolean;
    levelsGained: number;
  } {
    const totalExp = this.getTotalExp(currentLevel, currentExp) + expGain;
    const result = this.getLevelFromExp(totalExp);

    return {
      newLevel: result.level,
      newExp: result.currentExp,
      leveledUp: result.level > currentLevel,
      levelsGained: result.level - currentLevel,
    };
  }

  /**
   * 计算当前总经验值
   */
  private getTotalExp(level: number, currentExp: number): number {
    let total = currentExp;
    for (let i = 1; i < level; i++) {
      total += this.getExpForLevel(i);
    }
    return total;
  }

  /**
   * 计算升级后的属性成长
   */
  getStatGrowth(sect: string, level: number): {
    hp: number;
    mp: number;
    atk: number;
    def: number;
    matk: number;
    mdef: number;
    spd: number;
  } {
    // 基础成长值
    const baseGrowth = {
      tianxuan: { hp: 8, mp: 12, atk: 2, def: 1.5, matk: 3.5, mdef: 2, spd: 2 },
      jianxin: { hp: 12, mp: 5, atk: 4, def: 2, matk: 1.5, mdef: 1.5, spd: 2 },
      lingyin: { hp: 10, mp: 10, atk: 1.5, def: 2.5, matk: 2.5, mdef: 3, spd: 2.5 },
      youming: { hp: 9, mp: 9, atk: 2, def: 2.5, matk: 3, mdef: 2.5, spd: 2.3 },
      wudang: { hp: 11, mp: 8, atk: 3, def: 2.5, matk: 2.5, mdef: 2.5, spd: 2.2 },
      shaolin: { hp: 15, mp: 6, atk: 3.5, def: 4, matk: 1, mdef: 3.5, spd: 1.5 },
      emei: { hp: 10, mp: 11, atk: 1.5, def: 2, matk: 3, mdef: 3.5, spd: 2.4 },
      tangmen: { hp: 9, mp: 7, atk: 4, def: 1.8, matk: 2, mdef: 1.8, spd: 3 },
      beggars: { hp: 13, mp: 6, atk: 4, def: 2.5, matk: 1.5, mdef: 2, spd: 2.1 },
    };

    const growth = baseGrowth[sect] || baseGrowth.tianxuan;

    // 每10级额外加成
    const bonus = Math.floor(level / 10) * 0.1 + 1;

    return {
      hp: Math.floor(growth.hp * bonus),
      mp: Math.floor(growth.mp * bonus),
      atk: Math.floor(growth.atk * bonus),
      def: Math.floor(growth.def * bonus),
      matk: Math.floor(growth.matk * bonus),
      mdef: Math.floor(growth.mdef * bonus),
      spd: Math.floor(growth.spd * bonus),
    };
  }
}
