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
exports.EquipmentSchema = exports.Equipment = void 0;
const mongoose_1 = require("@nestjs/mongoose");
let Equipment = class Equipment {
};
exports.Equipment = Equipment;
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], Equipment.prototype, "equipId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], Equipment.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, enum: ['weapon', 'armor', 'helmet', 'boots', 'necklace', 'ring', 'pants', 'accessory'] }),
    __metadata("design:type", String)
], Equipment.prototype, "slot", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, enum: ['weapon', 'armor', 'helmet', 'boots', 'necklace', 'ring', 'pants', 'accessory'] }),
    __metadata("design:type", String)
], Equipment.prototype, "type", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, enum: ['common', 'excellent', 'rare', 'epic', 'legendary', 'uncommon'] }),
    __metadata("design:type", String)
], Equipment.prototype, "rarity", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], Equipment.prototype, "level", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Equipment.prototype, "ownerId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Object, default: {} }),
    __metadata("design:type", Object)
], Equipment.prototype, "baseStats", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Object, default: {} }),
    __metadata("design:type", Object)
], Equipment.prototype, "stats", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Object, required: true }),
    __metadata("design:type", Object)
], Equipment.prototype, "mainStat", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [Object], default: [] }),
    __metadata("design:type", Array)
], Equipment.prototype, "subStats", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0, min: 0, max: 15 }),
    __metadata("design:type", Number)
], Equipment.prototype, "enhanceLevel", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 15 }),
    __metadata("design:type", Number)
], Equipment.prototype, "maxEnhanceLevel", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], Equipment.prototype, "gemSlots", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], default: [] }),
    __metadata("design:type", Array)
], Equipment.prototype, "gems", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: true }),
    __metadata("design:type", Boolean)
], Equipment.prototype, "bound", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Equipment.prototype, "bindTo", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: false }),
    __metadata("design:type", Boolean)
], Equipment.prototype, "locked", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Equipment.prototype, "icon", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Equipment.prototype, "description", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], Equipment.prototype, "price", void 0);
exports.Equipment = Equipment = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], Equipment);
exports.EquipmentSchema = mongoose_1.SchemaFactory.createForClass(Equipment);
exports.EquipmentSchema.index({ equipId: 1 });
exports.EquipmentSchema.index({ bindTo: 1 });
exports.EquipmentSchema.index({ slot: 1 });
exports.EquipmentSchema.index({ rarity: 1 });
//# sourceMappingURL=equipment.schema.js.map