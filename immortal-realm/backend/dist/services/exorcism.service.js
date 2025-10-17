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
exports.ExorcismService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const exorcism_schema_1 = require("../schemas/exorcism.schema");
const encounter_service_1 = require("./encounter.service");
let ExorcismService = class ExorcismService {
    constructor(exorcismModel, encounterService) {
        this.exorcismModel = exorcismModel;
        this.encounterService = encounterService;
    }
    async getTodayProgress(characterId) {
        const today = this.getTodayDate();
        let progress = await this.exorcismModel.findOne({
            characterId,
            date: today,
        });
        if (!progress) {
            progress = await this.exorcismModel.create({
                characterId,
                date: today,
                completedRounds: 0,
                currentRoundBattles: 0,
                rewards: [],
                isCompleted: false,
            });
        }
        return progress;
    }
    async startExorcismBattle(characterId, characterLevel) {
        const progress = await this.getTodayProgress(characterId);
        if (progress.isCompleted) {
            return {
                canStart: false,
                reason: '今日降魔任务已全部完成',
            };
        }
        if (progress.currentRoundBattles >= 10) {
            return {
                canStart: false,
                reason: '当前轮次已完成，请领取奖励后开始下一轮',
            };
        }
        const monsters = this.encounterService.generateEncounter(characterLevel, 3);
        return {
            canStart: true,
            monsters,
            round: progress.completedRounds + 1,
            battle: progress.currentRoundBattles + 1,
        };
    }
    async completeBattle(characterId, victory) {
        if (!victory) {
            return {
                progress: await this.getTodayProgress(characterId),
                roundCompleted: false,
                allCompleted: false,
            };
        }
        const progress = await this.getTodayProgress(characterId);
        progress.currentRoundBattles += 1;
        let roundCompleted = false;
        let allCompleted = false;
        if (progress.currentRoundBattles >= 10) {
            roundCompleted = true;
            progress.completedRounds += 1;
            progress.currentRoundBattles = 0;
            if (progress.completedRounds >= 3) {
                allCompleted = true;
                progress.isCompleted = true;
            }
        }
        await progress.save();
        return {
            progress,
            roundCompleted,
            allCompleted,
        };
    }
    async claimRoundReward(characterId, round) {
        const progress = await this.getTodayProgress(characterId);
        const alreadyClaimed = progress.rewards.some((r) => r.round === round);
        if (alreadyClaimed) {
            return {
                success: false,
                reason: '该轮次奖励已领取',
            };
        }
        if (progress.completedRounds < round) {
            return {
                success: false,
                reason: '该轮次尚未完成',
            };
        }
        const baseExp = 500;
        const baseCoins = 200;
        const reward = {
            round,
            exp: baseExp * Math.pow(2, round - 1),
            coins: baseCoins * Math.pow(2, round - 1),
            items: this.generateRoundItems(round),
        };
        progress.rewards.push(reward);
        await progress.save();
        return {
            success: true,
            reward,
        };
    }
    generateRoundItems(round) {
        const items = [];
        if (round === 1) {
            items.push({ itemId: 'health_potion_medium', quantity: 3 });
            items.push({ itemId: 'mana_potion_medium', quantity: 3 });
        }
        if (round === 2) {
            items.push({ itemId: 'health_potion_medium', quantity: 5 });
            items.push({ itemId: 'mana_potion_medium', quantity: 5 });
            items.push({ itemId: 'refine_stone', quantity: 2 });
        }
        if (round === 3) {
            items.push({ itemId: 'exp_pill', quantity: 5 });
            items.push({ itemId: 'refine_stone', quantity: 5 });
            items.push({ itemId: 'gem_ruby', quantity: 1 });
        }
        return items;
    }
    getTodayDate() {
        const now = new Date();
        return now.toISOString().split('T')[0];
    }
};
exports.ExorcismService = ExorcismService;
exports.ExorcismService = ExorcismService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(exorcism_schema_1.Exorcism.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        encounter_service_1.EncounterService])
], ExorcismService);
//# sourceMappingURL=exorcism.service.js.map