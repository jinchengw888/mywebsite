import { Document } from 'mongoose';
export type PityCounterDocument = PityCounter & Document;
export declare class PityCounter {
    characterId: string;
    instanceId: string;
    pulls: number;
    threshold: number;
    lastPullAt: Date;
    lastPityAt: Date;
}
export declare const PityCounterSchema: import("mongoose").Schema<PityCounter, import("mongoose").Model<PityCounter, any, any, any, Document<unknown, any, PityCounter, any, {}> & PityCounter & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, PityCounter, Document<unknown, {}, import("mongoose").FlatRecord<PityCounter>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<PityCounter> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
