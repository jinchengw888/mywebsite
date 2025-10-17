import { Model } from 'mongoose';
import { ExorcismDocument } from '../schemas/exorcism.schema';
import { EncounterService } from './encounter.service';
export declare class ExorcismService {
    private exorcismModel;
    private encounterService;
    constructor(exorcismModel: Model<ExorcismDocument>, encounterService: EncounterService);
    getTodayProgress(characterId: string): Promise<ExorcismDocument>;
    startExorcismBattle(characterId: string, characterLevel: number): Promise<{
        canStart: boolean;
        reason?: string;
        monsters?: any[];
        round?: number;
        battle?: number;
    }>;
    completeBattle(characterId: string, victory: boolean): Promise<{
        progress: ExorcismDocument;
        roundCompleted: boolean;
        allCompleted: boolean;
    }>;
    claimRoundReward(characterId: string, round: number): Promise<{
        success: boolean;
        reward?: any;
        reason?: string;
    }>;
    private generateRoundItems;
    private getTodayDate;
}
