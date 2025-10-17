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
exports.SkillService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const character_schema_1 = require("../../schemas/character.schema");
let SkillService = class SkillService {
    constructor(characterModel) {
        this.characterModel = characterModel;
    }
    getAllSkills() {
        return {
            tianxuan: [
                {
                    id: 'tianxuan_thunder_strike',
                    name: '雷霆一击',
                    description: '召唤雷电攻击单个敌人',
                    sect: 'tianxuan',
                    type: 'active',
                    category: 'magic',
                    level: 1,
                    skillPointCost: 0,
                    mpCost: 20,
                    cooldown: 0,
                    target: 'single',
                    effects: [
                        { type: 'damage', damageType: 'magic', power: 1.5 }
                    ],
                },
                {
                    id: 'tianxuan_chain_lightning',
                    name: '连锁闪电',
                    description: '释放连锁闪电攻击随机2-3个敌人',
                    sect: 'tianxuan',
                    type: 'active',
                    category: 'magic',
                    level: 15,
                    skillPointCost: 3,
                    mpCost: 40,
                    cooldown: 2,
                    target: 'random',
                    effects: [
                        { type: 'damage', damageType: 'magic', power: 1.2, hits: '2-3' }
                    ],
                },
                {
                    id: 'tianxuan_thunder_storm',
                    name: '雷暴术',
                    description: '召唤雷暴攻击所有敌人',
                    sect: 'tianxuan',
                    type: 'active',
                    category: 'magic',
                    level: 30,
                    skillPointCost: 5,
                    mpCost: 60,
                    cooldown: 3,
                    target: 'all_enemy',
                    effects: [
                        { type: 'damage', damageType: 'magic', power: 1.0 },
                        { type: 'debuff', debuffType: 'spd_down', value: 20, duration: 2, chance: 50 }
                    ],
                    prerequisites: ['tianxuan_chain_lightning'],
                },
                {
                    id: 'tianxuan_lightning_mastery',
                    name: '雷电精通',
                    description: '永久提升法术攻击力10%',
                    sect: 'tianxuan',
                    type: 'passive',
                    category: 'magic',
                    level: 20,
                    skillPointCost: 3,
                    mpCost: 0,
                    cooldown: 0,
                    target: 'self',
                    effects: [
                        { type: 'buff', buffType: 'matk_up', value: 10 }
                    ],
                },
            ],
            jianxin: [
                {
                    id: 'jianxin_sword_slash',
                    name: '剑气斩',
                    description: '挥剑斩击单个敌人',
                    sect: 'jianxin',
                    type: 'active',
                    category: 'physical',
                    level: 1,
                    skillPointCost: 0,
                    mpCost: 15,
                    cooldown: 0,
                    target: 'single',
                    effects: [
                        { type: 'damage', damageType: 'physical', power: 1.8 }
                    ],
                },
                {
                    id: 'jianxin_triple_slash',
                    name: '三连斩',
                    description: '连续斩击单个敌人三次',
                    sect: 'jianxin',
                    type: 'active',
                    category: 'physical',
                    level: 15,
                    skillPointCost: 3,
                    mpCost: 35,
                    cooldown: 2,
                    target: 'single',
                    effects: [
                        { type: 'damage', damageType: 'physical', power: 0.8, hits: 3 }
                    ],
                },
                {
                    id: 'jianxin_sword_storm',
                    name: '剑气风暴',
                    description: '剑气纵横攻击所有敌人',
                    sect: 'jianxin',
                    type: 'active',
                    category: 'physical',
                    level: 30,
                    skillPointCost: 5,
                    mpCost: 50,
                    cooldown: 3,
                    target: 'all_enemy',
                    effects: [
                        { type: 'damage', damageType: 'physical', power: 1.2 }
                    ],
                    prerequisites: ['jianxin_triple_slash'],
                },
                {
                    id: 'jianxin_critical_strike',
                    name: '致命一击',
                    description: '永久提升暴击率5%',
                    sect: 'jianxin',
                    type: 'passive',
                    category: 'physical',
                    level: 20,
                    skillPointCost: 3,
                    mpCost: 0,
                    cooldown: 0,
                    target: 'self',
                    effects: [
                        { type: 'buff', buffType: 'crit_up', value: 5 }
                    ],
                },
            ],
            lingyin: [
                {
                    id: 'lingyin_heal',
                    name: '治愈之音',
                    description: '治疗单个友方单位',
                    sect: 'lingyin',
                    type: 'active',
                    category: 'support',
                    level: 1,
                    skillPointCost: 0,
                    mpCost: 25,
                    cooldown: 0,
                    target: 'single',
                    effects: [
                        { type: 'heal', power: 1.5 }
                    ],
                },
                {
                    id: 'lingyin_group_heal',
                    name: '群体治疗',
                    description: '治疗所有友方单位',
                    sect: 'lingyin',
                    type: 'active',
                    category: 'support',
                    level: 15,
                    skillPointCost: 3,
                    mpCost: 50,
                    cooldown: 2,
                    target: 'all_ally',
                    effects: [
                        { type: 'heal', power: 1.0 }
                    ],
                },
                {
                    id: 'lingyin_revive',
                    name: '复活术',
                    description: '复活一个死亡的友方单位',
                    sect: 'lingyin',
                    type: 'active',
                    category: 'support',
                    level: 30,
                    skillPointCost: 5,
                    mpCost: 80,
                    cooldown: 5,
                    target: 'single_dead',
                    effects: [
                        { type: 'heal', power: 0.5 }
                    ],
                    prerequisites: ['lingyin_group_heal'],
                },
                {
                    id: 'lingyin_blessing',
                    name: '祝福之音',
                    description: '为所有友方单位增加防御',
                    sect: 'lingyin',
                    type: 'active',
                    category: 'support',
                    level: 20,
                    skillPointCost: 3,
                    mpCost: 40,
                    cooldown: 3,
                    target: 'all_ally',
                    effects: [
                        { type: 'buff', buffType: 'def_up', value: 30, duration: 3 },
                        { type: 'buff', buffType: 'mdef_up', value: 30, duration: 3 }
                    ],
                },
            ],
            youming: [
                {
                    id: 'youming_curse',
                    name: '诅咒之力',
                    description: '诅咒单个敌人降低攻击',
                    sect: 'youming',
                    type: 'active',
                    category: 'control',
                    level: 1,
                    skillPointCost: 0,
                    mpCost: 20,
                    cooldown: 0,
                    target: 'single',
                    effects: [
                        { type: 'debuff', debuffType: 'atk_down', value: 30, duration: 3 }
                    ],
                },
                {
                    id: 'youming_seal',
                    name: '封印术',
                    description: '封印单个敌人使其无法使用技能',
                    sect: 'youming',
                    type: 'active',
                    category: 'control',
                    level: 15,
                    skillPointCost: 3,
                    mpCost: 35,
                    cooldown: 2,
                    target: 'single',
                    effects: [
                        { type: 'debuff', debuffType: 'seal', duration: 2, chance: 70 }
                    ],
                },
                {
                    id: 'youming_mass_curse',
                    name: '群体诅咒',
                    description: '诅咒所有敌人',
                    sect: 'youming',
                    type: 'active',
                    category: 'control',
                    level: 30,
                    skillPointCost: 5,
                    mpCost: 60,
                    cooldown: 3,
                    target: 'all_enemy',
                    effects: [
                        { type: 'debuff', debuffType: 'atk_down', value: 20, duration: 3 },
                        { type: 'debuff', debuffType: 'def_down', value: 20, duration: 3 }
                    ],
                    prerequisites: ['youming_seal'],
                },
                {
                    id: 'youming_poison',
                    name: '剧毒之术',
                    description: '使敌人中毒持续受到伤害',
                    sect: 'youming',
                    type: 'active',
                    category: 'control',
                    level: 20,
                    skillPointCost: 3,
                    mpCost: 30,
                    cooldown: 1,
                    target: 'single',
                    effects: [
                        { type: 'debuff', debuffType: 'poison', value: 10, duration: 5 }
                    ],
                },
            ],
        };
    }
    async getAvailableSkills(characterId) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.BadRequestException('角色不存在');
        }
        const allSkills = this.getAllSkills();
        const sectSkills = allSkills[character.sect] || [];
        return sectSkills.filter(skill => {
            if (skill.level > character.level)
                return false;
            if (character.learnedSkills.includes(skill.id))
                return false;
            if (skill.prerequisites) {
                const hasPrerequisites = skill.prerequisites.every(prereq => character.learnedSkills.includes(prereq));
                if (!hasPrerequisites)
                    return false;
            }
            return true;
        });
    }
    async learnSkill(characterId, skillId) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.BadRequestException('角色不存在');
        }
        if (character.learnedSkills.includes(skillId)) {
            throw new common_1.BadRequestException('已学习该技能');
        }
        const allSkills = this.getAllSkills();
        const sectSkills = allSkills[character.sect] || [];
        const skill = sectSkills.find(s => s.id === skillId);
        if (!skill) {
            throw new common_1.BadRequestException('技能不存在');
        }
        if (skill.level > character.level) {
            throw new common_1.BadRequestException(`需要等级 ${skill.level}`);
        }
        if (character.skillPoints < skill.skillPointCost) {
            throw new common_1.BadRequestException('技能点不足');
        }
        if (skill.prerequisites) {
            const hasPrerequisites = skill.prerequisites.every(prereq => character.learnedSkills.includes(prereq));
            if (!hasPrerequisites) {
                throw new common_1.BadRequestException('未学习前置技能');
            }
        }
        character.learnedSkills.push(skillId);
        character.skillPoints -= skill.skillPointCost;
        if (skill.type === 'passive') {
            skill.effects.forEach(effect => {
                if (effect.type === 'buff') {
                    switch (effect.buffType) {
                        case 'atk_up':
                            character.atk = Math.floor(character.atk * (1 + effect.value / 100));
                            break;
                        case 'def_up':
                            character.def = Math.floor(character.def * (1 + effect.value / 100));
                            break;
                        case 'matk_up':
                            character.matk = Math.floor(character.matk * (1 + effect.value / 100));
                            break;
                        case 'mdef_up':
                            character.mdef = Math.floor(character.mdef * (1 + effect.value / 100));
                            break;
                        case 'spd_up':
                            character.spd = Math.floor(character.spd * (1 + effect.value / 100));
                            break;
                        case 'crit_up':
                            character.crit += effect.value;
                            break;
                    }
                }
            });
        }
        await character.save();
        return character;
    }
    async getLearnedSkills(characterId) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.BadRequestException('角色不存在');
        }
        const allSkills = this.getAllSkills();
        const sectSkills = allSkills[character.sect] || [];
        return sectSkills.filter(skill => character.learnedSkills.includes(skill.id));
    }
    async resetSkills(characterId) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.BadRequestException('角色不存在');
        }
        const resetCost = 100;
        if (character.gems < resetCost) {
            throw new common_1.BadRequestException('仙玉不足');
        }
        const allSkills = this.getAllSkills();
        const sectSkills = allSkills[character.sect] || [];
        let refundedPoints = 0;
        character.learnedSkills.forEach(skillId => {
            const skill = sectSkills.find(s => s.id === skillId);
            if (skill) {
                refundedPoints += skill.skillPointCost;
            }
        });
        character.learnedSkills = [];
        character.skillPoints += refundedPoints;
        character.gems -= resetCost;
        await character.save();
        return character;
    }
};
exports.SkillService = SkillService;
exports.SkillService = SkillService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(character_schema_1.Character.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], SkillService);
//# sourceMappingURL=skill.service.js.map