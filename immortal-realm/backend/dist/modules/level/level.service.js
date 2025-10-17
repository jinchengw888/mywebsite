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
exports.LevelService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const character_schema_1 = require("../../schemas/character.schema");
let LevelService = class LevelService {
    constructor(characterModel) {
        this.characterModel = characterModel;
    }
    getLevelConfig(level) {
        const baseExp = 100;
        const expRequired = Math.floor(baseExp * Math.pow(level, 1.5));
        const baseGrowth = {
            hp: 20,
            mp: 10,
            atk: 3,
            def: 2,
            matk: 3,
            mdef: 2,
            spd: 1,
        };
        const growthMultiplier = 1 + Math.floor(level / 10) * 0.1;
        return {
            level,
            expRequired,
            hpGrowth: Math.floor(baseGrowth.hp * growthMultiplier),
            mpGrowth: Math.floor(baseGrowth.mp * growthMultiplier),
            atkGrowth: Math.floor(baseGrowth.atk * growthMultiplier),
            defGrowth: Math.floor(baseGrowth.def * growthMultiplier),
            matkGrowth: Math.floor(baseGrowth.matk * growthMultiplier),
            mdefGrowth: Math.floor(baseGrowth.mdef * growthMultiplier),
            spdGrowth: Math.floor(baseGrowth.spd * growthMultiplier),
            skillPointReward: level % 5 === 0 ? 2 : 1,
        };
    }
    getTotalExpForLevel(level) {
        let totalExp = 0;
        for (let i = 1; i < level; i++) {
            totalExp += this.getLevelConfig(i).expRequired;
        }
        return totalExp;
    }
    calculateLevelFromExp(exp) {
        let level = 1;
        let totalExp = 0;
        while (level < 150) {
            const config = this.getLevelConfig(level);
            if (totalExp + config.expRequired > exp) {
                break;
            }
            totalExp += config.expRequired;
            level++;
        }
        const currentLevelExp = exp - totalExp;
        const nextLevelExp = this.getLevelConfig(level).expRequired;
        return { level, currentLevelExp, nextLevelExp };
    }
    async addExp(characterId, expGain) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.BadRequestException('角色不存在');
        }
        const oldLevel = character.level;
        const newExp = character.exp + expGain;
        const { level: newLevel } = this.calculateLevelFromExp(newExp);
        const levelsGained = newLevel - oldLevel;
        character.exp = newExp;
        character.level = newLevel;
        const rewards = {
            exp: expGain,
            coins: 0,
            gems: 0,
            skillPoints: 0,
            items: [],
        };
        if (levelsGained > 0) {
            for (let i = oldLevel; i < newLevel; i++) {
                const config = this.getLevelConfig(i);
                character.maxHp += config.hpGrowth;
                character.maxMp += config.mpGrowth;
                character.atk += config.atkGrowth;
                character.def += config.defGrowth;
                character.matk += config.matkGrowth;
                character.mdef += config.mdefGrowth;
                character.spd += config.spdGrowth;
                character.skillPoints += config.skillPointReward;
                rewards.skillPoints += config.skillPointReward;
                const coinReward = 100 * (i + 1);
                const gemReward = i % 10 === 0 ? 50 : 0;
                character.coins += coinReward;
                character.gems += gemReward;
                rewards.coins += coinReward;
                rewards.gems += gemReward;
            }
            character.hp = character.maxHp;
            character.mp = character.maxMp;
        }
        await character.save();
        return {
            character,
            leveledUp: levelsGained > 0,
            levelsGained,
            rewards,
        };
    }
    async getLevelInfo(characterId) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.BadRequestException('角色不存在');
        }
        const { currentLevelExp, nextLevelExp } = this.calculateLevelFromExp(character.exp);
        const expProgress = (currentLevelExp / nextLevelExp) * 100;
        const nextLevelConfig = this.getLevelConfig(character.level);
        return {
            level: character.level,
            exp: character.exp,
            currentLevelExp,
            nextLevelExp,
            expProgress,
            skillPoints: character.skillPoints,
            nextLevelRewards: {
                hpGrowth: nextLevelConfig.hpGrowth,
                mpGrowth: nextLevelConfig.mpGrowth,
                atkGrowth: nextLevelConfig.atkGrowth,
                defGrowth: nextLevelConfig.defGrowth,
                matkGrowth: nextLevelConfig.matkGrowth,
                mdefGrowth: nextLevelConfig.mdefGrowth,
                spdGrowth: nextLevelConfig.spdGrowth,
                skillPoints: nextLevelConfig.skillPointReward,
                coins: 100 * (character.level + 1),
                gems: (character.level + 1) % 10 === 0 ? 50 : 0,
            },
        };
    }
    async getLevelLeaderboard(limit = 100) {
        const characters = await this.characterModel
            .find()
            .sort({ level: -1, exp: -1 })
            .limit(limit)
            .select('name level exp sect race')
            .lean();
        return characters.map((char, index) => ({
            rank: index + 1,
            name: char.name,
            level: char.level,
            exp: char.exp,
            sect: char.sect,
            race: char.race,
        }));
    }
    calculateExpReward(activityType, params) {
        const baseExpTable = {
            wildBattle: 50,
            bossBattle: 200,
            dungeonBattle: 100,
            arenaBattle: 80,
            mainQuest: 500,
            sideQuest: 200,
            dailyQuest: 100,
            exorcism: 150,
            patrol: 80,
            gathering: 30,
        };
        let baseExp = baseExpTable[activityType] || 50;
        if (params.levelDiff) {
            const levelMultiplier = 1 + (params.levelDiff * 0.1);
            baseExp = Math.floor(baseExp * Math.max(0.5, Math.min(2, levelMultiplier)));
        }
        if (params.winStreak) {
            const streakBonus = Math.min(params.winStreak * 0.05, 0.5);
            baseExp = Math.floor(baseExp * (1 + streakBonus));
        }
        if (params.firstClear) {
            baseExp = Math.floor(baseExp * 2);
        }
        if (params.vipLevel) {
            const vipBonus = params.vipLevel * 0.1;
            baseExp = Math.floor(baseExp * (1 + vipBonus));
        }
        return baseExp;
    }
    async batchAddExp(updates) {
        const results = [];
        for (const update of updates) {
            try {
                const result = await this.addExp(update.characterId, update.exp);
                results.push({
                    characterId: update.characterId,
                    success: true,
                    ...result,
                    reason: update.reason,
                });
            }
            catch (error) {
                results.push({
                    characterId: update.characterId,
                    success: false,
                    error: error.message,
                    reason: update.reason,
                });
            }
        }
        return results;
    }
};
exports.LevelService = LevelService;
exports.LevelService = LevelService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(character_schema_1.Character.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], LevelService);
//# sourceMappingURL=level.service.js.map