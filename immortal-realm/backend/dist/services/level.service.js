"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LevelService = void 0;
const common_1 = require("@nestjs/common");
let LevelService = class LevelService {
    getExpForLevel(level) {
        const baseExp = 100;
        return Math.floor(baseExp * Math.pow(level, 1.5));
    }
    getLevelFromExp(totalExp) {
        let level = 1;
        let expUsed = 0;
        while (true) {
            const expNeeded = this.getExpForLevel(level);
            if (expUsed + expNeeded > totalExp) {
                break;
            }
            expUsed += expNeeded;
            level++;
        }
        const currentExp = totalExp - expUsed;
        const nextLevelExp = this.getExpForLevel(level);
        return { level, currentExp, nextLevelExp };
    }
    addExp(currentLevel, currentExp, expGain) {
        const totalExp = this.getTotalExp(currentLevel, currentExp) + expGain;
        const result = this.getLevelFromExp(totalExp);
        return {
            newLevel: result.level,
            newExp: result.currentExp,
            leveledUp: result.level > currentLevel,
            levelsGained: result.level - currentLevel,
        };
    }
    getTotalExp(level, currentExp) {
        let total = currentExp;
        for (let i = 1; i < level; i++) {
            total += this.getExpForLevel(i);
        }
        return total;
    }
    getStatGrowth(sect, level) {
        const baseGrowth = {
            tianxuan: { hp: 8, mp: 12, atk: 2, def: 1.5, matk: 3.5, mdef: 2, spd: 2 },
            jianxin: { hp: 12, mp: 5, atk: 4, def: 2, matk: 1.5, mdef: 1.5, spd: 2 },
            lingyin: { hp: 10, mp: 10, atk: 1.5, def: 2.5, matk: 2.5, mdef: 3, spd: 2.5 },
            youming: { hp: 9, mp: 9, atk: 2, def: 2.5, matk: 3, mdef: 2.5, spd: 2.3 },
            wudang: { hp: 11, mp: 8, atk: 3, def: 2.5, matk: 2.5, mdef: 2.5, spd: 2.2 },
            shaolin: { hp: 15, mp: 6, atk: 3.5, def: 4, matk: 1, mdef: 3.5, spd: 1.5 },
            emei: { hp: 10, mp: 11, atk: 1.5, def: 2, matk: 3, mdef: 3.5, spd: 2.4 },
            tangmen: { hp: 9, mp: 7, atk: 4, def: 1.8, matk: 2, mdef: 1.8, spd: 3 },
            beggars: { hp: 13, mp: 6, atk: 4, def: 2.5, matk: 1.5, mdef: 2, spd: 2.1 },
        };
        const growth = baseGrowth[sect] || baseGrowth.tianxuan;
        const bonus = Math.floor(level / 10) * 0.1 + 1;
        return {
            hp: Math.floor(growth.hp * bonus),
            mp: Math.floor(growth.mp * bonus),
            atk: Math.floor(growth.atk * bonus),
            def: Math.floor(growth.def * bonus),
            matk: Math.floor(growth.matk * bonus),
            mdef: Math.floor(growth.mdef * bonus),
            spd: Math.floor(growth.spd * bonus),
        };
    }
};
exports.LevelService = LevelService;
exports.LevelService = LevelService = __decorate([
    (0, common_1.Injectable)()
], LevelService);
//# sourceMappingURL=level.service.js.map