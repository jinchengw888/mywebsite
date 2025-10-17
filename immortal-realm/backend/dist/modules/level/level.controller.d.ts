import { LevelService } from './level.service';
export declare class LevelController {
    private readonly levelService;
    constructor(levelService: LevelService);
    getLevelInfo(characterId: string): Promise<{
        level: number;
        exp: number;
        currentLevelExp: number;
        nextLevelExp: number;
        expProgress: number;
        skillPoints: number;
        nextLevelRewards: any;
    }>;
    addExp(characterId: string, body: {
        exp: number;
        reason?: string;
    }): Promise<{
        success: boolean;
        message: string;
        data: {
            character: {
                id: unknown;
                name: string;
                level: number;
                exp: number;
                hp: number;
                maxHp: number;
                mp: number;
                maxMp: number;
                atk: number;
                def: number;
                matk: number;
                mdef: number;
                spd: number;
                skillPoints: number;
                coins: number;
                gems: number;
            };
            leveledUp: boolean;
            levelsGained: number;
            rewards: any;
        };
    }>;
    calculateExpReward(body: {
        activityType: string;
        params?: any;
    }): Promise<{
        success: boolean;
        data: {
            activityType: string;
            expReward: number;
            params: any;
        };
    }>;
    getLeaderboard(limit?: string): Promise<{
        success: boolean;
        data: {
            leaderboard: any[];
            total: number;
        };
    }>;
    batchAddExp(body: {
        updates: Array<{
            characterId: string;
            exp: number;
            reason: string;
        }>;
    }): Promise<{
        success: boolean;
        message: string;
        data: {
            results: any[];
            total: number;
            succeeded: number;
            failed: number;
        };
    }>;
}
