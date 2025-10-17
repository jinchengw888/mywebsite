import { Document } from 'mongoose';
export type PetDocument = Pet & Document;
export declare class Pet {
    ownerId: string;
    templateId: string;
    name: string;
    level: number;
    exp: number;
    hp: number;
    maxHp: number;
    atk: number;
    def: number;
    matk: number;
    mdef: number;
    spd: number;
    aptitude: {
        hp: number;
        atk: number;
        def: number;
        matk: number;
        mdef: number;
        spd: number;
    };
    skills: string[];
    collar?: string;
    armor?: string;
    accessory?: string;
    rarity: string;
    type: string;
    totalBattles: number;
}
export declare const PetSchema: import("mongoose").Schema<Pet, import("mongoose").Model<Pet, any, any, any, Document<unknown, any, Pet, any, {}> & Pet & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Pet, Document<unknown, {}, import("mongoose").FlatRecord<Pet>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<Pet> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
