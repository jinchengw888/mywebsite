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
exports.EncounterController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const encounter_service_1 = require("../../services/encounter.service");
let EncounterController = class EncounterController {
    constructor(encounterService) {
        this.encounterService = encounterService;
    }
    async startEncounter(body) {
        const monsters = this.encounterService.generateEncounter(body.playerLevel, body.partySize, body.race);
        return {
            success: true,
            monsters,
            encounterType: 'wild',
        };
    }
    async getMonsters(tier, race) {
        if (tier) {
            return this.encounterService.getMonstersByTier(tier);
        }
        if (race) {
            return this.encounterService.getMonstersByRace(race);
        }
        return { message: '请提供 tier 或 race 参数' };
    }
};
exports.EncounterController = EncounterController;
__decorate([
    (0, common_1.Post)('start'),
    (0, swagger_1.ApiOperation)({ summary: '生成野外遭遇' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EncounterController.prototype, "startEncounter", null);
__decorate([
    (0, common_1.Get)('monsters'),
    (0, swagger_1.ApiOperation)({ summary: '获取怪物池' }),
    __param(0, (0, common_1.Query)('tier')),
    __param(1, (0, common_1.Query)('race')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, String]),
    __metadata("design:returntype", Promise)
], EncounterController.prototype, "getMonsters", null);
exports.EncounterController = EncounterController = __decorate([
    (0, swagger_1.ApiTags)('遭遇系统'),
    (0, common_1.Controller)('encounter'),
    __metadata("design:paramtypes", [encounter_service_1.EncounterService])
], EncounterController);
//# sourceMappingURL=encounter.controller.js.map