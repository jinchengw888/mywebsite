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
exports.InstanceSchema = exports.Instance = void 0;
const mongoose_1 = require("@nestjs/mongoose");
let Instance = class Instance {
};
exports.Instance = Instance;
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], Instance.prototype, "instanceId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], Instance.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, enum: ['solo', 'team', 'raid'] }),
    __metadata("design:type", String)
], Instance.prototype, "type", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], Instance.prototype, "levelReq", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], Instance.prototype, "staminaCost", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], Instance.prototype, "rewardsTableId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], Instance.prototype, "dailyLimit", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 1, enum: [1, 2, 3, 4, 5] }),
    __metadata("design:type", Number)
], Instance.prototype, "difficulty", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Number)
], Instance.prototype, "recommendedPower", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [Object], required: true }),
    __metadata("design:type", Array)
], Instance.prototype, "enemies", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Object }),
    __metadata("design:type", Object)
], Instance.prototype, "pity", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Instance.prototype, "description", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Instance.prototype, "icon", void 0);
exports.Instance = Instance = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], Instance);
exports.InstanceSchema = mongoose_1.SchemaFactory.createForClass(Instance);
exports.InstanceSchema.index({ instanceId: 1 }, { unique: true });
exports.InstanceSchema.index({ type: 1 });
exports.InstanceSchema.index({ levelReq: 1 });
//# sourceMappingURL=instance.schema.js.map