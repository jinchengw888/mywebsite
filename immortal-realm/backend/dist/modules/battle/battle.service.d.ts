import { Model } from 'mongoose';
import { BattleUnit } from '../../battle/battle.engine';
import { CharacterDocument } from '../../schemas/character.schema';
import { PetDocument } from '../../schemas/pet.schema';
import { BattleLogDocument } from '../../schemas/battle-log.schema';
import { InstanceDocument } from '../../schemas/instance.schema';
import { SimulateBattleDto, BattleActionDto } from './dto';
import { StaminaService } from '../stamina/stamina.service';
import { LootService } from '../loot/loot.service';
export declare class BattleService {
    private characterModel;
    private petModel;
    private battleLogModel;
    private instanceModel;
    private staminaService;
    private lootService;
    private activeBattles;
    private sectData;
    constructor(characterModel: Model<CharacterDocument>, petModel: Model<PetDocument>, battleLogModel: Model<BattleLogDocument>, instanceModel: Model<InstanceDocument>, staminaService: StaminaService, lootService: LootService);
    simulate(dto: SimulateBattleDto, userId: string): Promise<{
        success: boolean;
        battleId: string;
        result: {
            winner: "ally" | "enemy";
            isFinished: boolean;
            totalRounds: number;
            duration: number;
        };
        finalState: {
            allyTeam: BattleUnit[];
            enemyTeam: BattleUnit[];
        };
        battleLog: import("../../battle/battle.engine").BattleLog[];
        statistics: {
            totalDamageDealt: number;
            totalDamageTaken: number;
            skillsUsed: number;
            criticalHits: number;
            roundsCompleted: number;
        };
    }>;
    startInstance(instanceId: string, userId: string): Promise<{
        success: boolean;
        battleId: string;
        instance: {
            id: string;
            name: string;
            difficulty: number;
        };
        allyTeam: {
            id: string;
            name: string;
            hp: number;
            maxHp: number;
            mp: number;
            maxMp: number;
        }[];
        enemyTeam: {
            id: string;
            name: string;
            hp: number;
            maxHp: number;
        }[];
    }>;
    submitAction(battleId: string, dto: BattleActionDto, userId: string): Promise<{
        success: boolean;
        round: number;
        logs: import("../../battle/battle.engine").BattleLog[];
        allyTeam: BattleUnit[];
        enemyTeam: BattleUnit[];
        isFinished: boolean;
        winner: "ally" | "enemy";
    }>;
    getBattleState(battleId: string, userId: string): Promise<{
        success: boolean;
        battleId: string;
        round: number;
        allyTeam: BattleUnit[];
        enemyTeam: BattleUnit[];
        logs: import("../../battle/battle.engine").BattleLog[];
        isFinished: boolean;
        winner: "ally" | "enemy";
    }>;
    finishBattle(battleId: string, userId: string): Promise<{
        success: boolean;
        result: string;
        rewards: {
            exp: number;
            coins: number;
            items: any[];
            pity: {
                before: number;
                after: number;
                triggered: boolean;
            };
        };
        pity: {
            before: number;
            after: number;
            triggered: boolean;
        };
        statistics: {
            totalDamageDealt: number;
            totalDamageTaken: number;
            skillsUsed: number;
            criticalHits: number;
            roundsCompleted: number;
        };
        duration: number;
    }>;
    private buildPlayerTeam;
    private buildEnemyTeam;
    private calculateRewards;
    private grantRewards;
    private saveBattleLog;
    private calculateStatistics;
    private getCharacterByUserId;
}
