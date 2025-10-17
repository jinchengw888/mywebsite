"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PetService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const pet_schema_1 = require("../../schemas/pet.schema");
const character_schema_1 = require("../../schemas/character.schema");
const item_schema_1 = require("../../schemas/item.schema");
const audit_log_schema_1 = require("../../schemas/audit-log.schema");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
let PetService = class PetService {
    constructor(petModel, characterModel, itemModel, auditLogModel) {
        this.petModel = petModel;
        this.characterModel = characterModel;
        this.itemModel = itemModel;
        this.auditLogModel = auditLogModel;
        const petsPath = path.join(__dirname, '../../../../data/pets.json');
        const petsData = JSON.parse(fs.readFileSync(petsPath, 'utf-8'));
        this.petTemplates = petsData.pets;
    }
    async findByCharacter(characterId) {
        return this.petModel.find({ ownerId: characterId }).exec();
    }
    async catchPet(characterId, dto) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.NotFoundException('角色不存在');
        }
        const template = this.petTemplates.find(p => p.id === dto.petTemplateId);
        if (!template) {
            throw new common_1.NotFoundException('宠物模板不存在');
        }
        const staminaCost = 10;
        if (character.stamina < staminaCost) {
            throw new common_1.BadRequestException('体力不足');
        }
        let captureRate = template.captureRate;
        let itemUsed = null;
        if (dto.itemId) {
            const inventoryItem = character.inventory.find((inv) => inv.itemId === dto.itemId);
            if (!inventoryItem || inventoryItem.quantity < 1) {
                throw new common_1.BadRequestException('捕捉道具不足');
            }
            const itemTemplate = await this.itemModel.findOne({ itemId: dto.itemId });
            if (!itemTemplate) {
                throw new common_1.NotFoundException('道具模板不存在');
            }
            const captureBonus = itemTemplate.effects?.captureBonus || 20;
            captureRate += captureBonus;
            inventoryItem.quantity -= 1;
            if (inventoryItem.quantity === 0) {
                character.inventory = character.inventory.filter((inv) => inv.itemId !== dto.itemId);
            }
            await character.save();
            itemUsed = itemTemplate.name;
        }
        const rarityModifier = {
            common: 1.0,
            excellent: 0.8,
            rare: 0.6,
            epic: 0.4,
            legendary: 0.2,
        };
        captureRate *= rarityModifier[template.rarity] || 1.0;
        const luckBonus = (character.luck || 0) * 0.1;
        captureRate += luckBonus;
        captureRate = Math.max(1, Math.min(95, captureRate));
        character.stamina -= staminaCost;
        await character.save();
        const roll = Math.random() * 100;
        const success = roll < captureRate;
        if (!success) {
            await this.auditLogModel.create({
                userId: character.userId,
                action: 'pet_catch_failed',
                targetType: 'pet',
                targetId: dto.petTemplateId,
                changes: {
                    captureRate,
                    roll,
                    itemUsed,
                },
            });
            return {
                success: false,
                message: `捕捉失败！成功率: ${captureRate.toFixed(1)}%, 掷骰: ${roll.toFixed(1)}%`,
            };
        }
        const newPet = await this.createPetFromTemplate(characterId, template);
        await this.auditLogModel.create({
            userId: character.userId,
            action: 'pet_catch_success',
            targetType: 'pet',
            targetId: newPet._id.toString(),
            changes: {
                templateId: dto.petTemplateId,
                captureRate,
                roll,
                itemUsed,
                rarity: newPet.rarity,
            },
        });
        return {
            success: true,
            pet: newPet,
            message: `成功捕捉 ${newPet.name}！稀有度: ${newPet.rarity}`,
        };
    }
    async createPetFromTemplate(ownerId, template) {
        const aptitude = {
            hp: this.randomInRange(template.aptitude.hp),
            atk: this.randomInRange(template.aptitude.atk),
            def: this.randomInRange(template.aptitude.def),
            matk: template.aptitude.matk ? this.randomInRange(template.aptitude.matk) : 50,
            mdef: template.aptitude.mdef ? this.randomInRange(template.aptitude.mdef) : 50,
            spd: this.randomInRange(template.aptitude.spd),
        };
        const level = 1;
        const stats = {
            hp: Math.floor(template.baseStats.hp * (1 + aptitude.hp / 100)),
            atk: Math.floor(template.baseStats.atk * (1 + aptitude.atk / 100)),
            def: Math.floor(template.baseStats.def * (1 + aptitude.def / 100)),
            matk: Math.floor(template.baseStats.matk * (1 + aptitude.matk / 100)),
            mdef: Math.floor(template.baseStats.mdef * (1 + aptitude.mdef / 100)),
            spd: Math.floor(template.baseStats.spd * (1 + aptitude.spd / 100)),
        };
        const skills = template.skills.slice(0, 2).map(s => s.id);
        const pet = await this.petModel.create({
            ownerId,
            templateId: template.id,
            name: template.name,
            level,
            exp: 0,
            hp: stats.hp,
            maxHp: stats.hp,
            atk: stats.atk,
            def: stats.def,
            matk: stats.matk,
            mdef: stats.mdef,
            spd: stats.spd,
            aptitude,
            skills,
            rarity: template.rarity,
            type: template.type,
            totalBattles: 0,
        });
        return pet;
    }
    randomInRange(range) {
        const [min, max] = range.split('-').map(Number);
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }
    async activatePet(characterId, dto) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.NotFoundException('角色不存在');
        }
        const pet = await this.petModel.findOne({
            _id: dto.petId,
            ownerId: characterId,
        });
        if (!pet) {
            throw new common_1.NotFoundException('宠物不存在或不属于该角色');
        }
        character.activePet = dto.petId;
        await character.save();
        await this.auditLogModel.create({
            userId: character.userId,
            action: 'pet_activate',
            targetType: 'pet',
            targetId: dto.petId,
            changes: {
                petName: pet.name,
                petLevel: pet.level,
            },
        });
        return pet;
    }
    async learnSkill(characterId, dto) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.NotFoundException('角色不存在');
        }
        const pet = await this.petModel.findOne({
            _id: dto.petId,
            ownerId: characterId,
        });
        if (!pet) {
            throw new common_1.NotFoundException('宠物不存在或不属于该角色');
        }
        const inventoryItem = character.inventory.find((inv) => inv.itemId === dto.skillBookId);
        if (!inventoryItem || inventoryItem.quantity < 1) {
            throw new common_1.BadRequestException('技能书不足');
        }
        const skillBookTemplate = await this.itemModel.findOne({ itemId: dto.skillBookId });
        if (!skillBookTemplate) {
            throw new common_1.NotFoundException('技能书模板不存在');
        }
        const skillId = skillBookTemplate.effects?.skillId;
        if (!skillId) {
            throw new common_1.BadRequestException('技能书无效');
        }
        if (pet.skills.includes(skillId)) {
            throw new common_1.BadRequestException('宠物已学会该技能');
        }
        if (pet.skills.length < 4) {
            pet.skills.push(skillId);
        }
        else {
            if (dto.slotIndex === undefined) {
                throw new common_1.BadRequestException('技能槽已满，请指定要替换的技能槽位 (0-3)');
            }
            if (dto.slotIndex < 0 || dto.slotIndex > 3) {
                throw new common_1.BadRequestException('技能槽位无效');
            }
            const oldSkill = pet.skills[dto.slotIndex];
            pet.skills[dto.slotIndex] = skillId;
            await this.auditLogModel.create({
                userId: character.userId,
                action: 'pet_skill_replace',
                targetType: 'pet',
                targetId: dto.petId,
                changes: {
                    oldSkill,
                    newSkill: skillId,
                    slotIndex: dto.slotIndex,
                },
            });
        }
        inventoryItem.quantity -= 1;
        if (inventoryItem.quantity === 0) {
            character.inventory = character.inventory.filter((inv) => inv.itemId !== dto.skillBookId);
        }
        await character.save();
        await pet.save();
        await this.auditLogModel.create({
            userId: character.userId,
            action: 'pet_learn_skill',
            targetType: 'pet',
            targetId: dto.petId,
            changes: {
                skillId,
                skillBookId: dto.skillBookId,
                currentSkills: pet.skills,
            },
        });
        return pet;
    }
    async findOne(petId, characterId) {
        const pet = await this.petModel.findOne({
            _id: petId,
            ownerId: characterId,
        });
        if (!pet) {
            throw new common_1.NotFoundException('宠物不存在');
        }
        return pet;
    }
};
exports.PetService = PetService;
exports.PetService = PetService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(pet_schema_1.Pet.name)),
    __param(1, (0, mongoose_1.InjectModel)(character_schema_1.Character.name)),
    __param(2, (0, mongoose_1.InjectModel)(item_schema_1.Item.name)),
    __param(3, (0, mongoose_1.InjectModel)(audit_log_schema_1.AuditLog.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], PetService);
//# sourceMappingURL=pet.service.js.map