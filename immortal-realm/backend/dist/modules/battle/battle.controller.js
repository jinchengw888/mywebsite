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
exports.BattleController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const battle_service_1 = require("./battle.service");
const dto_1 = require("./dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
let BattleController = class BattleController {
    constructor(battleService) {
        this.battleService = battleService;
    }
    async simulate(dto, req) {
        return this.battleService.simulate(dto, req.user.userId);
    }
    async startInstance(instanceId, req) {
        return this.battleService.startInstance(instanceId, req.user.userId);
    }
    async submitAction(battleId, dto, req) {
        return this.battleService.submitAction(battleId, dto, req.user.userId);
    }
    async getBattleState(battleId, req) {
        return this.battleService.getBattleState(battleId, req.user.userId);
    }
    async finishBattle(battleId, req) {
        return this.battleService.finishBattle(battleId, req.user.userId);
    }
};
exports.BattleController = BattleController;
__decorate([
    (0, common_1.Post)('simulate'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: '模拟战斗（测试用）' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: '战斗模拟成功' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.SimulateBattleDto, Object]),
    __metadata("design:returntype", Promise)
], BattleController.prototype, "simulate", null);
__decorate([
    (0, common_1.Post)('instance/:instanceId/start'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: '开始副本战斗' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: '战斗开始' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: '体力不足或次数已用完' }),
    __param(0, (0, common_1.Param)('instanceId')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], BattleController.prototype, "startInstance", null);
__decorate([
    (0, common_1.Post)('instance/:battleId/action'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: '提交战斗指令' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: '指令执行成功' }),
    __param(0, (0, common_1.Param)('battleId')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.BattleActionDto, Object]),
    __metadata("design:returntype", Promise)
], BattleController.prototype, "submitAction", null);
__decorate([
    (0, common_1.Get)('instance/:battleId/state'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: '获取战斗状态' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: '获取成功' }),
    __param(0, (0, common_1.Param)('battleId')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], BattleController.prototype, "getBattleState", null);
__decorate([
    (0, common_1.Post)('instance/:battleId/finish'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: '结束战斗并结算' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: '结算成功' }),
    __param(0, (0, common_1.Param)('battleId')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], BattleController.prototype, "finishBattle", null);
exports.BattleController = BattleController = __decorate([
    (0, swagger_1.ApiTags)('战斗'),
    (0, common_1.Controller)('battle'),
    __metadata("design:paramtypes", [battle_service_1.BattleService])
], BattleController);
//# sourceMappingURL=battle.controller.js.map