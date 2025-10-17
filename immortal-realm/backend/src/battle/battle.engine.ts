/**
 * 战斗引擎核心
 * 处理回合制战斗逻辑
 */

export interface BattleUnit {
  id: string;
  name: string;
  type: 'player' | 'pet' | 'enemy';
  side: 'ally' | 'enemy';
  
  // 属性
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  atk: number;
  def: number;
  matk: number;
  mdef: number;
  spd: number;
  crit: number;
  
  // 状态
  isDead: boolean;
  buffs: Buff[];
  debuffs: Debuff[];
  
  // 控制抗性 (每次被控制后增加)
  controlResistance: number;
  
  // 技能
  skills: Skill[];
}

export interface Skill {
  id: string;
  name: string;
  mpCost: number;
  type: 'physical_damage' | 'magic_damage' | 'heal' | 'buff' | 'debuff' | 'revive' | 'cleanse';
  target: 'single' | 'all' | 'all_ally' | 'all_enemy' | 'random' | 'self' | 'single_dead';
  power?: number;
  hits?: number | string; // 如 "2-3"
  buff?: BuffEffect;
  debuff?: DebuffEffect;
  critBonus?: number;
}

export interface BuffEffect {
  type: string;
  value: number;
  duration: number;
}

export interface DebuffEffect {
  type: string;
  value?: number;
  chance?: number;
  duration: number;
}

export interface Buff {
  id: string;
  name: string;
  type: 'atk_up' | 'def_up' | 'matk_up' | 'mdef_up' | 'spd_up' | 'crit_up' | 'dodge_up';
  value: number;
  duration: number;
  remainingTurns: number;
}

export interface Debuff {
  id: string;
  name: string;
  type: 'atk_down' | 'def_down' | 'matk_down' | 'mdef_down' | 'spd_down' | 
        'seal' | 'poison' | 'burn' | 'freeze' | 'stun' | 'confusion' | 'heal_reduce';
  value?: number;
  duration: number;
  remainingTurns: number;
}

export interface BattleAction {
  actorId: string;
  type: 'attack' | 'skill' | 'item' | 'defend' | 'escape';
  skillId?: string;
  targetId?: string;
  itemId?: string;
}

export interface BattleLog {
  round: number;
  message: string;
  type: 'action' | 'damage' | 'heal' | 'buff' | 'debuff' | 'death' | 'system';
  data?: any;
}

export class BattleEngine {
  private round: number = 1;
  private allyTeam: BattleUnit[] = [];
  private enemyTeam: BattleUnit[] = [];
  private battleLog: BattleLog[] = [];
  private isFinished: boolean = false;
  private winner: 'ally' | 'enemy' | null = null;

  constructor(allyTeam: BattleUnit[], enemyTeam: BattleUnit[]) {
    this.allyTeam = allyTeam;
    this.enemyTeam = enemyTeam;
    this.log('战斗开始！', 'system');
  }

  /**
   * 执行一个回合
   */
  public executeRound(actions: BattleAction[]): {
    success: boolean;
    logs: BattleLog[];
    allyTeam: BattleUnit[];
    enemyTeam: BattleUnit[];
    isFinished: boolean;
    winner: 'ally' | 'enemy' | null;
  } {
    this.log(`第 ${this.round} 回合开始`, 'system');

    // 1. 获取所有存活单位
    const allUnits = [...this.allyTeam, ...this.enemyTeam].filter(u => !u.isDead);

    // 2. 按速度排序（速度高的先行动）
    const actionOrder = this.calculateActionOrder(allUnits, actions);

    // 3. 依次执行行动
    for (const { unit, action } of actionOrder) {
      if (unit.isDead) continue;

      // 检查控制效果
      if (this.isControlled(unit)) {
        this.log(`${unit.name} 被控制，无法行动`, 'system');
        continue;
      }

      // 执行行动
      this.executeAction(unit, action);

      // 检查战斗是否结束
      if (this.checkBattleEnd()) {
        break;
      }
    }

    // 4. 回合结束处理
    this.endRoundEffects();

    this.round++;

    return {
      success: true,
      logs: this.battleLog,
      allyTeam: this.allyTeam,
      enemyTeam: this.enemyTeam,
      isFinished: this.isFinished,
      winner: this.winner,
    };
  }

  /**
   * 计算行动顺序
   */
  private calculateActionOrder(units: BattleUnit[], actions: BattleAction[]): Array<{ unit: BattleUnit; action: BattleAction }> {
    const order = units.map(unit => {
      const action = actions.find(a => a.actorId === unit.id);
      // 速度 + 随机(-3, +3) - 修订：降低波动
      const finalSpeed = unit.spd + this.random(-3, 3);
      return { unit, action: action || this.getDefaultAction(unit), speed: finalSpeed, luck: (unit as any).luck || 0 };
    });

    // 按速度降序排序，速度相同时按luck决胜
    order.sort((a, b) => {
      if (b.speed === a.speed) {
        return b.luck - a.luck;
      }
      return b.speed - a.speed;
    });

    return order.map(({ unit, action }) => ({ unit, action }));
  }

