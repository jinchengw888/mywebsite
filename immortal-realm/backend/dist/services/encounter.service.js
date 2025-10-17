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
Object.defineProperty(exports, "__esModule", { value: true });
exports.EncounterService = void 0;
const common_1 = require("@nestjs/common");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
let EncounterService = class EncounterService {
    constructor() {
        const monstersPath = path.join(__dirname, '../../data/monsters.json');
        const data = JSON.parse(fs.readFileSync(monstersPath, 'utf-8'));
        this.monsters = data.monsters;
    }
    generateEncounter(playerLevel, partySize = 1, race) {
        const minLevel = Math.max(1, playerLevel - 3);
        const maxLevel = playerLevel + 3;
        let availableMonsters = this.monsters.filter((m) => m.level >= minLevel && m.level <= maxLevel);
        if (race) {
            availableMonsters = availableMonsters.filter((m) => m.race === race);
        }
        if (availableMonsters.length === 0) {
            availableMonsters = this.monsters;
        }
        const encounterMonsters = [];
        for (let i = 0; i < partySize; i++) {
            const monster = this.selectMonster(availableMonsters, playerLevel);
            encounterMonsters.push(this.createMonsterInstance(monster, i));
        }
        return encounterMonsters;
    }
    selectMonster(monsters, playerLevel) {
        const sorted = [...monsters].sort((a, b) => {
            const diffA = Math.abs(a.level - playerLevel);
            const diffB = Math.abs(b.level - playerLevel);
            return diffA - diffB;
        });
        if (Math.random() < 0.7 && sorted.length >= 3) {
            return sorted[Math.floor(Math.random() * 3)];
        }
        else {
            return sorted[Math.floor(Math.random() * sorted.length)];
        }
    }
    createMonsterInstance(template, index) {
        return {
            id: `${template.monsterId}_${Date.now()}_${index}`,
            ...template,
            currentHp: template.hp,
            currentMp: template.mp,
            buffs: [],
            debuffs: [],
        };
    }
    getMonstersByTier(tier) {
        const levelRanges = {
            1: [1, 10],
            2: [11, 20],
            3: [21, 30],
            4: [31, 40],
            5: [41, 50],
        };
        const [minLevel, maxLevel] = levelRanges[tier] || [1, 10];
        return this.monsters.filter((m) => m.level >= minLevel && m.level <= maxLevel);
    }
    getMonstersByRace(race, level) {
        let filtered = this.monsters.filter((m) => m.race === race);
        if (level) {
            const minLevel = Math.max(1, level - 5);
            const maxLevel = level + 5;
            filtered = filtered.filter((m) => m.level >= minLevel && m.level <= maxLevel);
        }
        return filtered;
    }
};
exports.EncounterService = EncounterService;
exports.EncounterService = EncounterService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], EncounterService);
//# sourceMappingURL=encounter.service.js.map