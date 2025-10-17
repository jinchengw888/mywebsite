import { Model } from 'mongoose';
import { DailyTaskDocument } from '../../schemas/daily-task.schema';
import { CharacterDocument } from '../../schemas/character.schema';
export declare class DailyService {
    private dailyTaskModel;
    private characterModel;
    constructor(dailyTaskModel: Model<DailyTaskDocument>, characterModel: Model<CharacterDocument>);
    getTodayProgress(characterId: string): Promise<DailyTaskDocument>;
    addWildKill(characterId: string): Promise<{
        progress: DailyTaskDocument;
        completed: boolean;
    }>;
    claimReward(characterId: string): Promise<{
        success: boolean;
        reward?: any;
        reason?: string;
    }>;
    private getTodayDate;
}
