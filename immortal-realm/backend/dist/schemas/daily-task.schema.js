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
exports.DailyTaskSchema = exports.DailyTask = void 0;
const mongoose_1 = require("@nestjs/mongoose");
let DailyTask = class DailyTask {
};
exports.DailyTask = DailyTask;
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], DailyTask.prototype, "characterId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], DailyTask.prototype, "date", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: 0 }),
    __metadata("design:type", Number)
], DailyTask.prototype, "wildKills", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: false }),
    __metadata("design:type", Boolean)
], DailyTask.prototype, "wildKillsRewarded", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Object, default: {} }),
    __metadata("design:type", Object)
], DailyTask.prototype, "rewards", void 0);
exports.DailyTask = DailyTask = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], DailyTask);
exports.DailyTaskSchema = mongoose_1.SchemaFactory.createForClass(DailyTask);
exports.DailyTaskSchema.index({ characterId: 1, date: 1 }, { unique: true });
//# sourceMappingURL=daily-task.schema.js.map