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
exports.CreateCharacterDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class CreateCharacterDto {
}
exports.CreateCharacterDto = CreateCharacterDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '角色名称',
        example: '我的仙灵',
        minLength: 2,
        maxLength: 12
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(2, { message: '角色名至少2个字符' }),
    (0, class_validator_1.MaxLength)(12, { message: '角色名最多12个字符' }),
    __metadata("design:type", String)
], CreateCharacterDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '门派ID',
        enum: ['tianxuan', 'jianxin', 'lingyin', 'youming'],
        example: 'tianxuan'
    }),
    (0, class_validator_1.IsEnum)(['tianxuan', 'jianxin', 'lingyin', 'youming'], { message: '无效的门派' }),
    __metadata("design:type", String)
], CreateCharacterDto.prototype, "sect", void 0);
//# sourceMappingURL=create-character.dto.js.map