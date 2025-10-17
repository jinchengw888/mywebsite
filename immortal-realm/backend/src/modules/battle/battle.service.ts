import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BattleEngine, BattleUnit, BattleAction } from '../../battle/battle.engine';
import { Character, CharacterDocument } from '../../schemas/character.schema';
import { Pet, PetDocument } from '../../schemas/pet.schema';
import { BattleLog, BattleLogDocument } from '../../schemas/battle-log.schema';
import { Instance, InstanceDocument } from '../../schemas/instance.schema';
import { SimulateBattleDto, BattleActionDto } from './dto';
import { StaminaService } from '../stamina/stamina.service';
import { LootService } from '../loot/loot.service';
import * as fs from 'fs';
import * as path from 'path';

interface ActiveBattle {
  battleId: string;
  engine: BattleEngine;
  characterId: string;
  instanceId?: string;
  startTime: number;
}

@Injectable()
export class BattleService {
  private activeBattles: Map<string, ActiveBattle> = new Map();
  private sectData: any;

  constructor(
    @InjectModel(Character.name) private characterModel: Model<CharacterDocument>,
    @InjectModel(Pet.name) private petModel: Model<PetDocument>,
    @InjectModel(BattleLog.name) private battleLogModel: Model<BattleLogDocument>,
    @InjectModel(Instance.name) private instanceModel: Model<InstanceDocument>,
    private staminaService: StaminaService,
    private lootService: LootService,
  ) {
    // 加载门派数据
    const sectDataPath = path.join(__dirname, '../../../data/sects.json');
    this.sectData = JSON.parse(fs.readFileSync(sectDataPath, 'utf-8'));
  }

  /**
   * 模拟战斗（测试用）
   */
  async simulate(dto: SimulateBattleDto, userId: string) {
    // 转换DTO为BattleUnit
    const allyTeam: BattleUnit[] = dto.allyTeam.map(unit => ({
      ...unit,
      type: unit.type as 'player' | 'pet' | 'enemy',
      side: unit.side as 'ally' | 'enemy',
      isDead: false,
      buffs: [],
      debuffs: [],
      controlResistance: 0,
      skills: unit.skills || [],
    }));

    const enemyTeam: BattleUnit[] = dto.enemyTeam.map(unit => ({
      ...unit,
      type: unit.type as 'player' | 'pet' | 'enemy',
      side: unit.side as 'ally' | 'enemy',
      isDead: false,
      buffs: [],
      debuffs: [],
      controlResistance: 0,
      skills: unit.skills || [],
    }));

    // 创建战斗引擎
    const engine = new BattleEngine(allyTeam, enemyTeam);

    // 执行战斗（最多20回合）
    const maxRounds = 20;
    let result;

    for (let i = 0; i < maxRounds; i++) {
      const actions = dto.actions || [];
      result = engine.executeRound(actions);

      if (result.isFinished) {
        break;
      }
    }

    const state = engine.getState();

    // 保存战斗日志
    const battleId = `battle_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    await this.saveBattleLog(battleId, state, 'daily', [userId]);

    return {
      success: true,
      battleId,
      result: {
        winner: state.winner,
        isFinished: state.isFinished,
        totalRounds: state.round - 1,
        duration: 0,
      },
      finalState: {
        allyTeam: state.allyTeam,
        enemyTeam: state.enemyTeam,
      },
      battleLog: state.logs,
      statistics: this.calculateStatistics(state),
    };
  }

  /**
   * 开始副本战斗
   */
  async startInstance(instanceId: string, userId: string) {
    // 获取角色
    const character = await this.getCharacterByUserId(userId);
    if (!character) {
      throw new NotFoundException('角色不存在，请先创建角色');
    }

    // 获取副本配置
    const instance = await this.instanceModel.findOne({ instanceId });
    if (!instance) {
      throw new NotFoundException('副本不存在');
    }

    // 检查等级要求
    if (character.level < instance.levelReq) {
      throw new BadRequestException(`等级不足，需要${instance.levelReq}级`);
    }

    // 检查日常次数
    if (instance.dailyLimit > 0) {
      const todayCount = character.dailyProgress?.dungeons?.[instanceId] || 0;
      if (todayCount >= instance.dailyLimit) {
        throw new BadRequestException(`今日次数已用完（${todayCount}/${instance.dailyLimit}）`);
      }
    }

    // 扣除体力
    await this.staminaService.consumeStamina((character as any)._id.toString(), instance.staminaCost);

    // 构建队伍
    const allyTeam = await this.buildPlayerTeam(character);
    const enemyTeam = this.buildEnemyTeam(instance);

    // 创建战斗引擎
    const engine = new BattleEngine(allyTeam, enemyTeam);
    const battleId = `battle_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // 保存到活跃战斗
    this.activeBattles.set(battleId, {
      battleId,
      engine,
      characterId: (character as any)._id.toString(),
      instanceId,
      startTime: Date.now(),
    });

    return {
      success: true,
      battleId,
      instance: {
        id: instance.instanceId,
        name: instance.name,
        difficulty: instance.difficulty,
      },
      allyTeam: allyTeam.map(u => ({
        id: u.id,
        name: u.name,
        hp: u.hp,
        maxHp: u.maxHp,
        mp: u.mp,
        maxMp: u.maxMp,
      })),
      enemyTeam: enemyTeam.map(u => ({
        id: u.id,
        name: u.name,
        hp: u.hp,
        maxHp: u.maxHp,
      })),
    };
  }

