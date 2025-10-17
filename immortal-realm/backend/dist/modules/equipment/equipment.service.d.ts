import { Model } from 'mongoose';
import { CharacterDocument } from '../../schemas/character.schema';
export declare class EquipmentService {
    private characterModel;
    private weaponsData;
    private itemsData;
    constructor(characterModel: Model<CharacterDocument>);
    equipItem(characterId: string, itemId: string, slot: string): Promise<any>;
    unequipItem(characterId: string, slot: string): Promise<any>;
    getEquipmentInfo(characterId: string): any;
    private findItem;
    private recalculateStats;
}
