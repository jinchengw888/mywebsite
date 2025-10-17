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
exports.DailyService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const daily_task_schema_1 = require("../../schemas/daily-task.schema");
const character_schema_1 = require("../../schemas/character.schema");
let DailyService = class DailyService {
    constructor(dailyTaskModel, characterModel) {
        this.dailyTaskModel = dailyTaskModel;
        this.characterModel = characterModel;
    }
    async getTodayProgress(characterId) {
        const today = this.getTodayDate();
        let progress = await this.dailyTaskModel.findOne({
            characterId,
            date: today,
        });
        if (!progress) {
            progress = await this.dailyTaskModel.create({
                characterId,
                date: today,
                wildKills: 0,
                wildKillsRewarded: false,
                rewards: {},
            });
        }
        return progress;
    }
    async addWildKill(characterId) {
        const progress = await this.getTodayProgress(characterId);
        if (progress.wildKills < 50) {
            progress.wildKills += 1;
            await progress.save();
        }
        return {
            progress,
            completed: progress.wildKills >= 50,
        };
    }
    async claimReward(characterId) {
        const progress = await this.getTodayProgress(characterId);
        if (progress.wildKillsRewarded) {
            return {
                success: false,
                reason: '今日奖励已领取',
            };
        }
        if (progress.wildKills < 50) {
            return {
                success: false,
                reason: `还需击杀 ${50 - progress.wildKills} 只怪物`,
            };
        }
        const reward = {
            exp: 1000,
            coins: 500,
            items: [
                { itemId: 'health_potion_medium', quantity: 5 },
                { itemId: 'mana_potion_medium', quantity: 5 },
                { itemId: 'exp_pill', quantity: 2 },
            ],
        };
        const character = await this.characterModel.findById(characterId);
        if (character) {
            character.exp += reward.exp;
            character.coins += reward.coins;
            reward.items.forEach((item) => {
                const existing = character.inventory.find((i) => i.itemId === item.itemId);
                if (existing) {
                    existing.quantity += item.quantity;
                }
                else {
                    character.inventory.push({
                        itemId: item.itemId,
                        quantity: item.quantity,
                    });
                }
            });
            await character.save();
        }
        progress.wildKillsRewarded = true;
        progress.rewards = reward;
        await progress.save();
        return {
            success: true,
            reward,
        };
    }
    getTodayDate() {
        const now = new Date();
        return now.toISOString().split('T')[0];
    }
};
exports.DailyService = DailyService;
exports.DailyService = DailyService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(daily_task_schema_1.DailyTask.name)),
    __param(1, (0, mongoose_1.InjectModel)(character_schema_1.Character.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], DailyService);
//# sourceMappingURL=daily.service.js.map