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
exports.QuestService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const character_quest_schema_1 = require("../../schemas/character-quest.schema");
const character_schema_1 = require("../../schemas/character.schema");
const item_schema_1 = require("../../schemas/item.schema");
const audit_log_schema_1 = require("../../schemas/audit-log.schema");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
let QuestService = class QuestService {
    constructor(questModel, characterModel, itemModel, auditLogModel) {
        this.questModel = questModel;
        this.characterModel = characterModel;
        this.itemModel = itemModel;
        this.auditLogModel = auditLogModel;
        const questsPath = path.join(__dirname, '../../../../data/quests.json');
        const questsData = JSON.parse(fs.readFileSync(questsPath, 'utf-8'));
        this.questTemplates = questsData.quests;
    }
    async getDailyQuests(characterId) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.NotFoundException('角色不存在');
        }
        const dailyQuests = this.questTemplates.filter(q => q.type === 'daily');
        const characterQuests = await this.questModel.find({
            characterId,
            questId: { $in: dailyQuests.map(q => q.id) },
        });
        return dailyQuests.map(template => {
            const progress = characterQuests.find(q => q.questId === template.id);
            return {
                ...template,
                progress: progress || null,
                canAccept: this.canAcceptQuest(character, template, progress),
            };
        });
    }
    canAcceptQuest(character, template, progress) {
        if (template.requirements?.minLevel && character.level < template.requirements.minLevel) {
            return false;
        }
        if (template.requirements?.hasPet && !character.activePetId) {
            return false;
        }
        if (template.type === 'daily') {
            if (progress && progress.todayCount >= template.maxDailyCount) {
                return false;
            }
        }
        if (template.type === 'main') {
            if (progress && progress.status === 'completed') {
                return false;
            }
        }
        return true;
    }
    async acceptQuest(characterId, dto) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.NotFoundException('角色不存在');
        }
        const template = this.questTemplates.find(q => q.id === dto.questId);
        if (!template) {
            throw new common_1.NotFoundException('任务不存在');
        }
        let quest = await this.questModel.findOne({
            characterId,
            questId: dto.questId,
        });
        if (quest) {
            if (template.type === 'daily') {
                if (quest.todayCount >= template.maxDailyCount) {
                    throw new common_1.BadRequestException('今日任务次数已用完');
                }
                quest.status = 'active';
                quest.progress = template.objectives.map(obj => ({
                    stepId: obj.id,
                    current: 0,
                    required: obj.required,
                    completed: false,
                }));
                quest.acceptedAt = new Date();
            }
            else {
                throw new common_1.BadRequestException('任务已接受或已完成');
            }
        }
        else {
            quest = await this.questModel.create({
                characterId,
                questId: dto.questId,
                status: 'active',
                progress: template.objectives.map(obj => ({
                    stepId: obj.id,
                    current: 0,
                    required: obj.required,
                    completed: false,
                })),
                todayCount: 0,
                acceptedAt: new Date(),
            });
        }
        await quest.save();
        await this.auditLogModel.create({
            userId: character.userId,
            action: 'quest_accept',
            targetType: 'quest',
            targetId: dto.questId,
            changes: {
                questName: template.name,
                questType: template.type,
            },
        });
        return quest;
    }
    async completeQuest(characterId, dto) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.NotFoundException('角色不存在');
        }
        const quest = await this.questModel.findOne({
            characterId,
            questId: dto.questId,
            status: 'active',
        });
        if (!quest) {
            throw new common_1.NotFoundException('任务不存在或未激活');
        }
        const template = this.questTemplates.find(q => q.id === dto.questId);
        if (!template) {
            throw new common_1.NotFoundException('任务模板不存在');
        }
        const allCompleted = quest.progress.every(p => p.completed);
        if (!allCompleted) {
            throw new common_1.BadRequestException('任务目标未完成');
        }
        const rewards = await this.grantRewards(character, template.rewards);
        quest.status = 'completed';
        quest.completedAt = new Date();
        quest.todayCount += 1;
        await quest.save();
        await this.auditLogModel.create({
            userId: character.userId,
            action: 'quest_complete',
            targetType: 'quest',
            targetId: dto.questId,
            changes: {
                questName: template.name,
                rewards,
                todayCount: quest.todayCount,
            },
        });
        return { quest, rewards };
    }
    async grantRewards(character, rewards) {
        const granted = {
            exp: 0,
            coins: 0,
            items: [],
        };
        if (rewards.exp) {
            character.exp += rewards.exp;
            granted.exp = rewards.exp;
            const expNeeded = this.getExpNeeded(character.level);
            while (character.exp >= expNeeded) {
                character.exp -= expNeeded;
                character.level += 1;
            }
        }
        if (rewards.coins) {
            character.coins += rewards.coins;
            granted.coins = rewards.coins;
        }
        if (rewards.items && rewards.items.length > 0) {
            for (const itemReward of rewards.items) {
                const roll = Math.random() * 100;
                if (roll < itemReward.chance) {
                    const existingItem = character.inventory.find((inv) => inv.itemId === itemReward.itemId);
                    if (existingItem) {
                        existingItem.quantity += itemReward.quantity;
                    }
                    else {
                        character.inventory.push({
                            itemId: itemReward.itemId,
                            quantity: itemReward.quantity,
                        });
                    }
                    granted.items.push({
                        itemId: itemReward.itemId,
                        quantity: itemReward.quantity,
                    });
                }
            }
        }
        await character.save();
        return granted;
    }
    getExpNeeded(level) {
        return Math.floor(100 * Math.pow(1.2, level - 1));
    }
    async updateProgress(characterId, questId, stepId, increment = 1) {
        const quest = await this.questModel.findOne({
            characterId,
            questId,
            status: 'active',
        });
        if (!quest) {
            return;
        }
        const step = quest.progress.find(p => p.stepId === stepId);
        if (step) {
            step.current = Math.min(step.current + increment, step.required);
            step.completed = step.current >= step.required;
            await quest.save();
        }
    }
    async dailyReset(characterId) {
        await this.questModel.updateMany({ characterId, status: 'completed' }, { $set: { todayCount: 0 } });
    }
};
exports.QuestService = QuestService;
exports.QuestService = QuestService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(character_quest_schema_1.CharacterQuest.name)),
    __param(1, (0, mongoose_1.InjectModel)(character_schema_1.Character.name)),
    __param(2, (0, mongoose_1.InjectModel)(item_schema_1.Item.name)),
    __param(3, (0, mongoose_1.InjectModel)(audit_log_schema_1.AuditLog.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], QuestService);
//# sourceMappingURL=quest.service.js.map