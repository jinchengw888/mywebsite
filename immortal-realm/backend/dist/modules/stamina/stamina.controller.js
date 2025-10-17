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
exports.StaminaController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const stamina_service_1 = require("./stamina.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const character_service_1 = require("../character/character.service");
let StaminaController = class StaminaController {
    constructor(staminaService, characterService) {
        this.staminaService = staminaService;
        this.characterService = characterService;
    }
    async getStamina(req) {
        const character = await this.characterService.getCharacter(req.user.userId);
        if (!character.character) {
            return {
                success: false,
                message: '角色不存在',
            };
        }
        return this.staminaService.getStamina(character.character.id);
    }
};
exports.StaminaController = StaminaController;
__decorate([
    (0, common_1.Get)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: '获取体力信息' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: '获取成功' }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], StaminaController.prototype, "getStamina", null);
exports.StaminaController = StaminaController = __decorate([
    (0, swagger_1.ApiTags)('体力'),
    (0, common_1.Controller)('stamina'),
    __metadata("design:paramtypes", [stamina_service_1.StaminaService,
        character_service_1.CharacterService])
], StaminaController);
//# sourceMappingURL=stamina.controller.js.map