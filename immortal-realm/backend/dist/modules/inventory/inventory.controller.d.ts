import { InventoryService } from './inventory.service';
import { UseItemDto } from './dto/use-item.dto';
import { EnhanceEquipmentDto } from './dto/enhance-equipment.dto';
export declare class InventoryController {
    private readonly inventoryService;
    constructor(inventoryService: InventoryService);
    getInventory(req: any): Promise<{
        inventory: import("../../schemas/inventory.schema").Inventory;
        items: any[];
        equipments: import("../../schemas/equipment.schema").Equipment[];
    }>;
    useItem(dto: UseItemDto, req: any): Promise<{
        success: boolean;
        effect: any;
        message: string;
    }>;
    enhanceEquipment(dto: EnhanceEquipmentDto, req: any): Promise<{
        success: boolean;
        equipment: import("../../schemas/equipment.schema").Equipment;
        message: string;
        refund?: number;
    }>;
}
