"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExorcismModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const exorcism_controller_1 = require("./exorcism.controller");
const exorcism_service_1 = require("../../services/exorcism.service");
const encounter_service_1 = require("../../services/encounter.service");
const exorcism_schema_1 = require("../../schemas/exorcism.schema");
const character_schema_1 = require("../../schemas/character.schema");
let ExorcismModule = class ExorcismModule {
};
exports.ExorcismModule = ExorcismModule;
exports.ExorcismModule = ExorcismModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: exorcism_schema_1.Exorcism.name, schema: exorcism_schema_1.ExorcismSchema },
                { name: character_schema_1.Character.name, schema: character_schema_1.CharacterSchema },
            ]),
        ],
        controllers: [exorcism_controller_1.ExorcismController],
        providers: [exorcism_service_1.ExorcismService, encounter_service_1.EncounterService],
        exports: [exorcism_service_1.ExorcismService],
    })
], ExorcismModule);
//# sourceMappingURL=exorcism.module.js.map