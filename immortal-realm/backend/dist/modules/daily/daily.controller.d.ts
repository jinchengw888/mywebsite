import { DailyService } from './daily.service';
export declare class DailyController {
    private dailyService;
    constructor(dailyService: DailyService);
    getProgress(req: any): Promise<import("../../schemas/daily-task.schema").DailyTaskDocument>;
    addKill(req: any): Promise<{
        progress: import("../../schemas/daily-task.schema").DailyTaskDocument;
        completed: boolean;
    }>;
    claimReward(req: any): Promise<{
        success: boolean;
        reward?: any;
        reason?: string;
    }>;
}
