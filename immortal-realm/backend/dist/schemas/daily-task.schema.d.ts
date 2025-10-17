import { Document } from 'mongoose';
export type DailyTaskDocument = DailyTask & Document;
export declare class DailyTask {
    characterId: string;
    date: string;
    wildKills: number;
    wildKillsRewarded: boolean;
    rewards: {
        exp?: number;
        coins?: number;
        items?: Array<{
            itemId: string;
            quantity: number;
        }>;
    };
}
export declare const DailyTaskSchema: import("mongoose").Schema<DailyTask, import("mongoose").Model<DailyTask, any, any, any, Document<unknown, any, DailyTask, any, {}> & DailyTask & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, DailyTask, Document<unknown, {}, import("mongoose").FlatRecord<DailyTask>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<DailyTask> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
