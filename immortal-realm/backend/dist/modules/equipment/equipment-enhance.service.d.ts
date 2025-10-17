import { Model } from 'mongoose';
import { CharacterDocument } from '../../schemas/character.schema';
import { EquipmentDocument } from '../../schemas/equipment.schema';
export interface EquipmentData {
    id: string;
    name: string;
    type: 'weapon' | 'helmet' | 'armor' | 'pants' | 'boots' | 'accessory';
    rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
    level: number;
    stats: {
        hp?: number;
        mp?: number;
        atk?: number;
        def?: number;
        matk?: number;
        mdef?: number;
        spd?: number;
        crit?: number;
    };
    gemSlots: number;
    enhanceLevel: number;
    maxEnhanceLevel: number;
    price: number;
}
export interface GemData {
    id: string;
    name: string;
    level: number;
    type: 'hp' | 'mp' | 'atk' | 'def' | 'matk' | 'mdef' | 'spd' | 'crit';
    value: number;
    price: number;
}
export declare class EquipmentEnhanceService {
    private characterModel;
    private equipmentModel;
    constructor(characterModel: Model<CharacterDocument>, equipmentModel: Model<EquipmentDocument>);
    enhanceEquipment(characterId: string, equipmentId: string): Promise<{
        success: boolean;
        newLevel: number;
        cost: number;
        bonus: any;
    }>;
    embedGem(characterId: string, equipmentId: string, gemId: string, slotIndex: number): Promise<EquipmentDocument>;
    removeGem(characterId: string, equipmentId: string, slotIndex: number): Promise<{
        equipment: EquipmentDocument;
        gemId: string;
    }>;
    upgradeRarity(characterId: string, equipmentId: string): Promise<EquipmentDocument>;
    private isEquipped;
    private updateCharacterStats;
    getEquipmentDetails(equipmentId: string): Promise<any>;
}
