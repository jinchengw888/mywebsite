import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Character, CharacterDocument } from '../../schemas/character.schema';

// 等级配置接口
interface LevelConfig {
  level: number;
  expRequired: number; // 升到下一级所需经验
  hpGrowth: number;
  mpGrowth: number;
  atkGrowth: number;
  defGrowth: number;
  matkGrowth: number;
  mdefGrowth: number;
  spdGrowth: number;
  skillPointReward: number;
}

@Injectable()
export class LevelService {
  constructor(
    @InjectModel(Character.name)
    private characterModel: Model<CharacterDocument>,
  ) {}

  /**
   * 等级表配置 - 1到150级
   * 经验需求采用指数增长公式：baseExp * (level ^ 1.5)
   */
  private getLevelConfig(level: number): LevelConfig {
    const baseExp = 100;
    const expRequired = Math.floor(baseExp * Math.pow(level, 1.5));

    // 属性成长根据等级递增
    const baseGrowth = {
      hp: 20,
      mp: 10,
      atk: 3,
      def: 2,
      matk: 3,
      mdef: 2,
      spd: 1,
    };

    // 每10级增加额外成长
    const growthMultiplier = 1 + Math.floor(level / 10) * 0.1;

    return {
      level,
      expRequired,
      hpGrowth: Math.floor(baseGrowth.hp * growthMultiplier),
      mpGrowth: Math.floor(baseGrowth.mp * growthMultiplier),
      atkGrowth: Math.floor(baseGrowth.atk * growthMultiplier),
      defGrowth: Math.floor(baseGrowth.def * growthMultiplier),
      matkGrowth: Math.floor(baseGrowth.matk * growthMultiplier),
      mdefGrowth: Math.floor(baseGrowth.mdef * growthMultiplier),
      spdGrowth: Math.floor(baseGrowth.spd * growthMultiplier),
      skillPointReward: level % 5 === 0 ? 2 : 1, // 每5级奖励2点，其他1点
    };
  }

  /**
   * 获取升到指定等级所需的总经验
   */
  getTotalExpForLevel(level: number): number {
    let totalExp = 0;
    for (let i = 1; i < level; i++) {
      totalExp += this.getLevelConfig(i).expRequired;
    }
    return totalExp;
  }

  /**
   * 根据当前经验计算等级
   */
  calculateLevelFromExp(exp: number): { level: number; currentLevelExp: number; nextLevelExp: number } {
    let level = 1;
    let totalExp = 0;

    while (level < 150) {
      const config = this.getLevelConfig(level);
      if (totalExp + config.expRequired > exp) {
        break;
      }
      totalExp += config.expRequired;
      level++;
    }

    const currentLevelExp = exp - totalExp;
    const nextLevelExp = this.getLevelConfig(level).expRequired;

    return { level, currentLevelExp, nextLevelExp };
  }

  /**
   * 添加经验值
   */
  async addExp(characterId: string, expGain: number): Promise<{
    character: CharacterDocument;
    leveledUp: boolean;
    levelsGained: number;
    rewards: any;
  }> {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new BadRequestException('角色不存在');
    }

    const oldLevel = character.level;
    const newExp = character.exp + expGain;

    // 计算新等级
    const { level: newLevel } = this.calculateLevelFromExp(newExp);
    const levelsGained = newLevel - oldLevel;

    // 更新角色
    character.exp = newExp;
    character.level = newLevel;

    const rewards = {
      exp: expGain,
      coins: 0,
      gems: 0,
      skillPoints: 0,
      items: [],
    };

    // 如果升级了，应用属性成长和奖励
    if (levelsGained > 0) {
      for (let i = oldLevel; i < newLevel; i++) {
        const config = this.getLevelConfig(i);
        
        // 属性成长
        character.maxHp += config.hpGrowth;
        character.maxMp += config.mpGrowth;
        character.atk += config.atkGrowth;
        character.def += config.defGrowth;
        character.matk += config.matkGrowth;
        character.mdef += config.mdefGrowth;
        character.spd += config.spdGrowth;

        // 技能点奖励
        character.skillPoints += config.skillPointReward;
        rewards.skillPoints += config.skillPointReward;

        // 升级奖励金币和仙玉
        const coinReward = 100 * (i + 1);
        const gemReward = i % 10 === 0 ? 50 : 0; // 每10级奖励50仙玉

        character.coins += coinReward;
        character.gems += gemReward;
        rewards.coins += coinReward;
        rewards.gems += gemReward;
      }

      // 升级后回满血蓝
      character.hp = character.maxHp;
      character.mp = character.maxMp;
    }

