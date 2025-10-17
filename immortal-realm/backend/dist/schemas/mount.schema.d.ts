import { Document } from 'mongoose';
export type MountDocument = Mount & Document;
export declare class Mount {
    mountId: string;
    ownerId: string;
    templateId: string;
    name: string;
    race: string;
    level: number;
    exp: number;
    bonusStats: {
        hp: number;
        atk: number;
        def: number;
        spd: number;
    };
    sprite: string;
    rarity: string;
}
export declare const MountSchema: import("mongoose").Schema<Mount, import("mongoose").Model<Mount, any, any, any, Document<unknown, any, Mount, any, {}> & Mount & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Mount, Document<unknown, {}, import("mongoose").FlatRecord<Mount>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<Mount> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
