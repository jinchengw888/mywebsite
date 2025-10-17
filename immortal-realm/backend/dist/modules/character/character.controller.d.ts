import { CharacterService } from './character.service';
import { CreateCharacterDto } from './dto/create-character.dto';
export declare class CharacterController {
    private readonly characterService;
    constructor(characterService: CharacterService);
    getCharacter(req: any): Promise<{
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
    createCharacter(dto: CreateCharacterDto, req: any): Promise<{
        success: boolean;
        message: string;
        character: {
            id: string;
            name: string;
            sect: string;
            level: number;
        };
    }>;
}
