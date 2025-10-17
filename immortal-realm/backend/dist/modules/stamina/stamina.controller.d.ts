import { StaminaService } from './stamina.service';
import { CharacterService } from '../character/character.service';
export declare class StaminaController {
    private readonly staminaService;
    private readonly characterService;
    constructor(staminaService: StaminaService, characterService: CharacterService);
    getStamina(req: any): Promise<{
        current: number;
        max: number;
        recoverRate: number;
        nextResetTime: Date;
    } | {
        success: boolean;
        message: string;
    }>;
}
