"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const battle_engine_1 = require("./battle.engine");
describe('BattleEngine', () => {
    let allyPlayer;
    let allyPet;
    let enemy1;
    let enemy2;
    beforeEach(() => {
        allyPlayer = {
            id: 'player1',
            name: '测试玩家',
            type: 'player',
            side: 'ally',
            hp: 200,
            maxHp: 200,
            mp: 100,
            maxMp: 100,
            atk: 50,
            def: 25,
            matk: 35,
            mdef: 20,
            spd: 45,
            crit: 10,
            isDead: false,
            buffs: [],
            debuffs: [],
            controlResistance: 0,
            skills: [
                {
                    id: 'thunder_strike',
                    name: '雷霆一击',
                    mpCost: 20,
                    type: 'magic_damage',
                    target: 'single',
                    power: 120,
                },
                {
                    id: 'thunder_storm',
                    name: '雷暴术',
                    mpCost: 60,
                    type: 'magic_damage',
                    target: 'all',
                    power: 100,
                },
            ],
        };
        allyPet = {
            id: 'pet1',
            name: '小灵狐',
            type: 'pet',
            side: 'ally',
            hp: 80,
            maxHp: 80,
            mp: 0,
            maxMp: 0,
            atk: 20,
            def: 15,
            matk: 18,
            mdef: 15,
            spd: 60,
            crit: 5,
            isDead: false,
            buffs: [],
            debuffs: [],
            controlResistance: 0,
            skills: [
                {
                    id: 'quick_attack',
                    name: '快速攻击',
                    mpCost: 0,
                    type: 'physical_damage',
                    target: 'single',
                    power: 100,
                },
            ],
        };
        enemy1 = {
            id: 'enemy1',
            name: '史莱姆',
            type: 'enemy',
            side: 'enemy',
            hp: 50,
            maxHp: 50,
            mp: 0,
            maxMp: 0,
            atk: 15,
            def: 10,
            matk: 10,
            mdef: 8,
            spd: 30,
            crit: 2,
            isDead: false,
            buffs: [],
            debuffs: [],
            controlResistance: 0,
            skills: [],
        };
        enemy2 = {
            id: 'enemy2',
            name: '野狼',
            type: 'enemy',
            side: 'enemy',
            hp: 60,
            maxHp: 60,
            mp: 0,
            maxMp: 0,
            atk: 20,
            def: 12,
            matk: 8,
            mdef: 10,
            spd: 35,
            crit: 5,
            isDead: false,
            buffs: [],
            debuffs: [],
            controlResistance: 0,
            skills: [],
        };
    });
    describe('基础战斗', () => {
        it('应该正确初始化战斗', () => {
            const engine = new battle_engine_1.BattleEngine([allyPlayer, allyPet], [enemy1, enemy2]);
            const state = engine.getState();
            expect(state.round).toBe(1);
            expect(state.allyTeam).toHaveLength(2);
            expect(state.enemyTeam).toHaveLength(2);
            expect(state.isFinished).toBe(false);
        });
        it('应该正确执行普通攻击', () => {
            const engine = new battle_engine_1.BattleEngine([allyPlayer], [enemy1]);
            const actions = [
                {
                    actorId: 'player1',
                    type: 'attack',
                    targetId: 'enemy1',
                },
            ];
            const result = engine.executeRound(actions);
            expect(result.success).toBe(true);
            expect(result.enemyTeam[0].hp).toBeLessThan(50);
        });
        it('应该正确执行技能攻击', () => {
            const engine = new battle_engine_1.BattleEngine([allyPlayer], [enemy1]);
            const actions = [
                {
                    actorId: 'player1',
                    type: 'skill',
                    skillId: 'thunder_strike',
                    targetId: 'enemy1',
                },
            ];
            const result = engine.executeRound(actions);
            expect(result.success).toBe(true);
            expect(result.allyTeam[0].mp).toBe(80);
            expect(result.enemyTeam[0].hp).toBeLessThan(50);
        });
        it('应该正确处理群体技能', () => {
            const engine = new battle_engine_1.BattleEngine([allyPlayer], [enemy1, enemy2]);
            const actions = [
                {
                    actorId: 'player1',
                    type: 'skill',
                    skillId: 'thunder_storm',
                    targetId: 'enemy1',
                },
            ];
            const result = engine.executeRound(actions);
            expect(result.success).toBe(true);
            expect(result.enemyTeam[0].hp).toBeLessThan(50);
            expect(result.enemyTeam[1].hp).toBeLessThan(60);
        });
    });
    describe('速度系统', () => {
        it('速度高的单位应该先行动', () => {
            const engine = new battle_engine_1.BattleEngine([allyPlayer, allyPet], [enemy1]);
            const actions = [
                { actorId: 'player1', type: 'attack', targetId: 'enemy1' },
                { actorId: 'pet1', type: 'attack', targetId: 'enemy1' },
            ];
            const result = engine.executeRound(actions);
            const logs = result.logs.filter(l => l.type === 'damage');
            expect(logs.length).toBeGreaterThan(0);
        });
    });
    describe('Buff/Debuff系统', () => {
        it('应该正确应用防御buff', () => {
            const engine = new battle_engine_1.BattleEngine([allyPlayer], [enemy1]);
            const actions = [
                {
                    actorId: 'player1',
                    type: 'defend',
                },
            ];
            const result = engine.executeRound(actions);
            expect(result.allyTeam[0].buffs).toHaveLength(1);
            expect(result.allyTeam[0].buffs[0].type).toBe('def_up');
        });
        it('Buff应该在持续时间后消失', () => {
            const engine = new battle_engine_1.BattleEngine([allyPlayer], [enemy1]);
            engine.executeRound([{ actorId: 'player1', type: 'defend' }]);
            const result = engine.executeRound([{ actorId: 'player1', type: 'attack', targetId: 'enemy1' }]);
            expect(result.allyTeam[0].buffs).toHaveLength(0);
        });
    });
    describe('控制抗性', () => {
        it('被控制后应该增加抗性', () => {
            const controlSkill = {
                id: 'seal',
                name: '封印术',
                mpCost: 35,
                type: 'debuff',
                target: 'single',
                debuff: {
                    type: 'seal',
                    chance: 100,
                    duration: 2,
                },
            };
            allyPlayer.skills.push(controlSkill);
            allyPlayer.mp = 100;
            const engine = new battle_engine_1.BattleEngine([allyPlayer], [enemy1]);
            engine.executeRound([
                { actorId: 'player1', type: 'skill', skillId: 'seal', targetId: 'enemy1' },
            ]);
            const state1 = engine.getState();
            const resistance1 = state1.enemyTeam[0].controlResistance;
            expect(resistance1).toBeGreaterThan(0);
        });
    });
    describe('战斗结束条件', () => {
        it('所有敌人死亡时应该胜利', () => {
            enemy1.hp = 1;
            const engine = new battle_engine_1.BattleEngine([allyPlayer], [enemy1]);
            const result = engine.executeRound([
                { actorId: 'player1', type: 'attack', targetId: 'enemy1' },
            ]);
            expect(result.isFinished).toBe(true);
            expect(result.winner).toBe('ally');
        });
        it('所有队友死亡时应该失败', () => {
            allyPlayer.hp = 1;
            enemy1.atk = 100;
            const engine = new battle_engine_1.BattleEngine([allyPlayer], [enemy1]);
            const result = engine.executeRound([
                { actorId: 'player1', type: 'attack', targetId: 'enemy1' },
            ]);
            expect(result.isFinished).toBe(true);
            expect(result.winner).toBe('enemy');
        });
    });
    describe('伤害计算', () => {
        it('物理伤害应该受防御影响', () => {
            const lowDefEnemy = { ...enemy1, def: 5 };
            const highDefEnemy = { ...enemy1, def: 30 };
            const engine1 = new battle_engine_1.BattleEngine([allyPlayer], [lowDefEnemy]);
            const engine2 = new battle_engine_1.BattleEngine([allyPlayer], [highDefEnemy]);
            const result1 = engine1.executeRound([
                { actorId: 'player1', type: 'attack', targetId: 'enemy1' },
            ]);
            const result2 = engine2.executeRound([
                { actorId: 'player1', type: 'attack', targetId: 'enemy1' },
            ]);
            const damage1 = 50 - result1.enemyTeam[0].hp;
            const damage2 = 50 - result2.enemyTeam[0].hp;
            expect(damage1).toBeGreaterThan(damage2);
        });
        it('法术伤害应该受法术防御影响', () => {
            const lowMdefEnemy = { ...enemy1, mdef: 5 };
            const highMdefEnemy = { ...enemy1, mdef: 25 };
            const engine1 = new battle_engine_1.BattleEngine([allyPlayer], [lowMdefEnemy]);
            const engine2 = new battle_engine_1.BattleEngine([allyPlayer], [highMdefEnemy]);
            const result1 = engine1.executeRound([
                { actorId: 'player1', type: 'skill', skillId: 'thunder_strike', targetId: 'enemy1' },
            ]);
            const result2 = engine2.executeRound([
                { actorId: 'player1', type: 'skill', skillId: 'thunder_strike', targetId: 'enemy1' },
            ]);
            const damage1 = 50 - result1.enemyTeam[0].hp;
            const damage2 = 50 - result2.enemyTeam[0].hp;
            expect(damage1).toBeGreaterThan(damage2);
        });
    });
    describe('MP系统', () => {
        it('MP不足时不应该释放技能', () => {
            allyPlayer.mp = 10;
            const engine = new battle_engine_1.BattleEngine([allyPlayer], [enemy1]);
            const result = engine.executeRound([
                { actorId: 'player1', type: 'skill', skillId: 'thunder_strike', targetId: 'enemy1' },
            ]);
            expect(result.allyTeam[0].mp).toBe(10);
        });
    });
});
//# sourceMappingURL=battle.engine.spec.js.map