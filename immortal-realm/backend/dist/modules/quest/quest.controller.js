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
exports.QuestController = void 0;
const common_1 = require("@nestjs/common");
const quest_service_1 = require("./quest.service");
const accept_quest_dto_1 = require("./dto/accept-quest.dto");
const complete_quest_dto_1 = require("./dto/complete-quest.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
let QuestController = class QuestController {
    constructor(questService) {
        this.questService = questService;
    }
    async getDailyQuests(req) {
        const characterId = req.user.characterId;
        return this.questService.getDailyQuests(characterId);
    }
    async acceptQuest(dto, req) {
        const characterId = req.user.characterId;
        return this.questService.acceptQuest(characterId, dto);
    }
    async completeQuest(dto, req) {
        const characterId = req.user.characterId;
        return this.questService.completeQuest(characterId, dto);
    }
};
exports.QuestController = QuestController;
__decorate([
    (0, common_1.Get)('daily'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], QuestController.prototype, "getDailyQuests", null);
__decorate([
    (0, common_1.Post)('accept'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [accept_quest_dto_1.AcceptQuestDto, Object]),
    __metadata("design:returntype", Promise)
], QuestController.prototype, "acceptQuest", null);
__decorate([
    (0, common_1.Post)('complete'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [complete_quest_dto_1.CompleteQuestDto, Object]),
    __metadata("design:returntype", Promise)
], QuestController.prototype, "completeQuest", null);
exports.QuestController = QuestController = __decorate([
    (0, common_1.Controller)('quests'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [quest_service_1.QuestService])
], QuestController);
//# sourceMappingURL=quest.controller.js.map