  /**
   * 获取默认行动（AI）
   */
  private getDefaultAction(unit: BattleUnit): BattleAction {
    // 简单AI：随机选择一个技能或普通攻击
    if (unit.mp >= 20 && unit.skills.length > 0 && Math.random() > 0.3) {
      const skill = unit.skills[Math.floor(Math.random() * unit.skills.length)];
      if (unit.mp >= skill.mpCost) {
        const targets = this.getValidTargets(unit, skill.target);
        return {
          actorId: unit.id,
          type: 'skill',
          skillId: skill.id,
          targetId: targets[0]?.id,
        };
      }
    }

    // 默认普通攻击
    const targets = this.getValidTargets(unit, 'single');
    return {
      actorId: unit.id,
      type: 'attack',
      targetId: targets[0]?.id,
    };
  }

  /**
   * 执行行动
   */
  private executeAction(actor: BattleUnit, action: BattleAction): void {
    switch (action.type) {
      case 'attack':
        this.executeAttack(actor, action.targetId!);
        break;
      case 'skill':
        this.executeSkill(actor, action.skillId!, action.targetId);
        break;
      case 'defend':
        this.executeDefend(actor);
        break;
      case 'item':
        // TODO: 实现道具使用
        break;
      case 'escape':
        // TODO: 实现逃跑
        break;
    }
  }

  /**
   * 执行普通攻击
   */
  private executeAttack(actor: BattleUnit, targetId: string): void {
    const target = this.findUnit(targetId);
    if (!target || target.isDead) return;

    const damage = this.calculatePhysicalDamage(actor, target, 100);
    this.applyDamage(target, damage);

    this.log(`${actor.name} 攻击 ${target.name}，造成 ${damage} 点伤害`, 'damage', { damage, targetId });
  }

  /**
   * 执行技能
   */
  private executeSkill(actor: BattleUnit, skillId: string, targetId?: string): void {
    const skill = actor.skills.find(s => s.id === skillId);
    if (!skill) return;

    // 检查MP
    if (actor.mp < skill.mpCost) {
      this.log(`${actor.name} 法力不足`, 'system');
      return;
    }

    actor.mp -= skill.mpCost;

    // 获取目标
    const targets = targetId 
      ? [this.findUnit(targetId)!].filter(Boolean)
      : this.getValidTargets(actor, skill.target);

    this.log(`${actor.name} 使用 ${skill.name}`, 'action');

    // 根据技能类型执行
    switch (skill.type) {
      case 'physical_damage':
        this.executePhysicalSkill(actor, skill, targets);
        break;
      case 'magic_damage':
        this.executeMagicSkill(actor, skill, targets);
        break;
      case 'heal':
        this.executeHealSkill(actor, skill, targets);
        break;
      case 'buff':
        this.executeBuffSkill(actor, skill, targets);
        break;
      case 'debuff':
        this.executeDebuffSkill(actor, skill, targets);
        break;
    }
  }

  /**
   * 执行物理技能
   */
  private executePhysicalSkill(actor: BattleUnit, skill: Skill, targets: BattleUnit[]): void {
    const hits = this.parseHits(skill.hits);
    
    for (let i = 0; i < hits; i++) {
      for (const target of targets) {
        if (target.isDead) continue;
        
        const damage = this.calculatePhysicalDamage(actor, target, skill.power || 100, skill.critBonus);
        this.applyDamage(target, damage);
        
        this.log(`对 ${target.name} 造成 ${damage} 点物理伤害`, 'damage', { damage, targetId: target.id });
      }
    }
  }

  /**
   * 执行法术技能
   */
  private executeMagicSkill(actor: BattleUnit, skill: Skill, targets: BattleUnit[]): void {
    const hits = this.parseHits(skill.hits);
    
    for (let i = 0; i < hits; i++) {
      for (const target of targets) {
        if (target.isDead) continue;
        
        const damage = this.calculateMagicDamage(actor, target, skill.power || 100);
        this.applyDamage(target, damage);
        
        this.log(`对 ${target.name} 造成 ${damage} 点法术伤害`, 'damage', { damage, targetId: target.id });

        // 应用debuff
        if (skill.debuff) {
          this.applyDebuff(target, skill.debuff, skill.name);
        }
      }
    }
  }

