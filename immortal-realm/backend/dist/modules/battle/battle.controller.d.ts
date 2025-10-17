import { BattleService } from './battle.service';
import { SimulateBattleDto, BattleActionDto } from './dto';
export declare class BattleController {
    private readonly battleService;
    constructor(battleService: BattleService);
    simulate(dto: SimulateBattleDto, req: any): Promise<{
        success: boolean;
        battleId: string;
        result: {
            winner: "ally" | "enemy";
            isFinished: boolean;
            totalRounds: number;
            duration: number;
        };
        finalState: {
            allyTeam: import("../../battle/battle.engine").BattleUnit[];
            enemyTeam: import("../../battle/battle.engine").BattleUnit[];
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
    startInstance(instanceId: string, req: any): Promise<{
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
    submitAction(battleId: string, dto: BattleActionDto, req: any): Promise<{
        success: boolean;
        round: number;
        logs: import("../../battle/battle.engine").BattleLog[];
        allyTeam: import("../../battle/battle.engine").BattleUnit[];
        enemyTeam: import("../../battle/battle.engine").BattleUnit[];
        isFinished: boolean;
        winner: "ally" | "enemy";
    }>;
    getBattleState(battleId: string, req: any): Promise<{
        success: boolean;
        battleId: string;
        round: number;
        allyTeam: import("../../battle/battle.engine").BattleUnit[];
        enemyTeam: import("../../battle/battle.engine").BattleUnit[];
        logs: import("../../battle/battle.engine").BattleLog[];
        isFinished: boolean;
        winner: "ally" | "enemy";
    }>;
    finishBattle(battleId: string, req: any): Promise<{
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
}
