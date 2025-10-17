import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Character, CharacterDocument } from '../../schemas/character.schema';
import { User, UserDocument } from '../../schemas/user.schema';
import { Inventory, InventoryDocument } from '../../schemas/inventory.schema';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class CharacterService {
  private sectData: any;

  constructor(
    @InjectModel(Character.name) private characterModel: Model<CharacterDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Inventory.name) private inventoryModel: Model<InventoryDocument>,
  ) {
    // 加载门派数据
    const sectDataPath = path.join(__dirname, '../../../data/sects.json');
    this.sectData = JSON.parse(fs.readFileSync(sectDataPath, 'utf-8'));
  }

  /**
   * 创建角色
   */
  async createCharacter(userId: string, name: string, sectId: string) {
    // 检查角色名是否已存在
    const existingCharacter = await this.characterModel.findOne({ name });
    if (existingCharacter) {
      throw new BadRequestException('角色名已被使用');
    }

    // 检查用户是否已有角色
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    if (user.characters && user.characters.length > 0) {
      throw new BadRequestException('每个账号只能创建一个角色');
    }

    // 获取门派数据
    const sect = this.sectData.sects.find((s: any) => s.id === sectId);
    if (!sect) {
      throw new BadRequestException('门派不存在');
    }

    // 创建角色
    const character = await this.characterModel.create({
      userId,
      name,
      sect: sectId,
      level: 1,
      exp: 0,
      hp: sect.baseStats.hp,
      maxHp: sect.baseStats.hp,
      mp: sect.baseStats.mp,
      maxMp: sect.baseStats.mp,
      atk: sect.baseStats.atk,
      def: sect.baseStats.def,
      matk: sect.baseStats.matk,
      mdef: sect.baseStats.mdef,
      spd: sect.baseStats.spd,
      crit: sect.baseStats.crit,
      hitRate: 0,
      resistCtrl: 0,
      luck: 5,
      coins: 1000,
      gems: 100,
      stamina: 120,
      maxStamina: 120,
      lastStaminaRecover: new Date(),
      lastDailyReset: new Date(),
      learnedSkills: [sect.skills[0].id], // 学会第一个技能
      skillPoints: 0,
      equipment: {},
      inventory: [],
      pets: [],
      dailyProgress: {
        ghostHunt: 0,
        patrol: 0,
        dungeons: {},
      },
      friends: [],
      totalBattles: 0,
      wins: 0,
      losses: 0,
    });

    // 创建背包
    await this.inventoryModel.create({
      ownerId: character._id.toString(),
      items: [
        { itemId: 'hp_potion_small', quantity: 5 },
        { itemId: 'mp_potion_small', quantity: 5 },
      ],
      equips: [],
      capacity: 100,
      equipCapacity: 50,
    });

    // 更新用户的角色列表
    await this.userModel.updateOne(
      { _id: userId },
      { $push: { characters: character._id.toString() } },
    );

    return {
      success: true,
      message: '角色创建成功',
      character: {
        id: character._id.toString(),
        name: character.name,
        sect: character.sect,
        level: character.level,
      },
    };
  }

  /**
   * 获取角色信息
   */
  async getCharacter(userId: string) {
    const user = await this.userModel.findById(userId);
    if (!user || !user.characters || user.characters.length === 0) {
      return {
        success: true,
        character: null,
      };
    }

    const characterId = user.characters[0];
    const character = await this.characterModel.findById(characterId);

    if (!character) {
      return {
        success: true,
        character: null,
      };
    }

    return {
      success: true,
      character: {
        id: character._id.toString(),
        name: character.name,
        sect: character.sect,
        level: character.level,
        exp: character.exp,
        hp: character.hp,
        maxHp: character.maxHp,
        mp: character.mp,
        maxMp: character.maxMp,
        atk: character.atk,
        def: character.def,
        matk: character.matk,
        mdef: character.mdef,
        spd: character.spd,
        crit: character.crit,
        hitRate: character.hitRate,
        resistCtrl: character.resistCtrl,
        luck: character.luck,
        coins: character.coins,
        gems: character.gems,
        stamina: character.stamina,
        maxStamina: character.maxStamina,
        learnedSkills: character.learnedSkills,
        skillPoints: character.skillPoints,
        equipment: character.equipment,
        pets: character.pets,
        activePet: character.activePet,
        dailyProgress: character.dailyProgress,
        totalBattles: character.totalBattles,
        wins: character.wins,
        losses: character.losses,
      },
    };
  }

  /**
   * 增加经验值
   */
  async addExp(characterId: string, exp: number) {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new NotFoundException('角色不存在');
    }

    const newExp = character.exp + exp;
    const expNeeded = this.getExpNeeded(character.level);

    let levelsGained = 0;
    let currentExp = newExp;
    let currentLevel = character.level;

    // 计算升级
    while (currentExp >= this.getExpNeeded(currentLevel)) {
      currentExp -= this.getExpNeeded(currentLevel);
      currentLevel++;
      levelsGained++;
    }

    // 如果升级了，计算新属性
    if (levelsGained > 0) {
      const sect = this.sectData.sects.find((s: any) => s.id === character.sect);
      const newStats = this.calculateStats(sect, currentLevel);

      await this.characterModel.updateOne(
        { _id: characterId },
        {
          $set: {
            level: currentLevel,
            exp: currentExp,
            maxHp: newStats.maxHp,
            maxMp: newStats.maxMp,
            atk: newStats.atk,
            def: newStats.def,
            matk: newStats.matk,
            mdef: newStats.mdef,
            spd: newStats.spd,
            crit: newStats.crit,
            skillPoints: character.skillPoints + levelsGained,
          },
        },
      );

      return {
        success: true,
        levelsGained,
        newLevel: currentLevel,
        newStats,
      };
    } else {
      await this.characterModel.updateOne(
        { _id: characterId },
        { $set: { exp: currentExp } },
      );

      return {
        success: true,
        levelsGained: 0,
      };
    }
  }

  /**
   * 计算升级所需经验
   */
  private getExpNeeded(level: number): number {
    // 经验公式: 100 * level^1.5
    return Math.floor(100 * Math.pow(level, 1.5));
  }

  /**
   * 计算角色属性
   */
  private calculateStats(sect: any, level: number) {
    const levelDiff = level - 1;
    return {
      maxHp: Math.floor(sect.baseStats.hp + sect.growthStats.hp * levelDiff),
      maxMp: Math.floor(sect.baseStats.mp + sect.growthStats.mp * levelDiff),
      atk: Math.floor(sect.baseStats.atk + sect.growthStats.atk * levelDiff),
      def: Math.floor(sect.baseStats.def + sect.growthStats.def * levelDiff),
      matk: Math.floor(sect.baseStats.matk + sect.growthStats.matk * levelDiff),
      mdef: Math.floor(sect.baseStats.mdef + sect.growthStats.mdef * levelDiff),
      spd: Math.floor(sect.baseStats.spd + sect.growthStats.spd * levelDiff),
      crit: parseFloat((sect.baseStats.crit + sect.growthStats.crit * levelDiff).toFixed(1)),
    };
  }

  /**
   * 更新战斗统计
   */
  async updateBattleStats(characterId: string, won: boolean) {
    const update = won
      ? { $inc: { totalBattles: 1, wins: 1 } }
      : { $inc: { totalBattles: 1, losses: 1 } };

    await this.characterModel.updateOne({ _id: characterId }, update);
  }

  /**
   * 恢复HP/MP
   */
  async recoverHpMp(characterId: string, hp?: number, mp?: number) {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new NotFoundException('角色不存在');
    }

    const updates: any = {};
    if (hp !== undefined) {
      updates.hp = Math.min(character.hp + hp, character.maxHp);
    }
    if (mp !== undefined) {
      updates.mp = Math.min(character.mp + mp, character.maxMp);
    }

    await this.characterModel.updateOne({ _id: characterId }, { $set: updates });

    return {
      success: true,
      hp: updates.hp,
      mp: updates.mp,
    };
  }
}
