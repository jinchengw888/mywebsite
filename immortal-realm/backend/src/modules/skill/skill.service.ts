import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Character, CharacterDocument } from '../../schemas/character.schema';

// 技能接口
export interface SkillData {
  id: string;
  name: string;
  description: string;
  sect: string; // 所属门派
  type: 'active' | 'passive';
  category: 'physical' | 'magic' | 'support' | 'control';
  level: number; // 学习所需等级
  skillPointCost: number; // 学习消耗技能点
  mpCost: number; // 使用消耗法力
  cooldown: number; // 冷却回合数
  target: 'single' | 'all' | 'all_ally' | 'all_enemy' | 'random' | 'self' | 'single_dead';
  effects: SkillEffect[];
  prerequisites?: string[]; // 前置技能
}

export interface SkillEffect {
  type: 'damage' | 'heal' | 'buff' | 'debuff' | 'special';
  damageType?: 'physical' | 'magic';
  power?: number; // 威力系数
  hits?: number | string; // 攻击次数
  duration?: number; // 持续回合
  chance?: number; // 触发概率
  value?: number; // 效果数值
  buffType?: string;
  debuffType?: string;
}

@Injectable()
export class SkillService {
  constructor(
    @InjectModel(Character.name)
    private characterModel: Model<CharacterDocument>,
  ) {}

