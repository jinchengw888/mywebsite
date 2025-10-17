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
exports.PetController = void 0;
const common_1 = require("@nestjs/common");
const pet_service_1 = require("./pet.service");
const catch_pet_dto_1 = require("./dto/catch-pet.dto");
const activate_pet_dto_1 = require("./dto/activate-pet.dto");
const learn_skill_dto_1 = require("./dto/learn-skill.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
let PetController = class PetController {
    constructor(petService) {
        this.petService = petService;
    }
    async findAll(req) {
        const characterId = req.user.characterId;
        return this.petService.findByCharacter(characterId);
    }
    async findOne(id, req) {
        const characterId = req.user.characterId;
        return this.petService.findOne(id, characterId);
    }
    async catchPet(dto, req) {
        const characterId = req.user.characterId;
        return this.petService.catchPet(characterId, dto);
    }
    async activatePet(dto, req) {
        const characterId = req.user.characterId;
        return this.petService.activatePet(characterId, dto);
    }
    async learnSkill(dto, req) {
        const characterId = req.user.characterId;
        return this.petService.learnSkill(characterId, dto);
    }
};
exports.PetController = PetController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PetController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], PetController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)('catch'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [catch_pet_dto_1.CatchPetDto, Object]),
    __metadata("design:returntype", Promise)
], PetController.prototype, "catchPet", null);
__decorate([
    (0, common_1.Post)('activate'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [activate_pet_dto_1.ActivatePetDto, Object]),
    __metadata("design:returntype", Promise)
], PetController.prototype, "activatePet", null);
__decorate([
    (0, common_1.Post)('learn'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [learn_skill_dto_1.LearnSkillDto, Object]),
    __metadata("design:returntype", Promise)
], PetController.prototype, "learnSkill", null);
exports.PetController = PetController = __decorate([
    (0, common_1.Controller)('pets'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [pet_service_1.PetService])
], PetController);
//# sourceMappingURL=pet.controller.js.map