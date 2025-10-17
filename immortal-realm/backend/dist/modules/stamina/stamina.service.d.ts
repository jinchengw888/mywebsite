import { Model } from 'mongoose';
import { CharacterDocument } from '../../schemas/character.schema';
export declare class StaminaService {
    private characterModel;
    private readonly STAMINA_RECOVER_RATE;
    private readonly MAX_STAMINA;
    private readonly DAILY_RESET_HOUR;
    constructor(characterModel: Model<CharacterDocument>);
    getStamina(characterId: string): Promise<{
        current: number;
        max: number;
        recoverRate: number;
        nextResetTime: Date;
    }>;
    consumeStamina(characterId: string, amount: number): Promise<boolean>;
    recoverStamina(characterId: string, amount: number): Promise<{
        success: boolean;
        stamina: number;
        recovered: number;
    }>;
    private calculateRecoveredStamina;
    private needsDailyReset;
    private getNextResetTime;
    private resetDaily;
}