  /**
   * 获取所有门派技能数据
   */
  getAllSkills(): Record<string, SkillData[]> {
    return {
      // 天玄宗 - 法术输出
      tianxuan: [
        {
          id: 'tianxuan_thunder_strike',
          name: '雷霆一击',
          description: '召唤雷电攻击单个敌人',
          sect: 'tianxuan',
          type: 'active',
          category: 'magic',
          level: 1,
          skillPointCost: 0,
          mpCost: 20,
          cooldown: 0,
          target: 'single',
          effects: [
            { type: 'damage', damageType: 'magic', power: 1.5 }
          ],
        },
        {
          id: 'tianxuan_chain_lightning',
          name: '连锁闪电',
          description: '释放连锁闪电攻击随机2-3个敌人',
          sect: 'tianxuan',
          type: 'active',
          category: 'magic',
          level: 15,
          skillPointCost: 3,
          mpCost: 40,
          cooldown: 2,
          target: 'random',
          effects: [
            { type: 'damage', damageType: 'magic', power: 1.2, hits: '2-3' }
          ],
        },
        {
          id: 'tianxuan_thunder_storm',
          name: '雷暴术',
          description: '召唤雷暴攻击所有敌人',
          sect: 'tianxuan',
          type: 'active',
          category: 'magic',
          level: 30,
          skillPointCost: 5,
          mpCost: 60,
          cooldown: 3,
          target: 'all_enemy',
          effects: [
            { type: 'damage', damageType: 'magic', power: 1.0 },
            { type: 'debuff', debuffType: 'spd_down', value: 20, duration: 2, chance: 50 }
          ],
          prerequisites: ['tianxuan_chain_lightning'],
        },
        {
          id: 'tianxuan_lightning_mastery',
          name: '雷电精通',
          description: '永久提升法术攻击力10%',
          sect: 'tianxuan',
          type: 'passive',
          category: 'magic',
          level: 20,
          skillPointCost: 3,
          mpCost: 0,
          cooldown: 0,
          target: 'self',
          effects: [
            { type: 'buff', buffType: 'matk_up', value: 10 }
          ],
        },
      ],

      // 剑心派 - 物理输出
      jianxin: [
        {
          id: 'jianxin_sword_slash',
          name: '剑气斩',
          description: '挥剑斩击单个敌人',
          sect: 'jianxin',
          type: 'active',
          category: 'physical',
          level: 1,
          skillPointCost: 0,
          mpCost: 15,
          cooldown: 0,
          target: 'single',
          effects: [
            { type: 'damage', damageType: 'physical', power: 1.8 }
          ],
        },
        {
          id: 'jianxin_triple_slash',
          name: '三连斩',
          description: '连续斩击单个敌人三次',
          sect: 'jianxin',
          type: 'active',
          category: 'physical',
          level: 15,
          skillPointCost: 3,
          mpCost: 35,
          cooldown: 2,
          target: 'single',
          effects: [
            { type: 'damage', damageType: 'physical', power: 0.8, hits: 3 }
          ],
        },
        {
          id: 'jianxin_sword_storm',
          name: '剑气风暴',
          description: '剑气纵横攻击所有敌人',
          sect: 'jianxin',
          type: 'active',
          category: 'physical',
          level: 30,
          skillPointCost: 5,
          mpCost: 50,
          cooldown: 3,
          target: 'all_enemy',
          effects: [
            { type: 'damage', damageType: 'physical', power: 1.2 }
          ],
          prerequisites: ['jianxin_triple_slash'],
        },
        {
          id: 'jianxin_critical_strike',
          name: '致命一击',
          description: '永久提升暴击率5%',
          sect: 'jianxin',
          type: 'passive',
          category: 'physical',
          level: 20,
          skillPointCost: 3,
          mpCost: 0,
          cooldown: 0,
          target: 'self',
          effects: [
            { type: 'buff', buffType: 'crit_up', value: 5 }
          ],
        },
      ],

      // 灵音阁 - 辅助治疗
      lingyin: [
        {
          id: 'lingyin_heal',
          name: '治愈之音',
          description: '治疗单个友方单位',
          sect: 'lingyin',
          type: 'active',
          category: 'support',
          level: 1,
          skillPointCost: 0,
          mpCost: 25,
          cooldown: 0,
          target: 'single',
          effects: [
            { type: 'heal', power: 1.5 }
          ],
        },
        {
          id: 'lingyin_group_heal',
          name: '群体治疗',
          description: '治疗所有友方单位',
          sect: 'lingyin',
          type: 'active',
          category: 'support',
          level: 15,
          skillPointCost: 3,
          mpCost: 50,
          cooldown: 2,
          target: 'all_ally',
          effects: [
            { type: 'heal', power: 1.0 }
          ],
        },
        {
          id: 'lingyin_revive',
          name: '复活术',
          description: '复活一个死亡的友方单位',
          sect: 'lingyin',
          type: 'active',
          category: 'support',
          level: 30,
          skillPointCost: 5,
          mpCost: 80,
          cooldown: 5,
          target: 'single_dead',
          effects: [
            { type: 'heal', power: 0.5 }
          ],
          prerequisites: ['lingyin_group_heal'],
        },
        {
          id: 'lingyin_blessing',
          name: '祝福之音',
          description: '为所有友方单位增加防御',
          sect: 'lingyin',
          type: 'active',
          category: 'support',
          level: 20,
          skillPointCost: 3,
          mpCost: 40,
          cooldown: 3,
          target: 'all_ally',
          effects: [
            { type: 'buff', buffType: 'def_up', value: 30, duration: 3 },
            { type: 'buff', buffType: 'mdef_up', value: 30, duration: 3 }
          ],
        },
      ],

      // 幽冥殿 - 封印控制
      youming: [
        {
          id: 'youming_curse',
          name: '诅咒之力',
          description: '诅咒单个敌人降低攻击',
          sect: 'youming',
          type: 'active',
          category: 'control',
          level: 1,
          skillPointCost: 0,
          mpCost: 20,
          cooldown: 0,
          target: 'single',
          effects: [
            { type: 'debuff', debuffType: 'atk_down', value: 30, duration: 3 }
          ],
        },
        {
          id: 'youming_seal',
          name: '封印术',
          description: '封印单个敌人使其无法使用技能',
          sect: 'youming',
          type: 'active',
          category: 'control',
          level: 15,
          skillPointCost: 3,
          mpCost: 35,
          cooldown: 2,
          target: 'single',
          effects: [
            { type: 'debuff', debuffType: 'seal', duration: 2, chance: 70 }
          ],
        },
        {
          id: 'youming_mass_curse',
          name: '群体诅咒',
          description: '诅咒所有敌人',
          sect: 'youming',
          type: 'active',
          category: 'control',
          level: 30,
          skillPointCost: 5,
          mpCost: 60,
          cooldown: 3,
          target: 'all_enemy',
          effects: [
            { type: 'debuff', debuffType: 'atk_down', value: 20, duration: 3 },
            { type: 'debuff', debuffType: 'def_down', value: 20, duration: 3 }
          ],
          prerequisites: ['youming_seal'],
        },
        {
          id: 'youming_poison',
          name: '剧毒之术',
          description: '使敌人中毒持续受到伤害',
          sect: 'youming',
          type: 'active',
          category: 'control',
          level: 20,
          skillPointCost: 3,
          mpCost: 30,
          cooldown: 1,
          target: 'single',
          effects: [
            { type: 'debuff', debuffType: 'poison', value: 10, duration: 5 }
          ],
        },
      ],
    };
  }

