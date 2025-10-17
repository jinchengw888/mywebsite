import { Document } from 'mongoose';
export type MonsterDocument = Monster & Document;
export declare class Monster {
    monsterId: string;
    name: string;
    race: string;
    level: number;
    aiType: string;
    hp: number;
    maxHp: number;
    mp: number;
    maxMp: number;
    atk: number;
    def: number;
    matk: number;
    mdef: number;
    spd: number;
    crit: number;
    skills: string[];
    drops: {
        exp: number;
        coins: number;
        items?: Array<{
            itemId: string;
            chance: number;
            quantity: number;
        }>;
    };
    sprite?: string;
    description?: string;
}
export declare const MonsterSchema: import("mongoose").Schema<Monster, import("mongoose").Model<Monster, any, any, any, Document<unknown, any, Monster, any, {}> & Monster & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Monster, Document<unknown, {}, import("mongoose").FlatRecord<Monster>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<Monster> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
