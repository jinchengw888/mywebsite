import { Document } from 'mongoose';
export type BattleLogDocument = BattleLog & Document;
export declare class BattleLog {
    battleId: string;
    participants: string[];
    battleType: string;
    seed: number;
    turns: Array<{
        round: number;
        actions: Array<{
            actorId: string;
            type: string;
            targetId?: string;
            skillId?: string;
            damage?: number;
            heal?: number;
        }>;
    }>;
    drops: Array<{
        itemId: string;
        quantity: number;
        rarity: string;
    }>;
    result: string;
    rewards: {
        exp?: number;
        coins?: number;
        items?: Array<{
            itemId: string;
            quantity: number;
        }>;
    };
    duration: number;
    totalRounds: number;
}
export declare const BattleLogSchema: import("mongoose").Schema<BattleLog, import("mongoose").Model<BattleLog, any, any, any, Document<unknown, any, BattleLog, any, {}> & BattleLog & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, BattleLog, Document<unknown, {}, import("mongoose").FlatRecord<BattleLog>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<BattleLog> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
