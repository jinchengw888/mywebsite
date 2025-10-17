import { SkillService } from './skill.service';
export declare class SkillController {
    private readonly skillService;
    constructor(skillService: SkillService);
    getAllSkills(): {
        success: boolean;
        data: Record<string, import("./skill.service").SkillData[]>;
    };
    getAvailableSkills(characterId: string): Promise<{
        success: boolean;
        data: {
            skills: import("./skill.service").SkillData[];
            total: number;
        };
    }>;
    getLearnedSkills(characterId: string): Promise<{
        success: boolean;
        data: {
            skills: import("./skill.service").SkillData[];
            total: number;
        };
    }>;
    learnSkill(characterId: string, body: {
        skillId: string;
    }): Promise<{
        success: boolean;
        message: string;
        data: {
            character: {
                id: unknown;
                name: string;
                skillPoints: number;
                learnedSkills: string[];
            };
        };
    }>;
    resetSkills(characterId: string): Promise<{
        success: boolean;
        message: string;
        data: {
            character: {
                id: unknown;
                name: string;
                skillPoints: number;
                learnedSkills: string[];
                gems: number;
            };
        };
    }>;
}
