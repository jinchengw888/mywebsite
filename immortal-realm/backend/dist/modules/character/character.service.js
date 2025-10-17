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
exports.CharacterService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const character_schema_1 = require("../../schemas/character.schema");
const user_schema_1 = require("../../schemas/user.schema");
const inventory_schema_1 = require("../../schemas/inventory.schema");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
let CharacterService = class CharacterService {
    constructor(characterModel, userModel, inventoryModel) {
        this.characterModel = characterModel;
        this.userModel = userModel;
        this.inventoryModel = inventoryModel;
        const sectDataPath = path.join(__dirname, '../../../data/sects.json');
        this.sectData = JSON.parse(fs.readFileSync(sectDataPath, 'utf-8'));
    }
    async createCharacter(userId, name, sectId) {
        const existingCharacter = await this.characterModel.findOne({ name });
        if (existingCharacter) {
            throw new common_1.BadRequestException('角色名已被使用');
        }
        const user = await this.userModel.findById(userId);
        if (!user) {
            throw new common_1.NotFoundException('用户不存在');
        }
        if (user.characters && user.characters.length > 0) {
            throw new common_1.BadRequestException('每个账号只能创建一个角色');
        }
        const sect = this.sectData.sects.find((s) => s.id === sectId);
        if (!sect) {
            throw new common_1.BadRequestException('门派不存在');
        }
        const character = await this.characterModel.create({
            userId,
            name,
            sect: sectId,
            level: 1,
            exp: 0,
            hp: sect.baseStats.hp,
            maxHp: sect.baseStats.hp,
            mp: sect.baseStats.mp,
            maxMp: sect.baseStats.mp,
            atk: sect.baseStats.atk,
            def: sect.baseStats.def,
            matk: sect.baseStats.matk,
            mdef: sect.baseStats.mdef,
            spd: sect.baseStats.spd,
            crit: sect.baseStats.crit,
            hitRate: 0,
            resistCtrl: 0,
            luck: 5,
            coins: 1000,
            gems: 100,
            stamina: 120,
            maxStamina: 120,
            lastStaminaRecover: new Date(),
            lastDailyReset: new Date(),
            learnedSkills: [sect.skills[0].id],
            skillPoints: 0,
            equipment: {},
            inventory: [],
            pets: [],
            dailyProgress: {
                ghostHunt: 0,
                patrol: 0,
                dungeons: {},
            },
            friends: [],
            totalBattles: 0,
            wins: 0,
            losses: 0,
        });
        await this.inventoryModel.create({
            ownerId: character._id.toString(),
            items: [
                { itemId: 'hp_potion_small', quantity: 5 },
                { itemId: 'mp_potion_small', quantity: 5 },
            ],
            equips: [],
            capacity: 100,
            equipCapacity: 50,
        });
        await this.userModel.updateOne({ _id: userId }, { $push: { characters: character._id.toString() } });
        return {
            success: true,
            message: '角色创建成功',
            character: {
                id: character._id.toString(),
                name: character.name,
                sect: character.sect,
                level: character.level,
            },
        };
    }
    async getCharacter(userId) {
        const user = await this.userModel.findById(userId);
        if (!user || !user.characters || user.characters.length === 0) {
            return {
                success: true,
                character: null,
            };
        }
        const characterId = user.characters[0];
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            return {
                success: true,
                character: null,
            };
        }
        return {
            success: true,
            character: {
                id: character._id.toString(),
                name: character.name,
                sect: character.sect,
                level: character.level,
                exp: character.exp,
                hp: character.hp,
                maxHp: character.maxHp,
                mp: character.mp,
                maxMp: character.maxMp,
                atk: character.atk,
                def: character.def,
                matk: character.matk,
                mdef: character.mdef,
                spd: character.spd,
                crit: character.crit,
                hitRate: character.hitRate,
                resistCtrl: character.resistCtrl,
                luck: character.luck,
                coins: character.coins,
                gems: character.gems,
                stamina: character.stamina,
                maxStamina: character.maxStamina,
                learnedSkills: character.learnedSkills,
                skillPoints: character.skillPoints,
                equipment: character.equipment,
                pets: character.pets,
                activePet: character.activePet,
                dailyProgress: character.dailyProgress,
                totalBattles: character.totalBattles,
                wins: character.wins,
                losses: character.losses,
            },
        };
    }
    async addExp(characterId, exp) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.NotFoundException('角色不存在');
        }
        const newExp = character.exp + exp;
        const expNeeded = this.getExpNeeded(character.level);
        let levelsGained = 0;
        let currentExp = newExp;
        let currentLevel = character.level;
        while (currentExp >= this.getExpNeeded(currentLevel)) {
            currentExp -= this.getExpNeeded(currentLevel);
            currentLevel++;
            levelsGained++;
        }
        if (levelsGained > 0) {
            const sect = this.sectData.sects.find((s) => s.id === character.sect);
            const newStats = this.calculateStats(sect, currentLevel);
            await this.characterModel.updateOne({ _id: characterId }, {
                $set: {
                    level: currentLevel,
                    exp: currentExp,
                    maxHp: newStats.maxHp,
                    maxMp: newStats.maxMp,
                    atk: newStats.atk,
                    def: newStats.def,
                    matk: newStats.matk,
                    mdef: newStats.mdef,
                    spd: newStats.spd,
                    crit: newStats.crit,
                    skillPoints: character.skillPoints + levelsGained,
                },
            });
            return {
                success: true,
                levelsGained,
                newLevel: currentLevel,
                newStats,
            };
        }
        else {
            await this.characterModel.updateOne({ _id: characterId }, { $set: { exp: currentExp } });
            return {
                success: true,
                levelsGained: 0,
            };
        }
    }
    getExpNeeded(level) {
        return Math.floor(100 * Math.pow(level, 1.5));
    }
    calculateStats(sect, level) {
        const levelDiff = level - 1;
        return {
            maxHp: Math.floor(sect.baseStats.hp + sect.growthStats.hp * levelDiff),
            maxMp: Math.floor(sect.baseStats.mp + sect.growthStats.mp * levelDiff),
            atk: Math.floor(sect.baseStats.atk + sect.growthStats.atk * levelDiff),
            def: Math.floor(sect.baseStats.def + sect.growthStats.def * levelDiff),
            matk: Math.floor(sect.baseStats.matk + sect.growthStats.matk * levelDiff),
            mdef: Math.floor(sect.baseStats.mdef + sect.growthStats.mdef * levelDiff),
            spd: Math.floor(sect.baseStats.spd + sect.growthStats.spd * levelDiff),
            crit: parseFloat((sect.baseStats.crit + sect.growthStats.crit * levelDiff).toFixed(1)),
        };
    }
    async updateBattleStats(characterId, won) {
        const update = won
            ? { $inc: { totalBattles: 1, wins: 1 } }
            : { $inc: { totalBattles: 1, losses: 1 } };
        await this.characterModel.updateOne({ _id: characterId }, update);
    }
    async recoverHpMp(characterId, hp, mp) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.NotFoundException('角色不存在');
        }
        const updates = {};
        if (hp !== undefined) {
            updates.hp = Math.min(character.hp + hp, character.maxHp);
        }
        if (mp !== undefined) {
            updates.mp = Math.min(character.mp + mp, character.maxMp);
        }
        await this.characterModel.updateOne({ _id: characterId }, { $set: updates });
        return {
            success: true,
            hp: updates.hp,
            mp: updates.mp,
        };
    }
};
exports.CharacterService = CharacterService;
exports.CharacterService = CharacterService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(character_schema_1.Character.name)),
    __param(1, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(2, (0, mongoose_1.InjectModel)(inventory_schema_1.Inventory.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], CharacterService);
//# sourceMappingURL=character.service.js.map