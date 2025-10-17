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
exports.StaminaService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const character_schema_1 = require("../../schemas/character.schema");
let StaminaService = class StaminaService {
    constructor(characterModel) {
        this.characterModel = characterModel;
        this.STAMINA_RECOVER_RATE = 1;
        this.MAX_STAMINA = 120;
        this.DAILY_RESET_HOUR = 5;
    }
    async getStamina(characterId) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.BadRequestException('角色不存在');
        }
        const recovered = this.calculateRecoveredStamina(character);
        const currentStamina = Math.min(character.stamina + recovered, this.MAX_STAMINA);
        const needsReset = this.needsDailyReset(character.lastDailyReset);
        return {
            current: needsReset ? this.MAX_STAMINA : currentStamina,
            max: this.MAX_STAMINA,
            recoverRate: this.STAMINA_RECOVER_RATE,
            nextResetTime: this.getNextResetTime(),
        };
    }
    async consumeStamina(characterId, amount) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.BadRequestException('角色不存在');
        }
        if (this.needsDailyReset(character.lastDailyReset)) {
            await this.resetDaily(characterId);
            character.stamina = this.MAX_STAMINA;
            character.lastDailyReset = new Date();
        }
        const recovered = this.calculateRecoveredStamina(character);
        const currentStamina = Math.min(character.stamina + recovered, this.MAX_STAMINA);
        if (currentStamina < amount) {
            throw new common_1.BadRequestException(`体力不足，当前体力：${currentStamina}，需要：${amount}`);
        }
        await this.characterModel.updateOne({ _id: characterId }, {
            $set: {
                stamina: currentStamina - amount,
                lastStaminaRecover: new Date(),
            },
        });
        return true;
    }
    async recoverStamina(characterId, amount) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.BadRequestException('角色不存在');
        }
        const newStamina = Math.min(character.stamina + amount, this.MAX_STAMINA);
        await this.characterModel.updateOne({ _id: characterId }, { $set: { stamina: newStamina } });
        return {
            success: true,
            stamina: newStamina,
            recovered: amount,
        };
    }
    calculateRecoveredStamina(character) {
        if (!character.lastStaminaRecover) {
            return 0;
        }
        const now = Date.now();
        const lastRecover = character.lastStaminaRecover.getTime();
        const minutesPassed = Math.floor((now - lastRecover) / (60 * 1000));
        return minutesPassed * this.STAMINA_RECOVER_RATE;
    }
    needsDailyReset(lastReset) {
        if (!lastReset)
            return true;
        const now = new Date();
        const lastResetDate = new Date(lastReset);
        const todayReset = new Date(now);
        todayReset.setHours(this.DAILY_RESET_HOUR, 0, 0, 0);
        if (now < todayReset) {
            todayReset.setDate(todayReset.getDate() - 1);
        }
        return lastResetDate < todayReset;
    }
    getNextResetTime() {
        const now = new Date();
        const nextReset = new Date(now);
        nextReset.setHours(this.DAILY_RESET_HOUR, 0, 0, 0);
        if (now >= nextReset) {
            nextReset.setDate(nextReset.getDate() + 1);
        }
        return nextReset;
    }
    async resetDaily(characterId) {
        await this.characterModel.updateOne({ _id: characterId }, {
            $set: {
                stamina: this.MAX_STAMINA,
                lastDailyReset: new Date(),
                'dailyProgress.ghostHunt': 0,
                'dailyProgress.patrol': 0,
                'dailyProgress.dungeons': {},
            },
        });
    }
};
exports.StaminaService = StaminaService;
exports.StaminaService = StaminaService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(character_schema_1.Character.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], StaminaService);
//# sourceMappingURL=stamina.service.js.map