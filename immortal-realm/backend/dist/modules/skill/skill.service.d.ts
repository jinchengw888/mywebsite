import { Model } from 'mongoose';
import { CharacterDocument } from '../../schemas/character.schema';
export interface SkillData {
    id: string;
    name: string;
    description: string;
    sect: string;
    type: 'active' | 'passive';
    category: 'physical' | 'magic' | 'support' | 'control';
    level: number;
    skillPointCost: number;
    mpCost: number;
    cooldown: number;
    target: 'single' | 'all' | 'all_ally' | 'all_enemy' | 'random' | 'self' | 'single_dead';
    effects: SkillEffect[];
    prerequisites?: string[];
}
export interface SkillEffect {
    type: 'damage' | 'heal' | 'buff' | 'debuff' | 'special';
    damageType?: 'physical' | 'magic';
    power?: number;
    hits?: number | string;
    duration?: number;
    chance?: number;
    value?: number;
    buffType?: string;
    debuffType?: string;
}
export declare class SkillService {
    private characterModel;
    constructor(characterModel: Model<CharacterDocument>);
    getAllSkills(): Record<string, SkillData[]>;
    getAvailableSkills(characterId: string): Promise<SkillData[]>;
    learnSkill(characterId: string, skillId: string): Promise<CharacterDocument>;
    getLearnedSkills(characterId: string): Promise<SkillData[]>;
    resetSkills(characterId: string): Promise<CharacterDocument>;
}
