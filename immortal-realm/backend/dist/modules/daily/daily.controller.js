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
exports.DailyController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const daily_service_1 = require("./daily.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
let DailyController = class DailyController {
    constructor(dailyService) {
        this.dailyService = dailyService;
    }
    async getProgress(req) {
        const characterId = req.user.sub;
        return this.dailyService.getTodayProgress(characterId);
    }
    async addKill(req) {
        const characterId = req.user.sub;
        return this.dailyService.addWildKill(characterId);
    }
    async claimReward(req) {
        const characterId = req.user.sub;
        return this.dailyService.claimReward(characterId);
    }
};
exports.DailyController = DailyController;
__decorate([
    (0, common_1.Get)('progress'),
    (0, swagger_1.ApiOperation)({ summary: '获取今日任务进度' }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DailyController.prototype, "getProgress", null);
__decorate([
    (0, common_1.Post)('add-kill'),
    (0, swagger_1.ApiOperation)({ summary: '添加野外击杀' }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DailyController.prototype, "addKill", null);
__decorate([
    (0, common_1.Post)('claim-reward'),
    (0, swagger_1.ApiOperation)({ summary: '领取每日奖励' }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DailyController.prototype, "claimReward", null);
exports.DailyController = DailyController = __decorate([
    (0, swagger_1.ApiTags)('每日任务'),
    (0, common_1.Controller)('daily'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [daily_service_1.DailyService])
], DailyController);
//# sourceMappingURL=daily.controller.js.map