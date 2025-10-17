import { EquipmentService } from './equipment.service';
export declare class EquipmentController {
    private equipmentService;
    constructor(equipmentService: EquipmentService);
    equipItem(req: any, body: {
        itemId: string;
        slot: string;
    }): Promise<any>;
    unequipItem(req: any, slot: string): Promise<any>;
}
