declare class BattleUnitDto {
    id: string;
    name: string;
    type: string;
    side: string;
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
    skills?: any[];
}
export declare class SimulateBattleDto {
    allyTeam: BattleUnitDto[];
    enemyTeam: BattleUnitDto[];
    actions?: any[];
}
export {};
