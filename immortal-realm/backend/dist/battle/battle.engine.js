"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BattleEngine = void 0;
class BattleEngine {
    constructor(allyTeam, enemyTeam) {
        this.round = 1;
        this.allyTeam = [];
        this.enemyTeam = [];
        this.battleLog = [];
        this.isFinished = false;
        this.winner = null;
        this.allyTeam = allyTeam;
        this.enemyTeam = enemyTeam;
        this.log('战斗开始！', 'system');
    }
    executeRound(actions) {
        this.log(`第 ${this.round} 回合开始`, 'system');
        const allUnits = [...this.allyTeam, ...this.enemyTeam].filter(u => !u.isDead);
        const actionOrder = this.calculateActionOrder(allUnits, actions);
        for (const { unit, action } of actionOrder) {
            if (unit.isDead)
                continue;
            if (this.isControlled(unit)) {
                this.log(`${unit.name} 被控制，无法行动`, 'system');
                continue;
            }
            this.executeAction(unit, action);
            if (this.checkBattleEnd()) {
                break;
            }
        }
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
    calculateActionOrder(units, actions) {
        const order = units.map(unit => {
            const action = actions.find(a => a.actorId === unit.id);
            const finalSpeed = unit.spd + this.random(-3, 3);
            return { unit, action: action || this.getDefaultAction(unit), speed: finalSpeed, luck: unit.luck || 0 };
        });
        order.sort((a, b) => {
            if (b.speed === a.speed) {
                return b.luck - a.luck;
            }
            return b.speed - a.speed;
        });
        return order.map(({ unit, action }) => ({ unit, action }));
    }
    getDefaultAction(unit) {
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
        const targets = this.getValidTargets(unit, 'single');
        return {
            actorId: unit.id,
            type: 'attack',
            targetId: targets[0]?.id,
        };
    }
    executeAction(actor, action) {
        switch (action.type) {
            case 'attack':
                this.executeAttack(actor, action.targetId);
                break;
            case 'skill':
                this.executeSkill(actor, action.skillId, action.targetId);
                break;
            case 'defend':
                this.executeDefend(actor);
                break;
            case 'item':
                break;
            case 'escape':
                break;
        }
    }
    executeAttack(actor, targetId) {
        const target = this.findUnit(targetId);
        if (!target || target.isDead)
            return;
        const damage = this.calculatePhysicalDamage(actor, target, 100);
        this.applyDamage(target, damage);
        this.log(`${actor.name} 攻击 ${target.name}，造成 ${damage} 点伤害`, 'damage', { damage, targetId });
    }
    executeSkill(actor, skillId, targetId) {
        const skill = actor.skills.find(s => s.id === skillId);
        if (!skill)
            return;
        if (actor.mp < skill.mpCost) {
            this.log(`${actor.name} 法力不足`, 'system');
            return;
        }
        actor.mp -= skill.mpCost;
        const targets = targetId
            ? [this.findUnit(targetId)].filter(Boolean)
            : this.getValidTargets(actor, skill.target);
        this.log(`${actor.name} 使用 ${skill.name}`, 'action');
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
    executePhysicalSkill(actor, skill, targets) {
        const hits = this.parseHits(skill.hits);
        for (let i = 0; i < hits; i++) {
            for (const target of targets) {
                if (target.isDead)
                    continue;
                const damage = this.calculatePhysicalDamage(actor, target, skill.power || 100, skill.critBonus);
                this.applyDamage(target, damage);
                this.log(`对 ${target.name} 造成 ${damage} 点物理伤害`, 'damage', { damage, targetId: target.id });
            }
        }
    }
    executeMagicSkill(actor, skill, targets) {
        const hits = this.parseHits(skill.hits);
        for (let i = 0; i < hits; i++) {
            for (const target of targets) {
                if (target.isDead)
                    continue;
                const damage = this.calculateMagicDamage(actor, target, skill.power || 100);
                this.applyDamage(target, damage);
                this.log(`对 ${target.name} 造成 ${damage} 点法术伤害`, 'damage', { damage, targetId: target.id });
                if (skill.debuff) {
                    this.applyDebuff(target, skill.debuff, skill.name);
                }
            }
        }
    }
    executeHealSkill(actor, skill, targets) {
        for (const target of targets) {
            if (target.isDead)
                continue;
            const healAmount = Math.floor(actor.matk * (skill.power || 100) / 100);
            const healReduce = target.debuffs.find(d => d.type === 'heal_reduce');
            const finalHeal = healReduce
                ? Math.floor(healAmount * (1 - (healReduce.value || 0) / 100))
                : healAmount;
            target.hp = Math.min(target.maxHp, target.hp + finalHeal);
            this.log(`${target.name} 恢复 ${finalHeal} 点气血`, 'heal', { heal: finalHeal, targetId: target.id });
        }
    }
    executeBuffSkill(actor, skill, targets) {
        if (!skill.buff)
            return;
        for (const target of targets) {
            if (target.isDead)
                continue;
            target.buffs.push({
                id: `buff_${Date.now()}_${Math.random()}`,
                name: skill.name,
                type: skill.buff.type,
                value: skill.buff.value,
                duration: skill.buff.duration,
                remainingTurns: skill.buff.duration,
            });
            this.log(`${target.name} 获得 ${skill.name} 效果`, 'buff', { targetId: target.id });
        }
    }
    executeDebuffSkill(actor, skill, targets) {
        if (!skill.debuff)
            return;
        for (const target of targets) {
            if (target.isDead)
                continue;
            this.applyDebuff(target, skill.debuff, skill.name);
        }
    }
    applyDebuff(target, debuffEffect, skillName) {
        if (debuffEffect.chance) {
            const isControl = ['seal', 'stun', 'freeze', 'confusion'].includes(debuffEffect.type);
            const finalChance = isControl
                ? debuffEffect.chance * (1 - target.controlResistance / 100)
                : debuffEffect.chance;
            if (Math.random() * 100 > finalChance) {
                this.log(`${target.name} 抵抗了 ${skillName}`, 'system');
                return;
            }
            if (isControl) {
                target.controlResistance = Math.min(80, target.controlResistance + 20);
            }
        }
        target.debuffs.push({
            id: `debuff_${Date.now()}_${Math.random()}`,
            name: skillName,
            type: debuffEffect.type,
            value: debuffEffect.value,
            duration: debuffEffect.duration,
            remainingTurns: debuffEffect.duration,
        });
        this.log(`${target.name} 受到 ${skillName} 效果`, 'debuff', { targetId: target.id });
    }
    executeDefend(actor) {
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
    calculatePhysicalDamage(attacker, defender, power, critBonus = 0) {
        const finalAtk = this.getFinalStat(attacker, 'atk');
        const finalDef = this.getFinalStat(defender, 'def');
        let damage = (finalAtk * power / 100 - finalDef * 0.5);
        damage = Math.max(1, damage);
        damage *= (0.9 + Math.random() * 0.2);
        const critRate = attacker.crit + critBonus;
        if (Math.random() * 100 < critRate) {
            damage *= 1.5;
            this.log('暴击！', 'system');
        }
        return Math.floor(damage);
    }
    calculateMagicDamage(attacker, defender, power) {
        const finalMatk = this.getFinalStat(attacker, 'matk');
        const finalMdef = this.getFinalStat(defender, 'mdef');
        let damage = (finalMatk * power / 100 - finalMdef * 0.3);
        damage = Math.max(1, damage);
        damage *= (0.9 + Math.random() * 0.2);
        return Math.floor(damage);
    }
    getFinalStat(unit, stat) {
        let value = unit[stat];
        const buffType = `${stat}_up`;
        const buffs = unit.buffs.filter(b => b.type === buffType);
        for (const buff of buffs) {
            value *= (1 + buff.value / 100);
        }
        const debuffType = `${stat}_down`;
        const debuffs = unit.debuffs.filter(d => d.type === debuffType);
        for (const debuff of debuffs) {
            value *= (1 - (debuff.value || 0) / 100);
        }
        return Math.floor(value);
    }
    applyDamage(target, damage) {
        target.hp -= damage;
        if (target.hp <= 0) {
            target.hp = 0;
            target.isDead = true;
            this.log(`${target.name} 倒下了`, 'death', { targetId: target.id });
        }
    }
    isControlled(unit) {
        return unit.debuffs.some(d => ['seal', 'stun', 'freeze'].includes(d.type));
    }
    endRoundEffects() {
        const allUnits = [...this.allyTeam, ...this.enemyTeam];
        for (const unit of allUnits) {
            if (unit.isDead)
                continue;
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
            if (unit.controlResistance > 0) {
                unit.controlResistance = Math.max(0, unit.controlResistance - 10);
            }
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
    checkBattleEnd() {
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
    getValidTargets(actor, targetType) {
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
    findUnit(id) {
        return [...this.allyTeam, ...this.enemyTeam].find(u => u.id === id);
    }
    parseHits(hits) {
        if (!hits)
            return 1;
        if (typeof hits === 'number')
            return hits;
        const [min, max] = hits.split('-').map(Number);
        return min + Math.floor(Math.random() * (max - min + 1));
    }
    random(min, max) {
        return min + Math.floor(Math.random() * (max - min + 1));
    }
    log(message, type, data) {
        this.battleLog.push({
            round: this.round,
            message,
            type,
            data,
        });
    }
    getState() {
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
exports.BattleEngine = BattleEngine;
//# sourceMappingURL=battle.engine.js.map