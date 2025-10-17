export interface BattleUnit {
    id: string;
    name: string;
    type: 'player' | 'pet' | 'enemy';
    side: 'ally' | 'enemy';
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
    isDead: boolean;
    buffs: Buff[];
    debuffs: Debuff[];
    controlResistance: number;
    skills: Skill[];
}
export interface Skill {
    id: string;
    name: string;
    mpCost: number;
    type: 'physical_damage' | 'magic_damage' | 'heal' | 'buff' | 'debuff' | 'revive' | 'cleanse';
    target: 'single' | 'all' | 'all_ally' | 'all_enemy' | 'random' | 'self' | 'single_dead';
    power?: number;
    hits?: number | string;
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
    type: 'atk_down' | 'def_down' | 'matk_down' | 'mdef_down' | 'spd_down' | 'seal' | 'poison' | 'burn' | 'freeze' | 'stun' | 'confusion' | 'heal_reduce';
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
export declare class BattleEngine {
    private round;
    private allyTeam;
    private enemyTeam;
    private battleLog;
    private isFinished;
    private winner;
    constructor(allyTeam: BattleUnit[], enemyTeam: BattleUnit[]);
    executeRound(actions: BattleAction[]): {
        success: boolean;
        logs: BattleLog[];
        allyTeam: BattleUnit[];
        enemyTeam: BattleUnit[];
        isFinished: boolean;
        winner: 'ally' | 'enemy' | null;
    };
    private calculateActionOrder;
    private getDefaultAction;
    private executeAction;
    private executeAttack;
    private executeSkill;
    private executePhysicalSkill;
    private executeMagicSkill;
    private executeHealSkill;
    private executeBuffSkill;
    private executeDebuffSkill;
    private applyDebuff;
    private executeDefend;
    private calculatePhysicalDamage;
    private calculateMagicDamage;
    private getFinalStat;
    private applyDamage;
    private isControlled;
    private endRoundEffects;
    private checkBattleEnd;
    private getValidTargets;
    private findUnit;
    private parseHits;
    private random;
    private log;
    getState(): {
        round: number;
        allyTeam: BattleUnit[];
        enemyTeam: BattleUnit[];
        logs: BattleLog[];
        isFinished: boolean;
        winner: "enemy" | "ally";
    };
}
