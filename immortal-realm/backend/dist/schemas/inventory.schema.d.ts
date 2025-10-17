import { Document } from 'mongoose';
export type InventoryDocument = Inventory & Document;
export declare class Inventory {
    ownerId: string;
    items: Array<{
        itemId: string;
        quantity: number;
    }>;
    equips: string[];
    capacity: number;
    equipCapacity: number;
}
export declare const InventorySchema: import("mongoose").Schema<Inventory, import("mongoose").Model<Inventory, any, any, any, Document<unknown, any, Inventory, any, {}> & Inventory & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Inventory, Document<unknown, {}, import("mongoose").FlatRecord<Inventory>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<Inventory> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
