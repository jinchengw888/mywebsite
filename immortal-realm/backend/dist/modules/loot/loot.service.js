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
exports.LootService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const instance_schema_1 = require("../../schemas/instance.schema");
const pity_counter_schema_1 = require("../../schemas/pity-counter.schema");
let LootService = class LootService {
    constructor(instanceModel, pityCounterModel) {
        this.instanceModel = instanceModel;
        this.pityCounterModel = pityCounterModel;
        this.PITY_BASELINE = 10;
    }
    async generateLoot(instanceId, characterId) {
        const instance = await this.instanceModel.findOne({ instanceId });
        if (!instance) {
            return { drops: [], pity: { before: 0, after: 0, triggered: false } };
        }
        const drops = [];
        let pityCounter = await this.pityCounterModel.findOne({ characterId, instanceId });
        if (!pityCounter) {
            pityCounter = await this.pityCounterModel.create({
                characterId,
                instanceId,
                pulls: 0,
                threshold: this.PITY_BASELINE,
            });
        }
        const before = pityCounter.pulls;
        pityCounter.pulls++;
        pityCounter.lastPullAt = new Date();
        const hitPity = pityCounter.pulls >= pityCounter.threshold;
        if (hitPity && instance.pity?.enabled) {
            drops.push({
                itemId: 'eq_blue_sword',
                quantity: 1,
                rarity: 'rare',
            });
            pityCounter.pulls = 0;
            pityCounter.lastPityAt = new Date();
        }
        else {
            const lootTable = this.getLootTable(instance.difficulty);
            const rolled = this.rollLoot(lootTable);
            drops.push(...rolled);
        }
        await pityCounter.save();
        return {
            drops,
            pity: {
                before,
                after: pityCounter.pulls,
                triggered: hitPity,
            },
        };
    }
    getLootTable(difficulty) {
        const baseLoot = [
            { itemId: 'hp_potion_small', rarity: 'common', weight: 40, quantity: [1, 3] },
            { itemId: 'mp_potion_small', rarity: 'common', weight: 40, quantity: [1, 3] },
            { itemId: 'enhance_stone', rarity: 'common', weight: 30, quantity: [1, 2] },
            { itemId: 'gem_red_1', rarity: 'common', weight: 15, quantity: 1 },
            { itemId: 'gem_blue_1', rarity: 'common', weight: 15, quantity: 1 },
            { itemId: 'eq_blue_sword', rarity: 'rare', weight: 5, quantity: 1 },
        ];
        return baseLoot;
    }
    rollLoot(lootTable) {
        const drops = [];
        const numDrops = 2 + Math.floor(Math.random() * 3);
        for (let i = 0; i < numDrops; i++) {
            const item = this.weightedRandom(lootTable);
            if (item) {
                const quantity = Array.isArray(item.quantity)
                    ? item.quantity[0] + Math.floor(Math.random() * (item.quantity[1] - item.quantity[0] + 1))
                    : item.quantity;
                drops.push({
                    itemId: item.itemId,
                    quantity,
                    rarity: item.rarity,
                });
            }
        }
        return drops;
    }
    weightedRandom(items) {
        const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
        let random = Math.random() * totalWeight;
        for (const item of items) {
            random -= item.weight;
            if (random <= 0) {
                return item;
            }
        }
        return items[items.length - 1];
    }
    async getPityCounter(characterId, instanceId) {
        const counter = await this.pityCounterModel.findOne({ characterId, instanceId });
        return counter?.pulls || 0;
    }
    async resetPityCounter(characterId, instanceId) {
        await this.pityCounterModel.updateOne({ characterId, instanceId }, { $set: { pulls: 0, lastPityAt: new Date() } });
    }
};
exports.LootService = LootService;
exports.LootService = LootService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(instance_schema_1.Instance.name)),
    __param(1, (0, mongoose_1.InjectModel)(pity_counter_schema_1.PityCounter.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], LootService);
//# sourceMappingURL=loot.service.js.map