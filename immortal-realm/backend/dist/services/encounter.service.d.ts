export declare class EncounterService {
    private monsters;
    constructor();
    generateEncounter(playerLevel: number, partySize?: number, race?: string): any[];
    private selectMonster;
    private createMonsterInstance;
    getMonstersByTier(tier: number): any[];
    getMonstersByRace(race: string, level?: number): any[];
}
