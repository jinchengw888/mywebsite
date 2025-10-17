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
exports.ExorcismController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const exorcism_service_1 = require("../../services/exorcism.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
let ExorcismController = class ExorcismController {
    constructor(exorcismService) {
        this.exorcismService = exorcismService;
    }
    async getProgress(req) {
        const characterId = req.user.sub;
        return this.exorcismService.getTodayProgress(characterId);
    }
    async startBattle(req, body) {
        const characterId = req.user.sub;
        return this.exorcismService.startExorcismBattle(characterId, body.characterLevel);
    }
    async completeBattle(req, body) {
        const characterId = req.user.sub;
        return this.exorcismService.completeBattle(characterId, body.victory);
    }
    async claimReward(req, body) {
        const characterId = req.user.sub;
        return this.exorcismService.claimRoundReward(characterId, body.round);
    }
};
exports.ExorcismController = ExorcismController;
__decorate([
    (0, common_1.Get)('progress'),
    (0, swagger_1.ApiOperation)({ summary: '获取今日降魔进度' }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ExorcismController.prototype, "getProgress", null);
__decorate([
    (0, common_1.Post)('start'),
    (0, swagger_1.ApiOperation)({ summary: '开始降魔战斗' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ExorcismController.prototype, "startBattle", null);
__decorate([
    (0, common_1.Post)('complete'),
    (0, swagger_1.ApiOperation)({ summary: '完成降魔战斗' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ExorcismController.prototype, "completeBattle", null);
__decorate([
    (0, common_1.Post)('claim-reward'),
    (0, swagger_1.ApiOperation)({ summary: '领取轮次奖励' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ExorcismController.prototype, "claimReward", null);
exports.ExorcismController = ExorcismController = __decorate([
    (0, swagger_1.ApiTags)('降魔任务'),
    (0, common_1.Controller)('exorcism'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [exorcism_service_1.ExorcismService])
], ExorcismController);
//# sourceMappingURL=exorcism.controller.js.map