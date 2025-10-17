import { EncounterService } from '../../services/encounter.service';
export declare class EncounterController {
    private encounterService;
    constructor(encounterService: EncounterService);
    startEncounter(body: {
        playerLevel: number;
        partySize: number;
        race?: string;
    }): Promise<{
        success: boolean;
        monsters: any[];
        encounterType: string;
    }>;
    getMonsters(tier?: number, race?: string): Promise<any[] | {
        message: string;
    }>;
}
