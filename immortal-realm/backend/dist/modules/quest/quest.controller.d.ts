import { QuestService } from './quest.service';
import { AcceptQuestDto } from './dto/accept-quest.dto';
import { CompleteQuestDto } from './dto/complete-quest.dto';
export declare class QuestController {
    private readonly questService;
    constructor(questService: QuestService);
    getDailyQuests(req: any): Promise<any[]>;
    acceptQuest(dto: AcceptQuestDto, req: any): Promise<import("../../schemas/character-quest.schema").CharacterQuest>;
    completeQuest(dto: CompleteQuestDto, req: any): Promise<{
        quest: import("../../schemas/character-quest.schema").CharacterQuest;
        rewards: any;
    }>;
}
