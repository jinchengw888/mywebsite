export declare class LevelService {
    getExpForLevel(level: number): number;
    getLevelFromExp(totalExp: number): {
        level: number;
        currentExp: number;
        nextLevelExp: number;
    };
    addExp(currentLevel: number, currentExp: number, expGain: number): {
        newLevel: number;
        newExp: number;
        leveledUp: boolean;
        levelsGained: number;
    };
    private getTotalExp;
    getStatGrowth(sect: string, level: number): {
        hp: number;
        mp: number;
        atk: number;
        def: number;
        matk: number;
        mdef: number;
        spd: number;
    };
}
