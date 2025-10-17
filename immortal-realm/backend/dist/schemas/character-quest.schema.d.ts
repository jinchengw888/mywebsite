import { Document } from 'mongoose';
export type CharacterQuestDocument = CharacterQuest & Document;
export declare class CharacterQuest {
    characterId: string;
    questId: string;
    status: string;
    progress: Array<{
        stepId: string;
        current: number;
        required: number;
        completed: boolean;
    }>;
    todayCount: number;
    acceptedAt: Date;
    completedAt: Date;
}
export declare const CharacterQuestSchema: import("mongoose").Schema<CharacterQuest, import("mongoose").Model<CharacterQuest, any, any, any, Document<unknown, any, CharacterQuest, any, {}> & CharacterQuest & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, CharacterQuest, Document<unknown, {}, import("mongoose").FlatRecord<CharacterQuest>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<CharacterQuest> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
