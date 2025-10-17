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
exports.EquipmentController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const equipment_service_1 = require("./equipment.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
let EquipmentController = class EquipmentController {
    constructor(equipmentService) {
        this.equipmentService = equipmentService;
    }
    async equipItem(req, body) {
        const characterId = req.user.sub;
        return this.equipmentService.equipItem(characterId, body.itemId, body.slot);
    }
    async unequipItem(req, slot) {
        const characterId = req.user.sub;
        return this.equipmentService.unequipItem(characterId, slot);
    }
};
exports.EquipmentController = EquipmentController;
__decorate([
    (0, common_1.Post)('equip'),
    (0, swagger_1.ApiOperation)({ summary: '穿戴装备' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], EquipmentController.prototype, "equipItem", null);
__decorate([
    (0, common_1.Delete)('unequip/:slot'),
    (0, swagger_1.ApiOperation)({ summary: '卸下装备' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('slot')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], EquipmentController.prototype, "unequipItem", null);
exports.EquipmentController = EquipmentController = __decorate([
    (0, swagger_1.ApiTags)('装备系统'),
    (0, common_1.Controller)('equipment'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [equipment_service_1.EquipmentService])
], EquipmentController);
//# sourceMappingURL=equipment.controller.js.map