  /**
   * 提交战斗指令
   */
  async submitAction(battleId: string, dto: BattleActionDto, userId: string) {
    const battle = this.activeBattles.get(battleId);
    if (!battle) {
      throw new NotFoundException('战斗不存在或已结束');
    }

    // 验证是否是该玩家的战斗
    const character = await this.getCharacterByUserId(userId);
    if ((character as any)._id.toString() !== battle.characterId) {
      throw new BadRequestException('无权操作此战斗');
    }

    // 执行回合
    const actions: BattleAction[] = [
      {
        actorId: dto.actorId,
        type: dto.type as any,
        skillId: dto.skillId,
        targetId: dto.targetId,
        itemId: dto.itemId,
      },
    ];

    const result = battle.engine.executeRound(actions);

    // 如果战斗结束，清理
    if (result.isFinished) {
      this.activeBattles.delete(battleId);
    }

    return {
      success: true,
      round: battle.engine.getState().round - 1,
      logs: result.logs,
      allyTeam: result.allyTeam,
      enemyTeam: result.enemyTeam,
      isFinished: result.isFinished,
      winner: result.winner,
    };
  }

  /**
   * 获取战斗状态
   */
  async getBattleState(battleId: string, userId: string) {
    const battle = this.activeBattles.get(battleId);
    if (!battle) {
      throw new NotFoundException('战斗不存在或已结束');
    }

    const state = battle.engine.getState();

    return {
      success: true,
      battleId,
      round: state.round,
      allyTeam: state.allyTeam,
      enemyTeam: state.enemyTeam,
      logs: state.logs,
      isFinished: state.isFinished,
      winner: state.winner,
    };
  }

  /**
   * 结束战斗并结算
   */
  async finishBattle(battleId: string, userId: string) {
    const battle = this.activeBattles.get(battleId);
    if (!battle) {
      throw new NotFoundException('战斗不存在或已结束');
    }

    const character = await this.getCharacterByUserId(userId);
    if ((character as any)._id.toString() !== battle.characterId) {
      throw new BadRequestException('无权操作此战斗');
    }

    const state = battle.engine.getState();
    const duration = Math.floor((Date.now() - battle.startTime) / 1000);

    // 计算奖励
    const rewards = await this.calculateRewards(
      character,
      state,
      battle.instanceId,
    );

    // 保存战斗日志
    await this.saveBattleLog(
      battleId,
      state,
      battle.instanceId ? 'dungeon' : 'daily',
      [(character as any)._id.toString()],
      rewards,
      duration,
    );

    // 发放奖励
    if (state.winner === 'ally') {
      await this.grantRewards((character as any)._id.toString(), rewards);

      // 更新日常次数
      if (battle.instanceId) {
        await this.characterModel.updateOne(
          { _id: (character as any)._id },
          {
            $inc: {
              [`dailyProgress.dungeons.${battle.instanceId}`]: 1,
            },
          },
        );
      }
    }

    // 清理战斗
    this.activeBattles.delete(battleId);

    return {
      success: true,
      result: state.winner === 'ally' ? 'victory' : 'defeat',
      rewards: state.winner === 'ally' ? rewards : null,
      pity: rewards?.pity || null,
      statistics: this.calculateStatistics(state),
      duration,
    };
  }

