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
exports.SimulateBattleDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
class BattleUnitDto {
}
__decorate([
    (0, swagger_1.ApiProperty)({ description: '单位ID' }),
    __metadata("design:type", String)
], BattleUnitDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '单位名称' }),
    __metadata("design:type", String)
], BattleUnitDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '单位类型', enum: ['player', 'pet', 'enemy'] }),
    __metadata("design:type", String)
], BattleUnitDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '阵营', enum: ['ally', 'enemy'] }),
    __metadata("design:type", String)
], BattleUnitDto.prototype, "side", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '气血' }),
    __metadata("design:type", Number)
], BattleUnitDto.prototype, "hp", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '最大气血' }),
    __metadata("design:type", Number)
], BattleUnitDto.prototype, "maxHp", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '法力' }),
    __metadata("design:type", Number)
], BattleUnitDto.prototype, "mp", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '最大法力' }),
    __metadata("design:type", Number)
], BattleUnitDto.prototype, "maxMp", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '物理攻击' }),
    __metadata("design:type", Number)
], BattleUnitDto.prototype, "atk", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '物理防御' }),
    __metadata("design:type", Number)
], BattleUnitDto.prototype, "def", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '法术攻击' }),
    __metadata("design:type", Number)
], BattleUnitDto.prototype, "matk", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '法术防御' }),
    __metadata("design:type", Number)
], BattleUnitDto.prototype, "mdef", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '速度' }),
    __metadata("design:type", Number)
], BattleUnitDto.prototype, "spd", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '暴击率' }),
    __metadata("design:type", Number)
], BattleUnitDto.prototype, "crit", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '技能列表', type: [Object] }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], BattleUnitDto.prototype, "skills", void 0);
class SimulateBattleDto {
}
exports.SimulateBattleDto = SimulateBattleDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '我方队伍',
        type: [BattleUnitDto],
        example: [
            {
                id: 'player1',
                name: '测试玩家',
                type: 'player',
                side: 'ally',
                hp: 200,
                maxHp: 200,
                mp: 100,
                maxMp: 100,
                atk: 50,
                def: 25,
                matk: 35,
                mdef: 20,
                spd: 45,
                crit: 10,
                skills: [
                    {
                        id: 'thunder_strike',
                        name: '雷霆一击',
                        mpCost: 20,
                        type: 'magic_damage',
                        target: 'single',
                        power: 120
                    }
                ]
            }
        ]
    }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => BattleUnitDto),
    __metadata("design:type", Array)
], SimulateBattleDto.prototype, "allyTeam", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '敌方队伍',
        type: [BattleUnitDto],
        example: [
            {
                id: 'enemy1',
                name: '史莱姆',
                type: 'enemy',
                side: 'enemy',
                hp: 50,
                maxHp: 50,
                mp: 0,
                maxMp: 0,
                atk: 15,
                def: 10,
                matk: 10,
                mdef: 8,
                spd: 30,
                crit: 2,
                skills: []
            }
        ]
    }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => BattleUnitDto),
    __metadata("design:type", Array)
], SimulateBattleDto.prototype, "enemyTeam", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: '玩家指令（可选，用于自动战斗测试）',
        required: false,
        type: [Object]
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    __metadata("design:type", Array)
], SimulateBattleDto.prototype, "actions", void 0);
//# sourceMappingURL=simulate-battle.dto.js.map