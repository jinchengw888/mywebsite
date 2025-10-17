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
exports.BattleLogSchema = exports.BattleLog = void 0;
const mongoose_1 = require("@nestjs/mongoose");
let BattleLog = class BattleLog {
};
exports.BattleLog = BattleLog;
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], BattleLog.prototype, "battleId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], required: true }),
    __metadata("design:type", Array)
], BattleLog.prototype, "participants", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, enum: ['daily', 'dungeon', 'pvp', 'boss'] }),
    __metadata("design:type", String)
], BattleLog.prototype, "battleType", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], BattleLog.prototype, "seed", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [Object], default: [] }),
    __metadata("design:type", Array)
], BattleLog.prototype, "turns", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [Object], default: [] }),
    __metadata("design:type", Array)
], BattleLog.prototype, "drops", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, enum: ['victory', 'defeat', 'escape'] }),
    __metadata("design:type", String)
], BattleLog.prototype, "result", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Object }),
    __metadata("design:type", Object)
], BattleLog.prototype, "rewards", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Number)
], BattleLog.prototype, "duration", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Number)
], BattleLog.prototype, "totalRounds", void 0);
exports.BattleLog = BattleLog = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], BattleLog);
exports.BattleLogSchema = mongoose_1.SchemaFactory.createForClass(BattleLog);
exports.BattleLogSchema.index({ battleId: 1 });
exports.BattleLogSchema.index({ participants: 1 });
exports.BattleLogSchema.index({ createdAt: -1 });
exports.BattleLogSchema.index({ battleType: 1 });
//# sourceMappingURL=battle-log.schema.js.map