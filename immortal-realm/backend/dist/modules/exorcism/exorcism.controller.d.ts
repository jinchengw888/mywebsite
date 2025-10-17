import { ExorcismService } from '../../services/exorcism.service';
export declare class ExorcismController {
    private exorcismService;
    constructor(exorcismService: ExorcismService);
    getProgress(req: any): Promise<import("../../schemas/exorcism.schema").ExorcismDocument>;
    startBattle(req: any, body: {
        characterLevel: number;
    }): Promise<{
        canStart: boolean;
        reason?: string;
        monsters?: any[];
        round?: number;
        battle?: number;
    }>;
    completeBattle(req: any, body: {
        victory: boolean;
    }): Promise<{
        progress: import("../../schemas/exorcism.schema").ExorcismDocument;
        roundCompleted: boolean;
        allCompleted: boolean;
    }>;
    claimReward(req: any, body: {
        round: number;
    }): Promise<{
        success: boolean;
        reward?: any;
        reason?: string;
    }>;
}
