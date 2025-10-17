"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.seed = seed;
const core_1 = require("@nestjs/core");
const app_module_1 = require("../app.module");
const bcrypt = __importStar(require("bcrypt"));
const mongoose_1 = require("@nestjs/mongoose");
async function seed() {
    const app = await core_1.NestFactory.createApplicationContext(app_module_1.AppModule);
    try {
        console.log('🌱 开始种子数据初始化...');
        const UserModel = app.get((0, mongoose_1.getModelToken)('User'));
        const CharacterModel = app.get((0, mongoose_1.getModelToken)('Character'));
        const PetModel = app.get((0, mongoose_1.getModelToken)('Pet'));
        const InventoryModel = app.get((0, mongoose_1.getModelToken)('Inventory'));
        const ItemModel = app.get((0, mongoose_1.getModelToken)('Item'));
        const EquipmentModel = app.get((0, mongoose_1.getModelToken)('Equipment'));
        const QuestModel = app.get((0, mongoose_1.getModelToken)('Quest'));
        const InstanceModel = app.get((0, mongoose_1.getModelToken)('Instance'));
        console.log('📝 创建管理员账号...');
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash('Admin123456!', salt);
        const admin = await UserModel.create({
            email: 'admin@immortal-realm.com',
            passwordHash,
            salt,
            role: 'admin',
            banned: false,
        });
        console.log('✅ 管理员账号创建成功:', admin.email);
        console.log('📝 创建测试账号...');
        const testSalt = await bcrypt.genSalt(10);
        const testPasswordHash = await bcrypt.hash('Test123456!', testSalt);
        const testUser = await UserModel.create({
            email: 'test@immortal-realm.com',
            passwordHash: testPasswordHash,
            salt: testSalt,
            role: 'player',
        });
        console.log('✅ 测试账号创建成功:', testUser.email);
        console.log('📝 创建测试角色...');
        const testCharacter = await CharacterModel.create({
            userId: testUser._id.toString(),
            name: '测试仙灵',
            sect: 'tianxuan',
            level: 10,
            exp: 0,
            hp: 230,
            maxHp: 230,
            mp: 308,
            maxMp: 308,
            atk: 43,
            def: 38,
            matk: 62,
            mdef: 42.5,
            spd: 67.5,
            crit: 7.7,
            hitRate: 0,
            resistCtrl: 0,
            luck: 5,
            coins: 5000,
            gems: 500,
            stamina: 120,
            maxStamina: 120,
            lastStaminaRecover: new Date(),
            lastDailyReset: new Date(),
            learnedSkills: ['thunder_strike', 'chain_lightning'],
            skillPoints: 2,
            equipment: {},
            inventory: [],
            pets: [],
            dailyProgress: {
                ghostHunt: 0,
                patrol: 0,
                dungeons: {},
            },
            friends: [],
            totalBattles: 0,
            wins: 0,
            losses: 0,
        });
        console.log('✅ 测试角色创建成功:', testCharacter.name);
        console.log('📝 创建测试宠物...');
        const testPet = await PetModel.create({
            ownerId: testCharacter._id.toString(),
            templateId: 'spirit_fox',
            name: '小灵狐',
            level: 10,
            exp: 0,
            hp: 130,
            maxHp: 130,
            atk: 35,
            def: 27,
            matk: 33,
            mdef: 27,
            spd: 90,
            aptitude: {
                hp: 75,
                atk: 65,
                def: 55,
                matk: 60,
                mdef: 50,
                spd: 85,
            },
            skills: ['quick_attack', 'dodge'],
            rarity: 'common',
            type: 'speed',
            totalBattles: 0,
        });
        console.log('✅ 测试宠物创建成功:', testPet.name);
        await CharacterModel.updateOne({ _id: testCharacter._id }, {
            $push: { pets: testPet._id.toString() },
            $set: { activePet: testPet._id.toString() }
        });
        console.log('📝 创建背包...');
        await InventoryModel.create({
            ownerId: testCharacter._id.toString(),
            items: [
                { itemId: 'hp_potion_small', quantity: 10 },
                { itemId: 'mp_potion_small', quantity: 10 },
                { itemId: 'capture_net_basic', quantity: 5 },
                { itemId: 'enhance_stone', quantity: 20 },
            ],
            equips: [],
            capacity: 100,
            equipCapacity: 50,
        });
        console.log('✅ 背包创建成功');
        console.log('📝 导入物品数据...');
        const itemsData = require('../../data/items.json');
        for (const item of itemsData.items) {
            await ItemModel.create(item);
        }
        console.log(`✅ 导入 ${itemsData.items.length} 个物品`);
        console.log('📝 导入装备数据...');
        for (const equip of itemsData.equipment) {
            await EquipmentModel.create(equip);
        }
        console.log(`✅ 导入 ${itemsData.equipment.length} 件装备`);
        console.log('📝 创建日常任务...');
        await QuestModel.create({
            questId: 'daily_ghost_hunt',
            name: '捉鬼任务',
            type: 'daily',
            description: '消灭作乱的妖鬼，维护人间安宁',
            steps: [
                {
                    stepId: 'kill_ghosts',
                    description: '击败妖鬼',
                    type: 'battle',
                    target: 'ghost',
                    count: 1,
                },
            ],
            rewards: {
                exp: 500,
                coins: 200,
                items: [{ itemId: 'hp_potion_small', quantity: 2 }],
            },
            repeatable: true,
            limitPerDay: 10,
            levelReq: 1,
            icon: '👻',
        });
        await QuestModel.create({
            questId: 'daily_patrol',
            name: '巡逻任务',
            type: 'daily',
            description: '巡视各地，保护百姓平安',
            steps: [
                {
                    stepId: 'patrol_complete',
                    description: '完成巡逻',
                    type: 'battle',
                    target: 'patrol',
                    count: 1,
                },
            ],
            rewards: {
                exp: 300,
                coins: 150,
                items: [{ itemId: 'enhance_stone', quantity: 1 }],
            },
            repeatable: true,
            limitPerDay: 5,
            levelReq: 1,
            icon: '🗺️',
        });
        console.log('✅ 日常任务创建成功');
        console.log('📝 创建副本...');
        await InstanceModel.create({
            instanceId: 'dungeon_demon_cave',
            name: '妖魔洞窟',
            type: 'solo',
            levelReq: 15,
            staminaCost: 10,
            rewardsTableId: 'demon_cave_rewards',
            dailyLimit: 5,
            difficulty: 2,
            recommendedPower: 500,
            enemies: [
                { templateId: 'slime', level: 15, count: 2 },
                { templateId: 'wolf', level: 16, count: 1 },
            ],
            pity: {
                enabled: true,
                counter: 10,
                guaranteedRarity: 'rare',
            },
            description: '妖魔聚集的洞窟，危险重重',
            icon: '🕳️',
        });
        console.log('✅ 副本创建成功');
        console.log('📝 创建示例战斗日志...');
        const BattleLogModel = app.get((0, mongoose_1.getModelToken)('BattleLog'));
        await BattleLogModel.create({
            battleId: 'battle_example_001',
            participants: [testCharacter._id.toString()],
            battleType: 'daily',
            seed: 12345,
            turns: [
                {
                    round: 1,
                    actions: [
                        {
                            actorId: 'player1',
                            type: 'skill',
                            skillId: 'thunder_strike',
                            targetId: 'enemy1',
                            damage: 45,
                        },
                        {
                            actorId: 'enemy1',
                            type: 'attack',
                            targetId: 'player1',
                            damage: 12,
                        },
                    ],
                },
                {
                    round: 2,
                    actions: [
                        {
                            actorId: 'player1',
                            type: 'attack',
                            targetId: 'enemy1',
                            damage: 38,
                        },
                    ],
                },
            ],
            drops: [
                { itemId: 'hp_potion_small', quantity: 2, rarity: 'common' },
                { itemId: 'enhance_stone', quantity: 1, rarity: 'common' },
            ],
            result: 'victory',
            rewards: {
                exp: 500,
                coins: 200,
                items: [
                    { itemId: 'hp_potion_small', quantity: 2 },
                    { itemId: 'enhance_stone', quantity: 1 },
                ],
            },
            duration: 45,
            totalRounds: 2,
        });
        console.log('✅ 示例战斗日志创建成功');
        console.log('\n🎉 种子数据初始化完成！');
        console.log('\n📋 测试账号信息:');
        console.log('   邮箱: test@immortal-realm.com');
        console.log('   密码: Test123456!');
        console.log('   角色: 测试仙灵 (Lv.10 天玄宗)');
        console.log('   宠物: 小灵狐 (Lv.10)');
        console.log('\n📋 管理员账号:');
        console.log('   邮箱: admin@immortal-realm.com');
        console.log('   密码: Admin123456!');
    }
    catch (error) {
        console.error('❌ 种子数据初始化失败:', error);
        throw error;
    }
    finally {
        await app.close();
    }
}
if (require.main === module) {
    seed()
        .then(() => {
        console.log('✅ 种子脚本执行成功');
        process.exit(0);
    })
        .catch((error) => {
        console.error('❌ 种子脚本执行失败:', error);
        process.exit(1);
    });
}
//# sourceMappingURL=seed.js.map