  /**
   * 执行治疗技能
   */
  private executeHealSkill(actor: BattleUnit, skill: Skill, targets: BattleUnit[]): void {
    for (const target of targets) {
      if (target.isDead) continue;
      
      const healAmount = Math.floor(actor.matk * (skill.power || 100) / 100);
      
      // 检查治疗减益
      const healReduce = target.debuffs.find(d => d.type === 'heal_reduce');
      const finalHeal = healReduce 
        ? Math.floor(healAmount * (1 - (healReduce.value || 0) / 100))
        : healAmount;
      
      target.hp = Math.min(target.maxHp, target.hp + finalHeal);
      
      this.log(`${target.name} 恢复 ${finalHeal} 点气血`, 'heal', { heal: finalHeal, targetId: target.id });
    }
  }

  /**
   * 执行增益技能
   */
  private executeBuffSkill(actor: BattleUnit, skill: Skill, targets: BattleUnit[]): void {
    if (!skill.buff) return;
    
    for (const target of targets) {
      if (target.isDead) continue;
      
      target.buffs.push({
        id: `buff_${Date.now()}_${Math.random()}`,
        name: skill.name,
        type: skill.buff.type as any,
        value: skill.buff.value,
        duration: skill.buff.duration,
        remainingTurns: skill.buff.duration,
      });
      
      this.log(`${target.name} 获得 ${skill.name} 效果`, 'buff', { targetId: target.id });
    }
  }

  /**
   * 执行减益技能
   */
  private executeDebuffSkill(actor: BattleUnit, skill: Skill, targets: BattleUnit[]): void {
    if (!skill.debuff) return;
    
    for (const target of targets) {
      if (target.isDead) continue;
      
      this.applyDebuff(target, skill.debuff, skill.name);
    }
  }

  /**
   * 应用减益效果
   */
  private applyDebuff(target: BattleUnit, debuffEffect: DebuffEffect, skillName: string): void {
    // 检查成功率
    if (debuffEffect.chance) {
      // 控制类技能受抗性影响
      const isControl = ['seal', 'stun', 'freeze', 'confusion'].includes(debuffEffect.type);
      const finalChance = isControl 
        ? debuffEffect.chance * (1 - target.controlResistance / 100)
        : debuffEffect.chance;
      
      if (Math.random() * 100 > finalChance) {
        this.log(`${target.name} 抵抗了 ${skillName}`, 'system');
        return;
      }
      
      // 增加控制抗性 - 修订：+20%
      if (isControl) {
        target.controlResistance = Math.min(80, target.controlResistance + 20);
      }
    }
    
    target.debuffs.push({
      id: `debuff_${Date.now()}_${Math.random()}`,
      name: skillName,
      type: debuffEffect.type as any,
      value: debuffEffect.value,
      duration: debuffEffect.duration,
      remainingTurns: debuffEffect.duration,
    });
    
    this.log(`${target.name} 受到 ${skillName} 效果`, 'debuff', { targetId: target.id });
  }

  /**
   * 执行防御
   */
  private executeDefend(actor: BattleUnit): void {
    actor.buffs.push({
      id: `defend_${Date.now()}`,
      name: '防御',
      type: 'def_up',
      value: 50,
      duration: 1,
      remainingTurns: 1,
    });
    
    this.log(`${actor.name} 进入防御状态`, 'action');
  }

  /**
   * 计算物理伤害
   */
  private calculatePhysicalDamage(attacker: BattleUnit, defender: BattleUnit, power: number, critBonus: number = 0): number {
    // 获取实际攻击力和防御力（考虑buff/debuff）
    const finalAtk = this.getFinalStat(attacker, 'atk');
    const finalDef = this.getFinalStat(defender, 'def');
    
    // 基础伤害
    let damage = (finalAtk * power / 100 - finalDef * 0.5);
    damage = Math.max(1, damage);
    
    // 随机系数 (0.9-1.1)
    damage *= (0.9 + Math.random() * 0.2);
    
    // 暴击判定
    const critRate = attacker.crit + critBonus;
    if (Math.random() * 100 < critRate) {
      damage *= 1.5;
      this.log('暴击！', 'system');
    }
    
    return Math.floor(damage);
  }

  /**
   * 计算法术伤害
   */
  private calculateMagicDamage(attacker: BattleUnit, defender: BattleUnit, power: number): number {
    const finalMatk = this.getFinalStat(attacker, 'matk');
    const finalMdef = this.getFinalStat(defender, 'mdef');
    
    let damage = (finalMatk * power / 100 - finalMdef * 0.3);
    damage = Math.max(1, damage);
    
    damage *= (0.9 + Math.random() * 0.2);
    
    return Math.floor(damage);
  }

