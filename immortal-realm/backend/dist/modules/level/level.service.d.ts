import { Model } from 'mongoose';
import { CharacterDocument } from '../../schemas/character.schema';
export declare class LevelService {
    private characterModel;
    constructor(characterModel: Model<CharacterDocument>);
    private getLevelConfig;
    getTotalExpForLevel(level: number): number;
    calculateLevelFromExp(exp: number): {
        level: number;
        currentLevelExp: number;
        nextLevelExp: number;
    };
    addExp(characterId: string, expGain: number): Promise<{
        character: CharacterDocument;
        leveledUp: boolean;
        levelsGained: number;
        rewards: any;
    }>;
    getLevelInfo(characterId: string): Promise<{
        level: number;
        exp: number;
        currentLevelExp: number;
        nextLevelExp: number;
        expProgress: number;
        skillPoints: number;
        nextLevelRewards: any;
    }>;
    getLevelLeaderboard(limit?: number): Promise<any[]>;
    calculateExpReward(activityType: string, params: any): number;
    batchAddExp(updates: Array<{
        characterId: string;
        exp: number;
        reason: string;
    }>): Promise<any[]>;
}