  /**
   * 获取角色可学习的技能
   */
  async getAvailableSkills(characterId: string): Promise<SkillData[]> {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new BadRequestException('角色不存在');
    }

    const allSkills = this.getAllSkills();
    const sectSkills = allSkills[character.sect] || [];

    return sectSkills.filter(skill => {
      // 等级要求
      if (skill.level > character.level) return false;

      // 已学习的技能不显示
      if (character.learnedSkills.includes(skill.id)) return false;

      // 检查前置技能
      if (skill.prerequisites) {
        const hasPrerequisites = skill.prerequisites.every(prereq =>
          character.learnedSkills.includes(prereq)
        );
        if (!hasPrerequisites) return false;
      }

      return true;
    });
  }

  /**
   * 学习技能
   */
  async learnSkill(characterId: string, skillId: string): Promise<CharacterDocument> {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new BadRequestException('角色不存在');
    }

    // 检查是否已学习
    if (character.learnedSkills.includes(skillId)) {
      throw new BadRequestException('已学习该技能');
    }

    // 获取技能数据
    const allSkills = this.getAllSkills();
    const sectSkills = allSkills[character.sect] || [];
    const skill = sectSkills.find(s => s.id === skillId);

    if (!skill) {
      throw new BadRequestException('技能不存在');
    }

    // 检查等级要求
    if (skill.level > character.level) {
      throw new BadRequestException(`需要等级 ${skill.level}`);
    }

    // 检查技能点
    if (character.skillPoints < skill.skillPointCost) {
      throw new BadRequestException('技能点不足');
    }

    // 检查前置技能
    if (skill.prerequisites) {
      const hasPrerequisites = skill.prerequisites.every(prereq =>
        character.learnedSkills.includes(prereq)
      );
      if (!hasPrerequisites) {
        throw new BadRequestException('未学习前置技能');
      }
    }

    // 学习技能
    character.learnedSkills.push(skillId);
    character.skillPoints -= skill.skillPointCost;

    // 如果是被动技能，立即应用效果
    if (skill.type === 'passive') {
      skill.effects.forEach(effect => {
        if (effect.type === 'buff') {
          switch (effect.buffType) {
            case 'atk_up':
              character.atk = Math.floor(character.atk * (1 + effect.value / 100));
              break;
            case 'def_up':
              character.def = Math.floor(character.def * (1 + effect.value / 100));
              break;
            case 'matk_up':
              character.matk = Math.floor(character.matk * (1 + effect.value / 100));
              break;
            case 'mdef_up':
              character.mdef = Math.floor(character.mdef * (1 + effect.value / 100));
              break;
            case 'spd_up':
              character.spd = Math.floor(character.spd * (1 + effect.value / 100));
              break;
            case 'crit_up':
              character.crit += effect.value;
              break;
          }
        }
      });
    }

    await character.save();
    return character;
  }

  /**
   * 获取角色已学习的技能详情
   */
  async getLearnedSkills(characterId: string): Promise<SkillData[]> {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new BadRequestException('角色不存在');
    }

    const allSkills = this.getAllSkills();
    const sectSkills = allSkills[character.sect] || [];

    return sectSkills.filter(skill =>
      character.learnedSkills.includes(skill.id)
    );
  }

  /**
   * 重置技能（消耗仙玉）
   */
  async resetSkills(characterId: string): Promise<CharacterDocument> {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new BadRequestException('角色不存在');
    }

    const resetCost = 100; // 重置消耗100仙玉

    if (character.gems < resetCost) {
      throw new BadRequestException('仙玉不足');
    }

    // 计算返还的技能点
    const allSkills = this.getAllSkills();
    const sectSkills = allSkills[character.sect] || [];
    let refundedPoints = 0;

    character.learnedSkills.forEach(skillId => {
      const skill = sectSkills.find(s => s.id === skillId);
      if (skill) {
        refundedPoints += skill.skillPointCost;
      }
    });

    // 重置技能
    character.learnedSkills = [];
    character.skillPoints += refundedPoints;
    character.gems -= resetCost;

    await character.save();
    return character;
  }
}
