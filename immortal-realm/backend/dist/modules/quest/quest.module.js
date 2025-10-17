"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QuestModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const quest_controller_1 = require("./quest.controller");
const quest_service_1 = require("./quest.service");
const character_quest_schema_1 = require("../../schemas/character-quest.schema");
const character_schema_1 = require("../../schemas/character.schema");
const item_schema_1 = require("../../schemas/item.schema");
const audit_log_schema_1 = require("../../schemas/audit-log.schema");
let QuestModule = class QuestModule {
};
exports.QuestModule = QuestModule;
exports.QuestModule = QuestModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: character_quest_schema_1.CharacterQuest.name, schema: character_quest_schema_1.CharacterQuestSchema },
                { name: character_schema_1.Character.name, schema: character_schema_1.CharacterSchema },
                { name: item_schema_1.Item.name, schema: item_schema_1.ItemSchema },
                { name: audit_log_schema_1.AuditLog.name, schema: audit_log_schema_1.AuditLogSchema },
            ]),
        ],
        controllers: [quest_controller_1.QuestController],
        providers: [quest_service_1.QuestService],
        exports: [quest_service_1.QuestService],
    })
], QuestModule);
//# sourceMappingURL=quest.module.js.map