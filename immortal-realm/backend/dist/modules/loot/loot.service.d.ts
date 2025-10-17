import { Model } from 'mongoose';
import { InstanceDocument } from '../../schemas/instance.schema';
import { PityCounterDocument } from '../../schemas/pity-counter.schema';
interface LootItem {
    itemId: string;
    quantity: number;
    rarity: string;
}
interface PityResult {
    before: number;
    after: number;
    triggered: boolean;
}
export declare class LootService {
    private instanceModel;
    private pityCounterModel;
    private readonly PITY_BASELINE;
    constructor(instanceModel: Model<InstanceDocument>, pityCounterModel: Model<PityCounterDocument>);
    generateLoot(instanceId: string, characterId: string): Promise<{
        drops: LootItem[];
        pity: PityResult;
    }>;
    private getLootTable;
    private rollLoot;
    private weightedRandom;
    getPityCounter(characterId: string, instanceId: string): Promise<number>;
    resetPityCounter(characterId: string, instanceId: string): Promise<void>;
}
export {};
