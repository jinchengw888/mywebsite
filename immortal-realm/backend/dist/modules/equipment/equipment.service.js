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
exports.EquipmentService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const character_schema_1 = require("../../schemas/character.schema");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
let EquipmentService = class EquipmentService {
    constructor(characterModel) {
        this.characterModel = characterModel;
        const weaponsPath = path.join(__dirname, '../../../data/weapons.json');
        const itemsPath = path.join(__dirname, '../../../data/items.json');
        this.weaponsData = JSON.parse(fs.readFileSync(weaponsPath, 'utf-8'));
        this.itemsData = JSON.parse(fs.readFileSync(itemsPath, 'utf-8'));
    }
    async equipItem(characterId, itemId, slot) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.NotFoundException('角色不存在');
        }
        const item = this.findItem(itemId);
        if (!item) {
            throw new common_1.NotFoundException('物品不存在');
        }
        if (item.levelReq && character.level < item.levelReq) {
            throw new Error(`需要等级 ${item.levelReq}`);
        }
        const inventoryItem = character.inventory.find((i) => i.itemId === itemId);
        if (!inventoryItem) {
            throw new Error('背包中没有该物品');
        }
        const oldItem = character.equipment[slot];
        if (oldItem) {
            const existingInInventory = character.inventory.find((i) => i.itemId === oldItem);
            if (existingInInventory) {
                existingInInventory.quantity += 1;
            }
            else {
                character.inventory.push({ itemId: oldItem, quantity: 1 });
            }
        }
        character.equipment[slot] = itemId;
        inventoryItem.quantity -= 1;
        if (inventoryItem.quantity <= 0) {
            character.inventory = character.inventory.filter((i) => i.itemId !== itemId);
        }
        if (slot === 'weapon' && item.type) {
            character.weaponType = item.type;
        }
        this.recalculateStats(character);
        await character.save();
        return {
            success: true,
            character,
            equipped: item,
            unequipped: oldItem ? this.findItem(oldItem) : null,
        };
    }
    async unequipItem(characterId, slot) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.NotFoundException('角色不存在');
        }
        const itemId = character.equipment[slot];
        if (!itemId) {
            throw new Error('该槽位没有装备');
        }
        const existingInInventory = character.inventory.find((i) => i.itemId === itemId);
        if (existingInInventory) {
            existingInInventory.quantity += 1;
        }
        else {
            character.inventory.push({ itemId, quantity: 1 });
        }
        delete character.equipment[slot];
        this.recalculateStats(character);
        await character.save();
        return {
            success: true,
            character,
            unequipped: this.findItem(itemId),
        };
    }
    getEquipmentInfo(characterId) {
    }
    findItem(itemId) {
        const weapon = this.weaponsData.weapons?.find((w) => w.itemId === itemId);
        if (weapon)
            return weapon;
        const equipment = this.itemsData.equipment?.find((e) => e.itemId === itemId);
        if (equipment)
            return equipment;
        return null;
    }
    recalculateStats(character) {
    }
};
exports.EquipmentService = EquipmentService;
exports.EquipmentService = EquipmentService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(character_schema_1.Character.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], EquipmentService);
//# sourceMappingURL=equipment.service.js.map