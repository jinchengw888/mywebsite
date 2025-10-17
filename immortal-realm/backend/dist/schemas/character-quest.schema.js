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
exports.CharacterQuestSchema = exports.CharacterQuest = void 0;
const mongoose_1 = require("@nestjs/mongoose");
let CharacterQuest = class CharacterQuest {
};
exports.CharacterQuest = CharacterQuest;
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], CharacterQuest.prototype, "characterId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], CharacterQuest.prototype, "questId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, enum: ['active', 'completed', 'failed', 'abandoned'] }),
    __metadata("design:type", String)
], CharacterQuest.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [Object], default: [] }),
    __metadata("design:type", Array)
], CharacterQuest.prototype, "progress", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], CharacterQuest.prototype, "todayCount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Date }),
    __metadata("design:type", Date)
], CharacterQuest.prototype, "acceptedAt", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Date }),
    __metadata("design:type", Date)
], CharacterQuest.prototype, "completedAt", void 0);
exports.CharacterQuest = CharacterQuest = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], CharacterQuest);
exports.CharacterQuestSchema = mongoose_1.SchemaFactory.createForClass(CharacterQuest);
exports.CharacterQuestSchema.index({ characterId: 1, questId: 1 }, { unique: true });
exports.CharacterQuestSchema.index({ characterId: 1, status: 1 });
exports.CharacterQuestSchema.index({ completedAt: -1 });
//# sourceMappingURL=character-quest.schema.js.map