import { Model } from 'mongoose';
import { CharacterDocument } from '../../schemas/character.schema';
import { ItemDocument } from '../../schemas/item.schema';
export interface ShopItem {
    id: string;
    name: string;
    description: string;
    type: 'consumable' | 'equipment' | 'gem' | 'material' | 'special';
    rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
    price: {
        coins?: number;
        gems?: number;
    };
    stock: number;
    refreshDaily: boolean;
    levelRequirement: number;
    vipRequirement?: number;
}
export declare class ShopService {
    private characterModel;
    private itemModel;
    constructor(characterModel: Model<CharacterDocument>, itemModel: Model<ItemDocument>);
    getShopItems(): Record<string, ShopItem[]>;
    buyItem(characterId: string, shopType: string, itemId: string, quantity?: number): Promise<{
        character: CharacterDocument;
        item: ShopItem;
        totalCost: {
            coins?: number;
            gems?: number;
        };
    }>;
    sellItem(characterId: string, itemId: string, quantity?: number): Promise<{
        character: CharacterDocument;
        coinsGained: number;
    }>;
    sellMultipleItems(characterId: string, items: Array<{
        itemId: string;
        quantity: number;
    }>): Promise<{
        character: CharacterDocument;
        totalCoinsGained: number;
    }>;
    getAvailableItems(characterId: string, shopType: string): Promise<ShopItem[]>;
}
