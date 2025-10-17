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
Object.defineProperty(exports, "__esModule", { value: true });
exports.BattleActionDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class BattleActionDto {
}
exports.BattleActionDto = BattleActionDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '行动者ID', example: 'player' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BattleActionDto.prototype, "actorId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '行动类型',
        enum: ['attack', 'skill', 'item', 'defend', 'escape'],
        example: 'skill'
    }),
    (0, class_validator_1.IsEnum)(['attack', 'skill', 'item', 'defend', 'escape']),
    __metadata("design:type", String)
], BattleActionDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '技能ID（type=skill时必填）', required: false, example: 'thunder_strike' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BattleActionDto.prototype, "skillId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '目标ID', required: false, example: 'enemy1' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BattleActionDto.prototype, "targetId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '物品ID（type=item时必填）', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BattleActionDto.prototype, "itemId", void 0);
//# sourceMappingURL=battle-action.dto.js.map