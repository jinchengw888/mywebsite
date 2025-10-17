import { Document } from 'mongoose';
export type EquipmentDocument = Equipment & Document;
export declare class Equipment {
    equipId: string;
    name: string;
    slot: string;
    type: string;
    rarity: string;
    level: number;
    ownerId: string;
    baseStats: {
        hp?: number;
        mp?: number;
        atk?: number;
        def?: number;
        matk?: number;
        mdef?: number;
        spd?: number;
        crit?: number;
    };
    stats: {
        hp?: number;
        mp?: number;
        atk?: number;
        def?: number;
        matk?: number;
        mdef?: number;
        spd?: number;
        crit?: number;
    };
    mainStat: {
        type: string;
        value: number;
    };
    subStats: Array<{
        type: string;
        value: number;
    }>;
    enhanceLevel: number;
    maxEnhanceLevel: number;
    gemSlots: number;
    gems: string[];
    bound: boolean;
    bindTo: string;
    locked: boolean;
    icon: string;
    description: string;
    price: number;
}
export declare const EquipmentSchema: import("mongoose").Schema<Equipment, import("mongoose").Model<Equipment, any, any, any, Document<unknown, any, Equipment, any, {}> & Equipment & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Equipment, Document<unknown, {}, import("mongoose").FlatRecord<Equipment>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<Equipment> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
