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
exports.CharacterSchema = exports.Character = void 0;
const mongoose_1 = require("@nestjs/mongoose");
let Character = class Character {
};
exports.Character = Character;
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], Character.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], Character.prototype, "userId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, enum: ['mortal', 'celestial', 'demon'] }),
    __metadata("design:type", String)
], Character.prototype, "race", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, enum: ['male', 'female'] }),
    __metadata("design:type", String)
], Character.prototype, "gender", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, enum: ['tianxuan', 'jianxin', 'lingyin', 'youming', 'wudang', 'shaolin', 'emei', 'tangmen', 'beggars'] }),
    __metadata("design:type", String)
], Character.prototype, "sect", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        required: true,
        type: Object
    }),
    __metadata("design:type", Object)
], Character.prototype, "appearance", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: 1 }),
    __metadata("design:type", Number)
], Character.prototype, "level", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: 0 }),
    __metadata("design:type", Number)
], Character.prototype, "exp", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], Character.prototype, "hp", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], Character.prototype, "maxHp", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], Character.prototype, "mp", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], Character.prototype, "maxMp", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], Character.prototype, "atk", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], Character.prototype, "def", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], Character.prototype, "matk", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], Character.prototype, "mdef", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], Character.prototype, "spd", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: 5 }),
    __metadata("design:type", Number)
], Character.prototype, "crit", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: 0 }),
    __metadata("design:type", Number)
], Character.prototype, "hitRate", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: 0 }),
    __metadata("design:type", Number)
], Character.prototype, "resistCtrl", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: 0 }),
    __metadata("design:type", Number)
], Character.prototype, "luck", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: 0 }),
    __metadata("design:type", Number)
], Character.prototype, "rage", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: 100 }),
    __metadata("design:type", Number)
], Character.prototype, "maxRage", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: 1000 }),
    __metadata("design:type", Number)
], Character.prototype, "coins", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: 100 }),
    __metadata("design:type", Number)
], Character.prototype, "gems", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: 120 }),
    __metadata("design:type", Number)
], Character.prototype, "stamina", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: 120 }),
    __metadata("design:type", Number)
], Character.prototype, "maxStamina", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Date }),
    __metadata("design:type", Date)
], Character.prototype, "lastStaminaRecover", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Date }),
    __metadata("design:type", Date)
], Character.prototype, "lastDailyReset", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], default: [] }),
    __metadata("design:type", Array)
], Character.prototype, "learnedSkills", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], Character.prototype, "skillPoints", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Object, default: {} }),
    __metadata("design:type", Object)
], Character.prototype, "equipment", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String }),
    __metadata("design:type", String)
], Character.prototype, "weaponType", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [Object], default: [] }),
    __metadata("design:type", Array)
], Character.prototype, "inventory", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], default: [] }),
    __metadata("design:type", Array)
], Character.prototype, "pets", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String }),
    __metadata("design:type", String)
], Character.prototype, "activePet", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], default: [] }),
    __metadata("design:type", Array)
], Character.prototype, "mounts", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String }),
    __metadata("design:type", String)
], Character.prototype, "activeMount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Object, default: {} }),
    __metadata("design:type", Object)
], Character.prototype, "dailyProgress", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Object, default: { mapId: 'main_city', x: 0, y: 0 } }),
    __metadata("design:type", Object)
], Character.prototype, "position", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'sky' }),
    __metadata("design:type", String)
], Character.prototype, "formation", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], default: [] }),
    __metadata("design:type", Array)
], Character.prototype, "friends", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String }),
    __metadata("design:type", String)
], Character.prototype, "guildId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], Character.prototype, "totalBattles", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], Character.prototype, "wins", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], Character.prototype, "losses", void 0);
exports.Character = Character = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], Character);
exports.CharacterSchema = mongoose_1.SchemaFactory.createForClass(Character);
exports.CharacterSchema.index({ userId: 1 });
exports.CharacterSchema.index({ name: 1 }, { unique: true });
exports.CharacterSchema.index({ level: -1 });
//# sourceMappingURL=character.schema.js.map