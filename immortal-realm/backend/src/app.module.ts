import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';

// Schemas
import { User, UserSchema } from './schemas/user.schema';
import { Character, CharacterSchema } from './schemas/character.schema';
import { Pet, PetSchema } from './schemas/pet.schema';
import { Item, ItemSchema } from './schemas/item.schema';
import { Equipment, EquipmentSchema } from './schemas/equipment.schema';
import { Inventory, InventorySchema } from './schemas/inventory.schema';
import { BattleLog, BattleLogSchema } from './schemas/battle-log.schema';
import { Instance, InstanceSchema } from './schemas/instance.schema';
import { Quest, QuestSchema } from './schemas/quest.schema';
import { CharacterQuest, CharacterQuestSchema } from './schemas/character-quest.schema';
import { AuditLog, AuditLogSchema } from './schemas/audit-log.schema';
import { PityCounter, PityCounterSchema } from './schemas/pity-counter.schema';

// Modules
import { RedisModule } from './modules/redis/redis.module';
import { LevelModule } from './modules/level/level.module';
import { SkillModule } from './modules/skill/skill.module';
import { ShopModule } from './modules/shop/shop.module';
import { SocialModule } from './modules/social/social.module';
import { PetModule } from './modules/pet/pet.module';
import { QuestModule } from './modules/quest/quest.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { ExorcismModule } from './modules/exorcism/exorcism.module';
import { EncounterModule } from './modules/encounter/encounter.module';
import { EquipmentModule } from './modules/equipment/equipment.module';
import { DailyModule } from './modules/daily/daily.module';

// Controllers
import { AuthController } from './modules/auth/auth.controller';
import { CharacterController } from './modules/character/character.controller';
import { BattleController } from './modules/battle/battle.controller';
import { StaminaController } from './modules/stamina/stamina.controller';
import { DataController } from './modules/data/data.controller';

// Services
import { AuthService } from './modules/auth/auth.service';
import { CharacterService } from './modules/character/character.service';
import { BattleService } from './modules/battle/battle.service';
import { StaminaService } from './modules/stamina/stamina.service';
import { LootService } from './modules/loot/loot.service';

// Guards & Interceptors
import { JwtStrategy } from './modules/auth/strategies/jwt.strategy';
import { RateLimitGuard } from './common/guards/rate-limit.guard';
import { AuditInterceptor } from './common/interceptors/audit.interceptor';

@Module({
  imports: [
    // 配置模块
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // MongoDB
    MongooseModule.forRoot(
      process.env.MONGODB_URI || 'mongodb://admin:immortal2024@localhost:27017/immortal_realm?authSource=admin',
    ),

    // Mongoose Models
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Character.name, schema: CharacterSchema },
      { name: Pet.name, schema: PetSchema },
      { name: Item.name, schema: ItemSchema },
      { name: Equipment.name, schema: EquipmentSchema },
      { name: Inventory.name, schema: InventorySchema },
      { name: BattleLog.name, schema: BattleLogSchema },
      { name: Instance.name, schema: InstanceSchema },
      { name: Quest.name, schema: QuestSchema },
      { name: CharacterQuest.name, schema: CharacterQuestSchema },
      { name: AuditLog.name, schema: AuditLogSchema },
      { name: PityCounter.name, schema: PityCounterSchema },
    ]),

    // JWT
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'immortal-realm-secret-key-2024',
      signOptions: { expiresIn: '15m' },
    }),

    // Feature Modules
    RedisModule,
    LevelModule,
    SkillModule,
    ShopModule,
    SocialModule,
    PetModule,
    QuestModule,
    InventoryModule,
    ExorcismModule,
    EncounterModule,
    EquipmentModule,
    DailyModule,
  ],

  controllers: [
    AuthController,
    CharacterController,
    BattleController,
    StaminaController,
    DataController,
  ],

  providers: [
    // Services
    AuthService,
    CharacterService,
    BattleService,
    StaminaService,
    LootService,

    // Strategies
    JwtStrategy,

    // Global Guards
    {
      provide: APP_GUARD,
      useClass: RateLimitGuard,
    },

    // Global Interceptors
    {
      provide: APP_INTERCEPTOR,
      useClass: AuditInterceptor,
    },
  ],
})
export class AppModule {}
