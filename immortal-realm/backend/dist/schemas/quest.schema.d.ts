import { Document } from 'mongoose';
export type QuestDocument = Quest & Document;
export declare class Quest {
    questId: string;
    name: string;
    type: string;
    description: string;
    steps: Array<{
        stepId: string;
        description: string;
        type: string;
        target?: string;
        count?: number;
    }>;
    rewards: {
        exp?: number;
        coins?: number;
        gems?: number;
        items?: Array<{
            itemId: string;
            quantity: number;
        }>;
        stamina?: number;
    };
    repeatable: boolean;
    limitPerDay: number;
    levelReq: number;
    prerequisites: string[];
    icon: string;
}
export declare const QuestSchema: import("mongoose").Schema<Quest, import("mongoose").Model<Quest, any, any, any, Document<unknown, any, Quest, any, {}> & Quest & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Quest, Document<unknown, {}, import("mongoose").FlatRecord<Quest>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<Quest> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