  /**
   * 构建玩家队伍
   */
  private async buildPlayerTeam(character: Character): Promise<BattleUnit[]> {
    const team: BattleUnit[] = [];

    // 获取门派技能
    const sect = this.sectData.sects.find((s: any) => s.id === character.sect);
    const skills = sect.skills
      .filter((s: any) => character.learnedSkills.includes(s.id))
      .map((s: any) => ({
        id: s.id,
        name: s.name,
        mpCost: s.mpCost,
        type: s.type,
        target: s.target,
        power: s.power,
        hits: s.hits,
        buff: s.buff,
        debuff: s.debuff,
        critBonus: s.critBonus,
      }));

    // 添加角色
    team.push({
      id: 'player',
      name: character.name,
      type: 'player',
      side: 'ally',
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
      isDead: false,
      buffs: [],
      debuffs: [],
      controlResistance: character.resistCtrl,
      skills,
    });

    // 添加宠物
    if (character.activePet) {
      const pet = await this.petModel.findById(character.activePet);
      if (pet) {
        team.push({
          id: 'pet',
          name: pet.name,
          type: 'pet',
          side: 'ally',
          hp: pet.hp,
          maxHp: pet.maxHp,
          mp: 0,
          maxMp: 0,
          atk: pet.atk,
          def: pet.def,
          matk: pet.matk,
          mdef: pet.mdef,
          spd: pet.spd,
          crit: 5,
          isDead: false,
          buffs: [],
          debuffs: [],
          controlResistance: 0,
          skills: [], // TODO: 加载宠物技能
        });
      }
    }

    return team;
  }

  /**
   * 构建敌方队伍
   */
  private buildEnemyTeam(instance: Instance): BattleUnit[] {
    const team: BattleUnit[] = [];

    instance.enemies.forEach((enemy, index) => {
      // 简单的敌人属性计算
      const level = enemy.level;
      team.push({
        id: `enemy${index + 1}`,
        name: enemy.templateId,
        type: 'enemy',
        side: 'enemy',
        hp: 50 + level * 10,
        maxHp: 50 + level * 10,
        mp: 0,
        maxMp: 0,
        atk: 15 + level * 2,
        def: 10 + level * 1.5,
        matk: 10 + level * 1.5,
        mdef: 8 + level * 1.2,
        spd: 30 + level,
        crit: 2,
        isDead: false,
        buffs: [],
        debuffs: [],
        controlResistance: 0,
        skills: [],
      });
    });

    return team;
  }

  /**
   * 计算奖励
   */
  private async calculateRewards(
    character: Character,
    state: any,
    instanceId?: string,
  ) {
    const baseExp = 500;
    const baseCoins = 200;

    // 生成掉落（带保底信息）
    let drops = [];
    let pity = { before: 0, after: 0, triggered: false };

    if (instanceId) {
      const lootResult = await this.lootService.generateLoot(instanceId, (character as any)._id.toString());
      drops = lootResult.drops;
      pity = lootResult.pity;
    }

    return {
      exp: baseExp,
      coins: baseCoins,
      items: drops,
      pity,
    };
  }

  /**
   * 发放奖励
   */
  private async grantRewards(characterId: string, rewards: any) {
    // 增加经验和金币
    await this.characterModel.updateOne(
      { _id: characterId },
      {
        $inc: {
          exp: rewards.exp,
          coins: rewards.coins,
        },
      },
    );

    // TODO: 添加物品到背包
  }

  /**
   * 保存战斗日志
   */
  private async saveBattleLog(
    battleId: string,
    state: any,
    battleType: string,
    participants: string[],
    rewards?: any,
    duration?: number,
  ) {
    await this.battleLogModel.create({
      battleId,
      participants,
      battleType,
      seed: Math.floor(Math.random() * 1000000),
      turns: [], // 简化版，不保存详细回合
      drops: rewards?.items || [],
      result: state.winner === 'ally' ? 'victory' : 'defeat',
      rewards,
      duration,
      totalRounds: state.round - 1,
    });
  }

  /**
   * 计算战斗统计
   */
  private calculateStatistics(state: any) {
    // 简单统计
    return {
      totalDamageDealt: 0,
      totalDamageTaken: 0,
      skillsUsed: 0,
      criticalHits: 0,
      roundsCompleted: state.round - 1,
    };
  }

  /**
   * 通过userId获取角色
   */
  private async getCharacterByUserId(userId: string): Promise<Character> {
    const character = await this.characterModel.findOne({ userId });
    if (!character) {
      throw new NotFoundException('角色不存在');
    }
    return character;
  }
}
