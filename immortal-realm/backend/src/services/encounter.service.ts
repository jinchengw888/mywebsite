import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

/**
 * 野外遭遇系统
 * 根据角色等级和队伍人数生成怪物
 */
@Injectable()
export class EncounterService {
  private monsters: any[];

  constructor() {
    const monstersPath = path.join(__dirname, '../../data/monsters.json');
    const data = JSON.parse(fs.readFileSync(monstersPath, 'utf-8'));
    this.monsters = data.monsters;
  }

  /**
   * 生成野外遭遇
   * @param playerLevel 玩家等级
   * @param partySize 队伍人数 (1-5)
   * @param race 可选：指定种族
   */
  generateEncounter(playerLevel: number, partySize: number = 1, race?: string): any[] {
    // 确定怪物等级范围 (玩家等级 ±3)
    const minLevel = Math.max(1, playerLevel - 3);
    const maxLevel = playerLevel + 3;

    // 筛选符合等级的怪物
    let availableMonsters = this.monsters.filter(
      (m) => m.level >= minLevel && m.level <= maxLevel,
    );

    // 如果指定种族，进一步筛选
    if (race) {
      availableMonsters = availableMonsters.filter((m) => m.race === race);
    }

    if (availableMonsters.length === 0) {
      // 如果没有符合的怪物，使用所有怪物
      availableMonsters = this.monsters;
    }

    // 生成怪物数量 = 队伍人数
    const encounterMonsters = [];
    for (let i = 0; i < partySize; i++) {
      const monster = this.selectMonster(availableMonsters, playerLevel);
      encounterMonsters.push(this.createMonsterInstance(monster, i));
    }

    return encounterMonsters;
  }

  /**
   * 选择怪物（倾向于选择等级接近的）
   */
  private selectMonster(monsters: any[], playerLevel: number): any {
    // 按等级差距排序，优先选择等级接近的
    const sorted = [...monsters].sort((a, b) => {
      const diffA = Math.abs(a.level - playerLevel);
      const diffB = Math.abs(b.level - playerLevel);
      return diffA - diffB;
    });

    // 70%概率选择前3个，30%概率随机
    if (Math.random() < 0.7 && sorted.length >= 3) {
      return sorted[Math.floor(Math.random() * 3)];
    } else {
      return sorted[Math.floor(Math.random() * sorted.length)];
    }
  }

  /**
   * 创建怪物实例
   */
  private createMonsterInstance(template: any, index: number): any {
    return {
      id: `${template.monsterId}_${Date.now()}_${index}`,
      ...template,
      currentHp: template.hp,
      currentMp: template.mp,
      buffs: [],
      debuffs: [],
    };
  }

  /**
   * 根据等级档次获取怪物池
   */
  getMonstersByTier(tier: number): any[] {
    const levelRanges = {
      1: [1, 10],
      2: [11, 20],
      3: [21, 30],
      4: [31, 40],
      5: [41, 50],
    };

    const [minLevel, maxLevel] = levelRanges[tier] || [1, 10];

    return this.monsters.filter(
      (m) => m.level >= minLevel && m.level <= maxLevel,
    );
  }

  /**
   * 获取特定种族的怪物
   */
  getMonstersByRace(race: string, level?: number): any[] {
    let filtered = this.monsters.filter((m) => m.race === race);

    if (level) {
      const minLevel = Math.max(1, level - 5);
      const maxLevel = level + 5;
      filtered = filtered.filter((m) => m.level >= minLevel && m.level <= maxLevel);
    }

    return filtered;
  }
}
