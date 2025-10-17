import { Model } from 'mongoose';
import { CharacterDocument } from '../../schemas/character.schema';
import { UserDocument } from '../../schemas/user.schema';
import { InventoryDocument } from '../../schemas/inventory.schema';
export declare class CharacterService {
    private characterModel;
    private userModel;
    private inventoryModel;
    private sectData;
    constructor(characterModel: Model<CharacterDocument>, userModel: Model<UserDocument>, inventoryModel: Model<InventoryDocument>);
    createCharacter(userId: string, name: string, sectId: string): Promise<{
        success: boolean;
        message: string;
        character: {
            id: string;
            name: string;
            sect: string;
            level: number;
        };
    }>;
    getCharacter(userId: string): Promise<{
        success: boolean;
        character: {
            id: string;
            name: string;
            sect: string;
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
            coins: number;
            gems: number;
            stamina: number;
            maxStamina: number;
            learnedSkills: string[];
            skillPoints: number;
            equipment: {
                weapon?: string;
                helmet?: string;
                armor?: string;
                pants?: string;
                boots?: string;
            };
            pets: string[];
            activePet: string;
            dailyProgress: {
                wildKills?: number;
                exorcismRounds?: number;
                exorcismBattles?: number;
                dungeons?: {
                    [key: string]: number;
                };
            };
            totalBattles: number;
            wins: number;
            losses: number;
        };
    }>;
    addExp(characterId: string, exp: number): Promise<{
        success: boolean;
        levelsGained: number;
        newLevel: number;
        newStats: {
            maxHp: number;
            maxMp: number;
            atk: number;
            def: number;
            matk: number;
            mdef: number;
            spd: number;
            crit: number;
        };
    } | {
        success: boolean;
        levelsGained: number;
        newLevel?: undefined;
        newStats?: undefined;
    }>;
    private getExpNeeded;
    private calculateStats;
    updateBattleStats(characterId: string, won: boolean): Promise<void>;
    recoverHpMp(characterId: string, hp?: number, mp?: number): Promise<{
        success: boolean;
        hp: any;
        mp: any;
    }>;
}
