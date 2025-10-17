"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const mongoose_1 = require("@nestjs/mongoose");
const jwt_1 = require("@nestjs/jwt");
const passport_1 = require("@nestjs/passport");
const core_1 = require("@nestjs/core");
const user_schema_1 = require("./schemas/user.schema");
const character_schema_1 = require("./schemas/character.schema");
const pet_schema_1 = require("./schemas/pet.schema");
const item_schema_1 = require("./schemas/item.schema");
const equipment_schema_1 = require("./schemas/equipment.schema");
const inventory_schema_1 = require("./schemas/inventory.schema");
const battle_log_schema_1 = require("./schemas/battle-log.schema");
const instance_schema_1 = require("./schemas/instance.schema");
const quest_schema_1 = require("./schemas/quest.schema");
const character_quest_schema_1 = require("./schemas/character-quest.schema");
const audit_log_schema_1 = require("./schemas/audit-log.schema");
const pity_counter_schema_1 = require("./schemas/pity-counter.schema");
const redis_module_1 = require("./modules/redis/redis.module");
const level_module_1 = require("./modules/level/level.module");
const skill_module_1 = require("./modules/skill/skill.module");
const shop_module_1 = require("./modules/shop/shop.module");
const social_module_1 = require("./modules/social/social.module");
const pet_module_1 = require("./modules/pet/pet.module");
const quest_module_1 = require("./modules/quest/quest.module");
const inventory_module_1 = require("./modules/inventory/inventory.module");
const exorcism_module_1 = require("./modules/exorcism/exorcism.module");
const encounter_module_1 = require("./modules/encounter/encounter.module");
const equipment_module_1 = require("./modules/equipment/equipment.module");
const daily_module_1 = require("./modules/daily/daily.module");
const auth_controller_1 = require("./modules/auth/auth.controller");
const character_controller_1 = require("./modules/character/character.controller");
const battle_controller_1 = require("./modules/battle/battle.controller");
const stamina_controller_1 = require("./modules/stamina/stamina.controller");
const data_controller_1 = require("./modules/data/data.controller");
const auth_service_1 = require("./modules/auth/auth.service");
const character_service_1 = require("./modules/character/character.service");
const battle_service_1 = require("./modules/battle/battle.service");
const stamina_service_1 = require("./modules/stamina/stamina.service");
const loot_service_1 = require("./modules/loot/loot.service");
const jwt_strategy_1 = require("./modules/auth/strategies/jwt.strategy");
const rate_limit_guard_1 = require("./common/guards/rate-limit.guard");
const audit_interceptor_1 = require("./common/interceptors/audit.interceptor");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env',
            }),
            mongoose_1.MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://admin:immortal2024@localhost:27017/immortal_realm?authSource=admin'),
            mongoose_1.MongooseModule.forFeature([
                { name: user_schema_1.User.name, schema: user_schema_1.UserSchema },
                { name: character_schema_1.Character.name, schema: character_schema_1.CharacterSchema },
                { name: pet_schema_1.Pet.name, schema: pet_schema_1.PetSchema },
                { name: item_schema_1.Item.name, schema: item_schema_1.ItemSchema },
                { name: equipment_schema_1.Equipment.name, schema: equipment_schema_1.EquipmentSchema },
                { name: inventory_schema_1.Inventory.name, schema: inventory_schema_1.InventorySchema },
                { name: battle_log_schema_1.BattleLog.name, schema: battle_log_schema_1.BattleLogSchema },
                { name: instance_schema_1.Instance.name, schema: instance_schema_1.InstanceSchema },
                { name: quest_schema_1.Quest.name, schema: quest_schema_1.QuestSchema },
                { name: character_quest_schema_1.CharacterQuest.name, schema: character_quest_schema_1.CharacterQuestSchema },
                { name: audit_log_schema_1.AuditLog.name, schema: audit_log_schema_1.AuditLogSchema },
                { name: pity_counter_schema_1.PityCounter.name, schema: pity_counter_schema_1.PityCounterSchema },
            ]),
            passport_1.PassportModule.register({ defaultStrategy: 'jwt' }),
            jwt_1.JwtModule.register({
                secret: process.env.JWT_SECRET || 'immortal-realm-secret-key-2024',
                signOptions: { expiresIn: '15m' },
            }),
            redis_module_1.RedisModule,
            level_module_1.LevelModule,
            skill_module_1.SkillModule,
            shop_module_1.ShopModule,
            social_module_1.SocialModule,
            pet_module_1.PetModule,
            quest_module_1.QuestModule,
            inventory_module_1.InventoryModule,
            exorcism_module_1.ExorcismModule,
            encounter_module_1.EncounterModule,
            equipment_module_1.EquipmentModule,
            daily_module_1.DailyModule,
        ],
        controllers: [
            auth_controller_1.AuthController,
            character_controller_1.CharacterController,
            battle_controller_1.BattleController,
            stamina_controller_1.StaminaController,
            data_controller_1.DataController,
        ],
        providers: [
            auth_service_1.AuthService,
            character_service_1.CharacterService,
            battle_service_1.BattleService,
            stamina_service_1.StaminaService,
            loot_service_1.LootService,
            jwt_strategy_1.JwtStrategy,
            {
                provide: core_1.APP_GUARD,
                useClass: rate_limit_guard_1.RateLimitGuard,
            },
            {
                provide: core_1.APP_INTERCEPTOR,
                useClass: audit_interceptor_1.AuditInterceptor,
            },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map