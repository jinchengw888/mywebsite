import { Model } from 'mongoose';
import { Inventory, InventoryDocument } from '../../schemas/inventory.schema';
import { ItemDocument } from '../../schemas/item.schema';
import { Equipment, EquipmentDocument } from '../../schemas/equipment.schema';
import { CharacterDocument } from '../../schemas/character.schema';
import { AuditLogDocument } from '../../schemas/audit-log.schema';
import { UseItemDto } from './dto/use-item.dto';
import { EnhanceEquipmentDto } from './dto/enhance-equipment.dto';
export declare class InventoryService {
    private inventoryModel;
    private itemModel;
    private equipmentModel;
    private characterModel;
    private auditLogModel;
    constructor(inventoryModel: Model<InventoryDocument>, itemModel: Model<ItemDocument>, equipmentModel: Model<EquipmentDocument>, characterModel: Model<CharacterDocument>, auditLogModel: Model<AuditLogDocument>);
    getInventory(characterId: string): Promise<{
        inventory: Inventory;
        items: any[];
        equipments: Equipment[];
    }>;
    useItem(characterId: string, dto: UseItemDto): Promise<{
        success: boolean;
        effect: any;
        message: string;
    }>;
    private applyItemEffect;
    enhanceEquipment(characterId: string, dto: EnhanceEquipmentDto): Promise<{
        success: boolean;
        equipment: Equipment;
        message: string;
        refund?: number;
    }>;
    addItem(characterId: string, itemId: string, quantity: number): Promise<void>;
    addEquipment(characterId: string, equipmentId: string): Promise<void>;
}
