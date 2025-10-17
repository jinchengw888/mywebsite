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
exports.BattleService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const battle_engine_1 = require("../../battle/battle.engine");
const character_schema_1 = require("../../schemas/character.schema");
const pet_schema_1 = require("../../schemas/pet.schema");
const battle_log_schema_1 = require("../../schemas/battle-log.schema");
const instance_schema_1 = require("../../schemas/instance.schema");
const stamina_service_1 = require("../stamina/stamina.service");
const loot_service_1 = require("../loot/loot.service");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
let BattleService = class BattleService {
    constructor(characterModel, petModel, battleLogModel, instanceModel, staminaService, lootService) {
        this.characterModel = characterModel;
        this.petModel = petModel;
        this.battleLogModel = battleLogModel;
        this.instanceModel = instanceModel;
        this.staminaService = staminaService;
        this.lootService = lootService;
        this.activeBattles = new Map();
        const sectDataPath = path.join(__dirname, '../../../data/sects.json');
        this.sectData = JSON.parse(fs.readFileSync(sectDataPath, 'utf-8'));
    }
    async simulate(dto, userId) {
        const allyTeam = dto.allyTeam.map(unit => ({
            ...unit,
            type: unit.type,
            side: unit.side,
            isDead: false,
            buffs: [],
            debuffs: [],
            controlResistance: 0,
            skills: unit.skills || [],
        }));
        const enemyTeam = dto.enemyTeam.map(unit => ({
            ...unit,
            type: unit.type,
            side: unit.side,
            isDead: false,
            buffs: [],
            debuffs: [],
            controlResistance: 0,
            skills: unit.skills || [],
        }));
        const engine = new battle_engine_1.BattleEngine(allyTeam, enemyTeam);
        const maxRounds = 20;
        let result;
        for (let i = 0; i < maxRounds; i++) {
            const actions = dto.actions || [];
            result = engine.executeRound(actions);
            if (result.isFinished) {
                break;
            }
        }
        const state = engine.getState();
        const battleId = `battle_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        await this.saveBattleLog(battleId, state, 'daily', [userId]);
        return {
            success: true,
            battleId,
            result: {
                winner: state.winner,
                isFinished: state.isFinished,
                totalRounds: state.round - 1,
                duration: 0,
            },
            finalState: {
                allyTeam: state.allyTeam,
                enemyTeam: state.enemyTeam,
            },
            battleLog: state.logs,
            statistics: this.calculateStatistics(state),
        };
    }
    async startInstance(instanceId, userId) {
        const character = await this.getCharacterByUserId(userId);
        if (!character) {
            throw new common_1.NotFoundException('角色不存在，请先创建角色');
        }
        const instance = await this.instanceModel.findOne({ instanceId });
        if (!instance) {
            throw new common_1.NotFoundException('副本不存在');
        }
        if (character.level < instance.levelReq) {
            throw new common_1.BadRequestException(`等级不足，需要${instance.levelReq}级`);
        }
        if (instance.dailyLimit > 0) {
            const todayCount = character.dailyProgress?.dungeons?.[instanceId] || 0;
            if (todayCount >= instance.dailyLimit) {
                throw new common_1.BadRequestException(`今日次数已用完（${todayCount}/${instance.dailyLimit}）`);
            }
        }
        await this.staminaService.consumeStamina(character._id.toString(), instance.staminaCost);
        const allyTeam = await this.buildPlayerTeam(character);
        const enemyTeam = this.buildEnemyTeam(instance);
        const engine = new battle_engine_1.BattleEngine(allyTeam, enemyTeam);
        const battleId = `battle_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        this.activeBattles.set(battleId, {
            battleId,
            engine,
            characterId: character._id.toString(),
            instanceId,
            startTime: Date.now(),
        });
        return {
            success: true,
            battleId,
            instance: {
                id: instance.instanceId,
                name: instance.name,
                difficulty: instance.difficulty,
            },
            allyTeam: allyTeam.map(u => ({
                id: u.id,
                name: u.name,
                hp: u.hp,
                maxHp: u.maxHp,
                mp: u.mp,
                maxMp: u.maxMp,
            })),
            enemyTeam: enemyTeam.map(u => ({
                id: u.id,
                name: u.name,
                hp: u.hp,
                maxHp: u.maxHp,
            })),
        };
    }
    async submitAction(battleId, dto, userId) {
        const battle = this.activeBattles.get(battleId);
        if (!battle) {
            throw new common_1.NotFoundException('战斗不存在或已结束');
        }
        const character = await this.getCharacterByUserId(userId);
        if (character._id.toString() !== battle.characterId) {
            throw new common_1.BadRequestException('无权操作此战斗');
        }
        const actions = [
            {
                actorId: dto.actorId,
                type: dto.type,
                skillId: dto.skillId,
                targetId: dto.targetId,
                itemId: dto.itemId,
            },
        ];
        const result = battle.engine.executeRound(actions);
        if (result.isFinished) {
            this.activeBattles.delete(battleId);
        }
        return {
            success: true,
            round: battle.engine.getState().round - 1,
            logs: result.logs,
            allyTeam: result.allyTeam,
            enemyTeam: result.enemyTeam,
            isFinished: result.isFinished,
            winner: result.winner,
        };
    }
    async getBattleState(battleId, userId) {
        const battle = this.activeBattles.get(battleId);
        if (!battle) {
            throw new common_1.NotFoundException('战斗不存在或已结束');
        }
        const state = battle.engine.getState();
        return {
            success: true,
            battleId,
            round: state.round,
            allyTeam: state.allyTeam,
            enemyTeam: state.enemyTeam,
            logs: state.logs,
            isFinished: state.isFinished,
            winner: state.winner,
        };
    }
    async finishBattle(battleId, userId) {
        const battle = this.activeBattles.get(battleId);
        if (!battle) {
            throw new common_1.NotFoundException('战斗不存在或已结束');
        }
        const character = await this.getCharacterByUserId(userId);
        if (character._id.toString() !== battle.characterId) {
            throw new common_1.BadRequestException('无权操作此战斗');
        }
        const state = battle.engine.getState();
        const duration = Math.floor((Date.now() - battle.startTime) / 1000);
        const rewards = await this.calculateRewards(character, state, battle.instanceId);
        await this.saveBattleLog(battleId, state, battle.instanceId ? 'dungeon' : 'daily', [character._id.toString()], rewards, duration);
        if (state.winner === 'ally') {
            await this.grantRewards(character._id.toString(), rewards);
            if (battle.instanceId) {
                await this.characterModel.updateOne({ _id: character._id }, {
                    $inc: {
                        [`dailyProgress.dungeons.${battle.instanceId}`]: 1,
                    },
                });
            }
        }
        this.activeBattles.delete(battleId);
        return {
            success: true,
            result: state.winner === 'ally' ? 'victory' : 'defeat',
            rewards: state.winner === 'ally' ? rewards : null,
            pity: rewards?.pity || null,
            statistics: this.calculateStatistics(state),
            duration,
        };
    }
    async buildPlayerTeam(character) {
        const team = [];
        const sect = this.sectData.sects.find((s) => s.id === character.sect);
        const skills = sect.skills
            .filter((s) => character.learnedSkills.includes(s.id))
            .map((s) => ({
            id: s.id,
            name: s.name,
            mpCost: s.mpCost,
            type: s.type,
            target: s.target,
            power: s.power,
            hits: s.hits,
            buff: s.buff,
            debuff: s.debuff,
            critBonus: s.critBonus,
        }));
        team.push({
            id: 'player',
            name: character.name,
            type: 'player',
            side: 'ally',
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
            isDead: false,
            buffs: [],
            debuffs: [],
            controlResistance: character.resistCtrl,
            skills,
        });
        if (character.activePet) {
            const pet = await this.petModel.findById(character.activePet);
            if (pet) {
                team.push({
                    id: 'pet',
                    name: pet.name,
                    type: 'pet',
                    side: 'ally',
                    hp: pet.hp,
                    maxHp: pet.maxHp,
                    mp: 0,
                    maxMp: 0,
                    atk: pet.atk,
                    def: pet.def,
                    matk: pet.matk,
                    mdef: pet.mdef,
                    spd: pet.spd,
                    crit: 5,
                    isDead: false,
                    buffs: [],
                    debuffs: [],
                    controlResistance: 0,
                    skills: [],
                });
            }
        }
        return team;
    }
    buildEnemyTeam(instance) {
        const team = [];
        instance.enemies.forEach((enemy, index) => {
            const level = enemy.level;
            team.push({
                id: `enemy${index + 1}`,
                name: enemy.templateId,
                type: 'enemy',
                side: 'enemy',
                hp: 50 + level * 10,
                maxHp: 50 + level * 10,
                mp: 0,
                maxMp: 0,
                atk: 15 + level * 2,
                def: 10 + level * 1.5,
                matk: 10 + level * 1.5,
                mdef: 8 + level * 1.2,
                spd: 30 + level,
                crit: 2,
                isDead: false,
                buffs: [],
                debuffs: [],
                controlResistance: 0,
                skills: [],
            });
        });
        return team;
    }
    async calculateRewards(character, state, instanceId) {
        const baseExp = 500;
        const baseCoins = 200;
        let drops = [];
        let pity = { before: 0, after: 0, triggered: false };
        if (instanceId) {
            const lootResult = await this.lootService.generateLoot(instanceId, character._id.toString());
            drops = lootResult.drops;
            pity = lootResult.pity;
        }
        return {
            exp: baseExp,
            coins: baseCoins,
            items: drops,
            pity,
        };
    }
    async grantRewards(characterId, rewards) {
        await this.characterModel.updateOne({ _id: characterId }, {
            $inc: {
                exp: rewards.exp,
                coins: rewards.coins,
            },
        });
    }
    async saveBattleLog(battleId, state, battleType, participants, rewards, duration) {
        await this.battleLogModel.create({
            battleId,
            participants,
            battleType,
            seed: Math.floor(Math.random() * 1000000),
            turns: [],
            drops: rewards?.items || [],
            result: state.winner === 'ally' ? 'victory' : 'defeat',
            rewards,
            duration,
            totalRounds: state.round - 1,
        });
    }
    calculateStatistics(state) {
        return {
            totalDamageDealt: 0,
            totalDamageTaken: 0,
            skillsUsed: 0,
            criticalHits: 0,
            roundsCompleted: state.round - 1,
        };
    }
    async getCharacterByUserId(userId) {
        const character = await this.characterModel.findOne({ userId });
        if (!character) {
            throw new common_1.NotFoundException('角色不存在');
        }
        return character;
    }
};
exports.BattleService = BattleService;
exports.BattleService = BattleService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(character_schema_1.Character.name)),
    __param(1, (0, mongoose_1.InjectModel)(pet_schema_1.Pet.name)),
    __param(2, (0, mongoose_1.InjectModel)(battle_log_schema_1.BattleLog.name)),
    __param(3, (0, mongoose_1.InjectModel)(instance_schema_1.Instance.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        stamina_service_1.StaminaService,
        loot_service_1.LootService])
], BattleService);
//# sourceMappingURL=battle.service.js.map