"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InventoryService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const inventory_schema_1 = require("../../schemas/inventory.schema");
const item_schema_1 = require("../../schemas/item.schema");
const equipment_schema_1 = require("../../schemas/equipment.schema");
const character_schema_1 = require("../../schemas/character.schema");
const audit_log_schema_1 = require("../../schemas/audit-log.schema");
let InventoryService = class InventoryService {
    constructor(inventoryModel, itemModel, equipmentModel, characterModel, auditLogModel) {
        this.inventoryModel = inventoryModel;
        this.itemModel = itemModel;
        this.equipmentModel = equipmentModel;
        this.characterModel = characterModel;
        this.auditLogModel = auditLogModel;
    }
    async getInventory(characterId) {
        let inventory = await this.inventoryModel.findOne({ ownerId: characterId });
        if (!inventory) {
            inventory = await this.inventoryModel.create({
                ownerId: characterId,
                items: [],
                equips: [],
            });
        }
        const items = inventory.items || [];
        const equipments = await this.equipmentModel.find({
            _id: { $in: inventory.equips },
        });
        return {
            inventory,
            items,
            equipments,
        };
    }
    async useItem(characterId, dto) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.NotFoundException('角色不存在');
        }
        const inventory = await this.inventoryModel.findOne({ ownerId: characterId });
        if (!inventory) {
            throw new common_1.NotFoundException('背包不存在');
        }
        const itemEntry = inventory.items.find(i => i.itemId === dto.itemId);
        if (!itemEntry || itemEntry.quantity < dto.quantity) {
            throw new common_1.BadRequestException('物品数量不足');
        }
        const item = await this.itemModel.findOne({ itemId: dto.itemId });
        if (!item) {
            throw new common_1.NotFoundException('物品模板不存在');
        }
        const effect = await this.applyItemEffect(character, item);
        itemEntry.quantity -= dto.quantity;
        if (itemEntry.quantity <= 0) {
            inventory.items = inventory.items.filter(i => i.itemId !== dto.itemId);
        }
        await inventory.save();
        await character.save();
        await this.auditLogModel.create({
            userId: character.userId,
            action: 'item_use',
            targetType: 'item',
            targetId: dto.itemId,
            changes: {
                itemName: item.name,
                quantity: dto.quantity,
                effect,
            },
        });
        return {
            success: true,
            effect,
            message: `使用了 ${item.name} x${dto.quantity}`,
        };
    }
    async applyItemEffect(character, item) {
        const effect = item.effects || {};
        const result = {};
        if (effect.type === 'heal_hp') {
            const healAmount = effect.value || 0;
            const oldHp = character.hp;
            character.hp = Math.min(character.hp + healAmount, character.maxHp);
            result.hp = character.hp - oldHp;
        }
        if (effect.type === 'heal_mp') {
            const healAmount = effect.value || 0;
            result.mp = healAmount;
        }
        if (effect.type === 'restore_stamina') {
            const restoreAmount = effect.value || 0;
            const oldStamina = character.stamina;
            character.stamina = Math.min(character.stamina + restoreAmount, character.maxStamina);
            result.stamina = character.stamina - oldStamina;
        }
        if (effect.type === 'buff') {
            result.buff = {
                type: effect.bonus,
                duration: effect.duration,
            };
        }
        return result;
    }
    async enhanceEquipment(characterId, dto) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.NotFoundException('角色不存在');
        }
        const equipment = await this.equipmentModel.findOne({
            _id: dto.equipmentId,
            bindTo: characterId,
        });
        if (!equipment) {
            throw new common_1.NotFoundException('装备不存在或不属于该角色');
        }
        if (equipment.enhanceLevel >= 15) {
            throw new common_1.BadRequestException('装备已达最大强化等级');
        }
        const baseRate = 100;
        const levelPenalty = equipment.enhanceLevel * 5;
        const successRate = Math.max(10, baseRate - levelPenalty);
        const stoneCost = Math.pow(2, equipment.enhanceLevel);
        const coinCost = 100 * (equipment.enhanceLevel + 1);
        const inventory = await this.inventoryModel.findOne({ ownerId: characterId });
        if (!inventory) {
            throw new common_1.NotFoundException('背包不存在');
        }
        const stoneEntry = inventory.items.find(i => i.itemId === 'enhance_stone');
        if (!stoneEntry || stoneEntry.quantity < stoneCost) {
            throw new common_1.BadRequestException(`强化石不足，需要 ${stoneCost} 个`);
        }
        if (character.coins < coinCost) {
            throw new common_1.BadRequestException(`金币不足，需要 ${coinCost} 金币`);
        }
        stoneEntry.quantity -= stoneCost;
        if (stoneEntry.quantity <= 0) {
            inventory.items = inventory.items.filter(i => i.itemId !== 'enhance_stone');
        }
        character.coins -= coinCost;
        const roll = Math.random() * 100;
        const success = roll < successRate;
        let refund = 0;
        if (success) {
            equipment.enhanceLevel += 1;
            equipment.mainStat.value = Math.floor(equipment.mainStat.value * 1.05);
            equipment.subStats.forEach(stat => {
                stat.value = Math.floor(stat.value * 1.05);
            });
            await equipment.save();
            await this.auditLogModel.create({
                userId: character.userId,
                action: 'equipment_enhance_success',
                targetType: 'equipment',
                targetId: dto.equipmentId,
                changes: {
                    equipmentName: equipment.name,
                    oldLevel: equipment.enhanceLevel - 1,
                    newLevel: equipment.enhanceLevel,
                    successRate,
                    roll,
                },
            });
        }
        else {
            refund = Math.floor(stoneCost * 0.5);
            const refundEntry = inventory.items.find(i => i.itemId === 'enhance_stone');
            if (refundEntry) {
                refundEntry.quantity += refund;
            }
            else {
                inventory.items.push({
                    itemId: 'enhance_stone',
                    quantity: refund,
                });
            }
            await this.auditLogModel.create({
                userId: character.userId,
                action: 'equipment_enhance_failed',
                targetType: 'equipment',
                targetId: dto.equipmentId,
                changes: {
                    equipmentName: equipment.name,
                    level: equipment.enhanceLevel,
                    successRate,
                    roll,
                    refund,
                },
            });
        }
        await inventory.save();
        await character.save();
        return {
            success,
            equipment,
            message: success
                ? `强化成功！${equipment.name} +${equipment.enhanceLevel}`
                : `强化失败！返还 ${refund} 个强化石`,
            refund: success ? undefined : refund,
        };
    }
    async addItem(characterId, itemId, quantity) {
        let inventory = await this.inventoryModel.findOne({ ownerId: characterId });
        if (!inventory) {
            inventory = await this.inventoryModel.create({
                ownerId: characterId,
                items: [],
                equips: [],
            });
        }
        const itemEntry = inventory.items.find(i => i.itemId === itemId);
        if (itemEntry) {
            itemEntry.quantity += quantity;
        }
        else {
            inventory.items.push({ itemId, quantity });
        }
        await inventory.save();
    }
    async addEquipment(characterId, equipmentId) {
        let inventory = await this.inventoryModel.findOne({ ownerId: characterId });
        if (!inventory) {
            inventory = await this.inventoryModel.create({
                ownerId: characterId,
                items: [],
                equips: [],
            });
        }
        if (!inventory.equips.includes(equipmentId)) {
            inventory.equips.push(equipmentId);
            await inventory.save();
        }
    }
};
exports.InventoryService = InventoryService;
exports.InventoryService = InventoryService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(inventory_schema_1.Inventory.name)),
    __param(1, (0, mongoose_1.InjectModel)(item_schema_1.Item.name)),
    __param(2, (0, mongoose_1.InjectModel)(equipment_schema_1.Equipment.name)),
    __param(3, (0, mongoose_1.InjectModel)(character_schema_1.Character.name)),
    __param(4, (0, mongoose_1.InjectModel)(audit_log_schema_1.AuditLog.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], InventoryService);
//# sourceMappingURL=inventory.service.js.map