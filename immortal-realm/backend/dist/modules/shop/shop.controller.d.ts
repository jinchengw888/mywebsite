import { ShopService } from './shop.service';
export declare class ShopController {
    private readonly shopService;
    constructor(shopService: ShopService);
    getAllShops(): {
        success: boolean;
        data: Record<string, import("./shop.service").ShopItem[]>;
    };
    getAvailableItems(characterId: string, shopType: string): Promise<{
        success: boolean;
        data: {
            shopType: string;
            items: import("./shop.service").ShopItem[];
            total: number;
        };
    }>;
    buyItem(characterId: string, body: {
        shopType: string;
        itemId: string;
        quantity?: number;
    }): Promise<{
        success: boolean;
        message: string;
        data: {
            item: import("./shop.service").ShopItem;
            totalCost: {
                coins?: number;
                gems?: number;
            };
            character: {
                coins: number;
                gems: number;
                inventory: {
                    itemId: string;
                    quantity: number;
                    enhanceLevel?: number;
                    gems?: string[];
                }[];
            };
        };
    }>;
    sellItem(characterId: string, body: {
        itemId: string;
        quantity?: number;
    }): Promise<{
        success: boolean;
        message: string;
        data: {
            coinsGained: number;
            character: {
                coins: number;
                inventory: {
                    itemId: string;
                    quantity: number;
                    enhanceLevel?: number;
                    gems?: string[];
                }[];
            };
        };
    }>;
    sellMultipleItems(characterId: string, body: {
        items: Array<{
            itemId: string;
            quantity: number;
        }>;
    }): Promise<{
        success: boolean;
        message: string;
        data: {
            totalCoinsGained: number;
            character: {
                coins: number;
                inventory: {
                    itemId: string;
                    quantity: number;
                    enhanceLevel?: number;
                    gems?: string[];
                }[];
            };
        };
    }>;
}
