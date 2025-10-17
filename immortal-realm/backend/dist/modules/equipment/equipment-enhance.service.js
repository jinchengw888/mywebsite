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
exports.EquipmentEnhanceService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const character_schema_1 = require("../../schemas/character.schema");
const equipment_schema_1 = require("../../schemas/equipment.schema");
let EquipmentEnhanceService = class EquipmentEnhanceService {
    constructor(characterModel, equipmentModel) {
        this.characterModel = characterModel;
        this.equipmentModel = equipmentModel;
    }
    async enhanceEquipment(characterId, equipmentId) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.BadRequestException('角色不存在');
        }
        const equipment = await this.equipmentModel.findById(equipmentId);
        if (!equipment) {
            throw new common_1.BadRequestException('装备不存在');
        }
        if (equipment.ownerId !== characterId) {
            throw new common_1.BadRequestException('装备不属于该角色');
        }
        if (equipment.enhanceLevel >= equipment.maxEnhanceLevel) {
            throw new common_1.BadRequestException('已达到最大强化等级');
        }
        const baseCost = 1000;
        const cost = Math.floor(baseCost * Math.pow(1.5, equipment.enhanceLevel));
        if (character.coins < cost) {
            throw new common_1.BadRequestException('金币不足');
        }
        const baseSuccessRate = 100;
        const successRate = Math.max(10, baseSuccessRate - equipment.enhanceLevel * 5);
        const success = Math.random() * 100 < successRate;
        character.coins -= cost;
        if (success) {
            equipment.enhanceLevel += 1;
            const bonusMultiplier = 0.05;
            const bonus = {};
            Object.keys(equipment.baseStats).forEach(stat => {
                const baseValue = equipment.baseStats[stat];
                const bonusValue = Math.floor(baseValue * bonusMultiplier);
                bonus[stat] = bonusValue;
                equipment.stats[stat] = equipment.baseStats[stat] + bonusValue * equipment.enhanceLevel;
            });
            await equipment.save();
            await character.save();
            if (this.isEquipped(character, equipmentId)) {
                await this.updateCharacterStats(character);
            }
            return {
                success: true,
                newLevel: equipment.enhanceLevel,
                cost,
                bonus,
            };
        }
        else {
            await character.save();
            if (equipment.enhanceLevel >= 10) {
                equipment.enhanceLevel = Math.max(0, equipment.enhanceLevel - 1);
                await equipment.save();
            }
            return {
                success: false,
                newLevel: equipment.enhanceLevel,
                cost,
                bonus: null,
            };
        }
    }
    async embedGem(characterId, equipmentId, gemId, slotIndex) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.BadRequestException('角色不存在');
        }
        const equipment = await this.equipmentModel.findById(equipmentId);
        if (!equipment) {
            throw new common_1.BadRequestException('装备不存在');
        }
        if (equipment.ownerId !== characterId) {
            throw new common_1.BadRequestException('装备不属于该角色');
        }
        if (slotIndex >= equipment.gemSlots) {
            throw new common_1.BadRequestException('槽位不存在');
        }
        if (equipment.gems && equipment.gems[slotIndex]) {
            throw new common_1.BadRequestException('槽位已有宝石，请先拆除');
        }
        const gemIndex = character.inventory.findIndex(item => item.itemId === gemId && item.quantity > 0);
        if (gemIndex === -1) {
            throw new common_1.BadRequestException('背包中没有该宝石');
        }
        if (!equipment.gems) {
            equipment.gems = [];
        }
        equipment.gems[slotIndex] = gemId;
        character.inventory[gemIndex].quantity -= 1;
        if (character.inventory[gemIndex].quantity === 0) {
            character.inventory.splice(gemIndex, 1);
        }
        await equipment.save();
        await character.save();
        if (this.isEquipped(character, equipmentId)) {
            await this.updateCharacterStats(character);
        }
        return equipment;
    }
    async removeGem(characterId, equipmentId, slotIndex) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.BadRequestException('角色不存在');
        }
        const equipment = await this.equipmentModel.findById(equipmentId);
        if (!equipment) {
            throw new common_1.BadRequestException('装备不存在');
        }
        if (equipment.ownerId !== characterId) {
            throw new common_1.BadRequestException('装备不属于该角色');
        }
        if (!equipment.gems || !equipment.gems[slotIndex]) {
            throw new common_1.BadRequestException('槽位没有宝石');
        }
        const gemId = equipment.gems[slotIndex];
        const removeCost = 500;
        if (character.coins < removeCost) {
            throw new common_1.BadRequestException('金币不足');
        }
        equipment.gems[slotIndex] = null;
        character.coins -= removeCost;
        const existingGem = character.inventory.find(item => item.itemId === gemId);
        if (existingGem) {
            existingGem.quantity += 1;
        }
        else {
            character.inventory.push({ itemId: gemId, quantity: 1 });
        }
        await equipment.save();
        await character.save();
        if (this.isEquipped(character, equipmentId)) {
            await this.updateCharacterStats(character);
        }
        return { equipment, gemId };
    }
    async upgradeRarity(characterId, equipmentId) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.BadRequestException('角色不存在');
        }
        const equipment = await this.equipmentModel.findById(equipmentId);
        if (!equipment) {
            throw new common_1.BadRequestException('装备不存在');
        }
        if (equipment.ownerId !== characterId) {
            throw new common_1.BadRequestException('装备不属于该角色');
        }
        const rarityOrder = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
        const currentIndex = rarityOrder.indexOf(equipment.rarity);
        if (currentIndex === rarityOrder.length - 1) {
            throw new common_1.BadRequestException('已达到最高品质');
        }
        const upgradeCost = {
            coins: 10000 * (currentIndex + 1),
            gems: 100 * (currentIndex + 1),
        };
        if (character.coins < upgradeCost.coins) {
            throw new common_1.BadRequestException('金币不足');
        }
        if (character.gems < upgradeCost.gems) {
            throw new common_1.BadRequestException('仙玉不足');
        }
        character.coins -= upgradeCost.coins;
        character.gems -= upgradeCost.gems;
        equipment.rarity = rarityOrder[currentIndex + 1];
        equipment.gemSlots += 1;
        Object.keys(equipment.baseStats).forEach(stat => {
            equipment.baseStats[stat] = Math.floor(equipment.baseStats[stat] * 1.3);
            equipment.stats[stat] = Math.floor(equipment.stats[stat] * 1.3);
        });
        await equipment.save();
        await character.save();
        if (this.isEquipped(character, equipmentId)) {
            await this.updateCharacterStats(character);
        }
        return equipment;
    }
    isEquipped(character, equipmentId) {
        return Object.values(character.equipment).includes(equipmentId);
    }
    async updateCharacterStats(character) {
        await character.save();
    }
    async getEquipmentDetails(equipmentId) {
        const equipment = await this.equipmentModel.findById(equipmentId);
        if (!equipment) {
            throw new common_1.BadRequestException('装备不存在');
        }
        return {
            id: equipment._id,
            name: equipment.name,
            type: equipment.type,
            rarity: equipment.rarity,
            level: equipment.level,
            enhanceLevel: equipment.enhanceLevel,
            maxEnhanceLevel: equipment.maxEnhanceLevel,
            baseStats: equipment.baseStats,
            stats: equipment.stats,
            gemSlots: equipment.gemSlots,
            gems: equipment.gems || [],
            price: equipment.price,
        };
    }
};
exports.EquipmentEnhanceService = EquipmentEnhanceService;
exports.EquipmentEnhanceService = EquipmentEnhanceService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(character_schema_1.Character.name)),
    __param(1, (0, mongoose_1.InjectModel)(equipment_schema_1.Equipment.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], EquipmentEnhanceService);
//# sourceMappingURL=equipment-enhance.service.js.map