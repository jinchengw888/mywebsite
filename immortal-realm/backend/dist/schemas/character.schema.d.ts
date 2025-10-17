import { Document } from 'mongoose';
export type CharacterDocument = Character & Document;
export declare class Character {
    name: string;
    userId: string;
    race: string;
    gender: string;
    sect: string;
    appearance: {
        bodyType: string;
        hairStyle: number;
        hairColor: string;
        faceStyle: number;
    };
    level: number;
    exp: number;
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
    hitRate: number;
    resistCtrl: number;
    luck: number;
    rage: number;
    maxRage: number;
    coins: number;
    gems: number;
    stamina: number;
    maxStamina: number;
    lastStaminaRecover: Date;
    lastDailyReset: Date;
    learnedSkills: string[];
    skillPoints: number;
    equipment: {
        weapon?: string;
        helmet?: string;
        armor?: string;
        pants?: string;
        boots?: string;
    };
    weaponType?: string;
    inventory: Array<{
        itemId: string;
        quantity: number;
        enhanceLevel?: number;
        gems?: string[];
    }>;
    pets: string[];
    activePet?: string;
    mounts: string[];
    activeMount?: string;
    dailyProgress: {
        wildKills?: number;
        exorcismRounds?: number;
        exorcismBattles?: number;
        dungeons?: {
            [key: string]: number;
        };
    };
    position: {
        mapId: string;
        x: number;
        y: number;
    };
    formation: string;
    friends: string[];
    guildId?: string;
    totalBattles: number;
    wins: number;
    losses: number;
}
export declare const CharacterSchema: import("mongoose").Schema<Character, import("mongoose").Model<Character, any, any, any, Document<unknown, any, Character, any, {}> & Character & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Character, Document<unknown, {}, import("mongoose").FlatRecord<Character>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<Character> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
