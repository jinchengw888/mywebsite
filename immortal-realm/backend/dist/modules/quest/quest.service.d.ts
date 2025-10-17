import { Model } from 'mongoose';
import { CharacterQuest, CharacterQuestDocument } from '../../schemas/character-quest.schema';
import { CharacterDocument } from '../../schemas/character.schema';
import { ItemDocument } from '../../schemas/item.schema';
import { AuditLogDocument } from '../../schemas/audit-log.schema';
import { AcceptQuestDto } from './dto/accept-quest.dto';
import { CompleteQuestDto } from './dto/complete-quest.dto';
export declare class QuestService {
    private questModel;
    private characterModel;
    private itemModel;
    private auditLogModel;
    private questTemplates;
    constructor(questModel: Model<CharacterQuestDocument>, characterModel: Model<CharacterDocument>, itemModel: Model<ItemDocument>, auditLogModel: Model<AuditLogDocument>);
    getDailyQuests(characterId: string): Promise<any[]>;
    private canAcceptQuest;
    acceptQuest(characterId: string, dto: AcceptQuestDto): Promise<CharacterQuest>;
    completeQuest(characterId: string, dto: CompleteQuestDto): Promise<{
        quest: CharacterQuest;
        rewards: any;
    }>;
    private grantRewards;
    private getExpNeeded;
    updateProgress(characterId: string, questId: string, stepId: string, increment?: number): Promise<void>;
    dailyReset(characterId: string): Promise<void>;
}