    await character.save();

    return {
      character,
      leveledUp: levelsGained > 0,
      levelsGained,
      rewards,
    };
  }

  /**
   * 获取角色等级信息
   */
  async getLevelInfo(characterId: string): Promise<{
    level: number;
    exp: number;
    currentLevelExp: number;
    nextLevelExp: number;
    expProgress: number;
    skillPoints: number;
    nextLevelRewards: any;
  }> {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new BadRequestException('角色不存在');
    }

    const { currentLevelExp, nextLevelExp } = this.calculateLevelFromExp(character.exp);
    const expProgress = (currentLevelExp / nextLevelExp) * 100;

    const nextLevelConfig = this.getLevelConfig(character.level);

    return {
      level: character.level,
      exp: character.exp,
      currentLevelExp,
      nextLevelExp,
      expProgress,
      skillPoints: character.skillPoints,
      nextLevelRewards: {
        hpGrowth: nextLevelConfig.hpGrowth,
        mpGrowth: nextLevelConfig.mpGrowth,
        atkGrowth: nextLevelConfig.atkGrowth,
        defGrowth: nextLevelConfig.defGrowth,
        matkGrowth: nextLevelConfig.matkGrowth,
        mdefGrowth: nextLevelConfig.mdefGrowth,
        spdGrowth: nextLevelConfig.spdGrowth,
        skillPoints: nextLevelConfig.skillPointReward,
        coins: 100 * (character.level + 1),
        gems: (character.level + 1) % 10 === 0 ? 50 : 0,
      },
    };
  }

  /**
   * 获取等级排行榜
   */
  async getLevelLeaderboard(limit: number = 100): Promise<any[]> {
    const characters = await this.characterModel
      .find()
      .sort({ level: -1, exp: -1 })
      .limit(limit)
      .select('name level exp sect race')
      .lean();

    return characters.map((char, index) => ({
      rank: index + 1,
      name: char.name,
      level: char.level,
      exp: char.exp,
      sect: char.sect,
      race: char.race,
    }));
  }

  /**
   * 根据活动类型计算经验奖励
   */
  calculateExpReward(activityType: string, params: any): number {
    const baseExpTable = {
      // 战斗相关
      wildBattle: 50, // 野外战斗
      bossBattle: 200, // Boss战斗
      dungeonBattle: 100, // 副本战斗
      arenaBattle: 80, // 竞技场
      
      // 任务相关
      mainQuest: 500, // 主线任务
      sideQuest: 200, // 支线任务
      dailyQuest: 100, // 日常任务
      
      // 其他活动
      exorcism: 150, // 降魔任务
      patrol: 80, // 巡逻
      gathering: 30, // 采集
    };

    let baseExp = baseExpTable[activityType] || 50;

    // 根据等级差调整经验
    if (params.levelDiff) {
      const levelMultiplier = 1 + (params.levelDiff * 0.1);
      baseExp = Math.floor(baseExp * Math.max(0.5, Math.min(2, levelMultiplier)));
    }

    // 连胜奖励
    if (params.winStreak) {
      const streakBonus = Math.min(params.winStreak * 0.05, 0.5); // 最多50%加成
      baseExp = Math.floor(baseExp * (1 + streakBonus));
    }

    // 首次通关奖励
    if (params.firstClear) {
      baseExp = Math.floor(baseExp * 2);
    }

    // VIP加成
    if (params.vipLevel) {
      const vipBonus = params.vipLevel * 0.1; // 每级VIP增加10%
      baseExp = Math.floor(baseExp * (1 + vipBonus));
    }

    return baseExp;
  }

  /**
   * 批量添加经验（用于完成任务、活动等）
   */
  async batchAddExp(updates: Array<{ characterId: string; exp: number; reason: string }>): Promise<any[]> {
    const results = [];

    for (const update of updates) {
      try {
        const result = await this.addExp(update.characterId, update.exp);
        results.push({
          characterId: update.characterId,
          success: true,
          ...result,
          reason: update.reason,
        });
      } catch (error) {
        results.push({
          characterId: update.characterId,
          success: false,
          error: error.message,
          reason: update.reason,
        });
      }
    }

    return results;
  }
}