  /**
   * 获取最终属性值（考虑buff/debuff）
   */
  private getFinalStat(unit: BattleUnit, stat: 'atk' | 'def' | 'matk' | 'mdef'): number {
    let value = unit[stat];
    
    // 应用buff
    const buffType = `${stat}_up` as any;
    const buffs = unit.buffs.filter(b => b.type === buffType);
    for (const buff of buffs) {
      value *= (1 + buff.value / 100);
    }
    
    // 应用debuff
    const debuffType = `${stat}_down` as any;
    const debuffs = unit.debuffs.filter(d => d.type === debuffType);
    for (const debuff of debuffs) {
      value *= (1 - (debuff.value || 0) / 100);
    }
    
    return Math.floor(value);
  }

  /**
   * 应用伤害
   */
  private applyDamage(target: BattleUnit, damage: number): void {
    target.hp -= damage;
    
    if (target.hp <= 0) {
      target.hp = 0;
      target.isDead = true;
      this.log(`${target.name} 倒下了`, 'death', { targetId: target.id });
    }
  }

  /**
   * 检查是否被控制
   */
  private isControlled(unit: BattleUnit): boolean {
    return unit.debuffs.some(d => ['seal', 'stun', 'freeze'].includes(d.type));
  }

  /**
   * 回合结束效果处理
   */
  private endRoundEffects(): void {
    const allUnits = [...this.allyTeam, ...this.enemyTeam];
    
    for (const unit of allUnits) {
      if (unit.isDead) continue;
      
      // 处理持续伤害
      const poison = unit.debuffs.find(d => d.type === 'poison');
      if (poison) {
        const damage = Math.floor(unit.maxHp * (poison.value || 5) / 100);
        this.applyDamage(unit, damage);
        this.log(`${unit.name} 受到毒伤害 ${damage}`, 'damage');
      }
      
      const burn = unit.debuffs.find(d => d.type === 'burn');
      if (burn) {
        const damage = Math.floor(unit.maxHp * (burn.value || 5) / 100);
        this.applyDamage(unit, damage);
        this.log(`${unit.name} 受到灼烧伤害 ${damage}`, 'damage');
      }
      
      // 控制抗性衰减 - 修订：每回合衰减10%，最低回到0%
      if (unit.controlResistance > 0) {
        unit.controlResistance = Math.max(0, unit.controlResistance - 10);
      }
      
      // 减少buff/debuff持续时间
      unit.buffs = unit.buffs.filter(b => {
        b.remainingTurns--;
        return b.remainingTurns > 0;
      });
      
      unit.debuffs = unit.debuffs.filter(d => {
        d.remainingTurns--;
        return d.remainingTurns > 0;
      });
    }
  }

  /**
   * 检查战斗是否结束
   */
  private checkBattleEnd(): boolean {
    const allyAlive = this.allyTeam.some(u => !u.isDead);
    const enemyAlive = this.enemyTeam.some(u => !u.isDead);
    
    if (!allyAlive) {
      this.isFinished = true;
      this.winner = 'enemy';
      this.log('战斗失败！', 'system');
      return true;
    }
    
    if (!enemyAlive) {
      this.isFinished = true;
      this.winner = 'ally';
      this.log('战斗胜利！', 'system');
      return true;
    }
    
    return false;
  }

  /**
   * 获取有效目标
   */
  private getValidTargets(actor: BattleUnit, targetType: string): BattleUnit[] {
    const enemies = actor.side === 'ally' ? this.enemyTeam : this.allyTeam;
    const allies = actor.side === 'ally' ? this.allyTeam : this.enemyTeam;
    
    switch (targetType) {
      case 'single':
        return enemies.filter(u => !u.isDead).slice(0, 1);
      case 'all':
      case 'all_enemy':
        return enemies.filter(u => !u.isDead);
      case 'all_ally':
        return allies.filter(u => !u.isDead);
      case 'self':
        return [actor];
      case 'random':
        const alive = enemies.filter(u => !u.isDead);
        return alive.length > 0 ? [alive[Math.floor(Math.random() * alive.length)]] : [];
      default:
        return [];
    }
  }

  /**
   * 查找单位
   */
  private findUnit(id: string): BattleUnit | undefined {
    return [...this.allyTeam, ...this.enemyTeam].find(u => u.id === id);
  }

  /**
   * 解析命中次数
   */
  private parseHits(hits?: number | string): number {
    if (!hits) return 1;
    if (typeof hits === 'number') return hits;
    
    // 解析 "2-3" 格式
    const [min, max] = hits.split('-').map(Number);
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  /**
   * 随机数
   */
  private random(min: number, max: number): number {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  /**
   * 记录日志
   */
  private log(message: string, type: BattleLog['type'], data?: any): void {
    this.battleLog.push({
      round: this.round,
      message,
      type,
      data,
    });
  }

  /**
   * 获取战斗状态
   */
  public getState() {
    return {
      round: this.round,
      allyTeam: this.allyTeam,
      enemyTeam: this.enemyTeam,
      logs: this.battleLog,
      isFinished: this.isFinished,
      winner: this.winner,
    };
  }
}
