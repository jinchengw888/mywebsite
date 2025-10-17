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
exports.LevelController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const level_service_1 = require("./level.service");
let LevelController = class LevelController {
    constructor(levelService) {
        this.levelService = levelService;
    }
    async getLevelInfo(characterId) {
        return this.levelService.getLevelInfo(characterId);
    }
    async addExp(characterId, body) {
        const result = await this.levelService.addExp(characterId, body.exp);
        return {
            success: true,
            message: result.leveledUp
                ? `恭喜升级！等级提升 ${result.levelsGained} 级`
                : '获得经验值',
            data: {
                character: {
                    id: result.character._id,
                    name: result.character.name,
                    level: result.character.level,
                    exp: result.character.exp,
                    hp: result.character.hp,
                    maxHp: result.character.maxHp,
                    mp: result.character.mp,
                    maxMp: result.character.maxMp,
                    atk: result.character.atk,
                    def: result.character.def,
                    matk: result.character.matk,
                    mdef: result.character.mdef,
                    spd: result.character.spd,
                    skillPoints: result.character.skillPoints,
                    coins: result.character.coins,
                    gems: result.character.gems,
                },
                leveledUp: result.leveledUp,
                levelsGained: result.levelsGained,
                rewards: result.rewards,
            },
        };
    }
    async calculateExpReward(body) {
        const exp = this.levelService.calculateExpReward(body.activityType, body.params || {});
        return {
            success: true,
            data: {
                activityType: body.activityType,
                expReward: exp,
                params: body.params,
            },
        };
    }
    async getLeaderboard(limit) {
        const leaderboard = await this.levelService.getLevelLeaderboard(limit ? parseInt(limit) : 100);
        return {
            success: true,
            data: {
                leaderboard,
                total: leaderboard.length,
            },
        };
    }
    async batchAddExp(body) {
        const results = await this.levelService.batchAddExp(body.updates);
        return {
            success: true,
            message: '批量添加经验完成',
            data: {
                results,
                total: results.length,
                succeeded: results.filter(r => r.success).length,
                failed: results.filter(r => !r.success).length,
            },
        };
    }
};
exports.LevelController = LevelController;
__decorate([
    (0, common_1.Get)(':characterId'),
    __param(0, (0, common_1.Param)('characterId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], LevelController.prototype, "getLevelInfo", null);
__decorate([
    (0, common_1.Post)(':characterId/add-exp'),
    __param(0, (0, common_1.Param)('characterId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], LevelController.prototype, "addExp", null);
__decorate([
    (0, common_1.Post)('calculate-exp'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], LevelController.prototype, "calculateExpReward", null);
__decorate([
    (0, common_1.Get)('leaderboard/:limit?'),
    __param(0, (0, common_1.Param)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], LevelController.prototype, "getLeaderboard", null);
__decorate([
    (0, common_1.Post)('batch-add-exp'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], LevelController.prototype, "batchAddExp", null);
exports.LevelController = LevelController = __decorate([
    (0, common_1.Controller)('level'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [level_service_1.LevelService])
], LevelController);
//# sourceMappingURL=level.controller.js.map