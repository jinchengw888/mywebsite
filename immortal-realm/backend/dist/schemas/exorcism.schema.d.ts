import { Document } from 'mongoose';
export type ExorcismDocument = Exorcism & Document;
export declare class Exorcism {
    characterId: string;
    date: string;
    completedRounds: number;
    currentRoundBattles: number;
    rewards: Array<{
        round: number;
        exp: number;
        coins: number;
        items: Array<{
            itemId: string;
            quantity: number;
        }>;
    }>;
    isCompleted: boolean;
}
export declare const ExorcismSchema: import("mongoose").Schema<Exorcism, import("mongoose").Model<Exorcism, any, any, any, Document<unknown, any, Exorcism, any, {}> & Exorcism & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Exorcism, Document<unknown, {}, import("mongoose").FlatRecord<Exorcism>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<Exorcism> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
