/**
 * 人种和门派数据
 */

export interface RaceData {
  id: string;
  name: string;
  description: string;
  features: string[];
  availableSects: string[];
  baseStats: {
    hp: number;
    mp: number;
    attack: number;
    defense: number;
    speed: number;
  };
}

export interface SectData {
  id: string;
  name: string;
  description: string;
  race: string;
  requiredLevel: number;
  features: string[];
  skills: string[];
  icon: string;
}

/**
 * 三大人种
 */
export const races: Record<string, RaceData> = {
  human: {
    id: 'human',
    name: '人族',
    description: '人族是三界中最平衡的种族，拥有强大的适应能力和学习天赋。',
    features: [
      '平衡的属性成长',
      '可学习多种技能',
      '经验获取+10%',
      '装备适应性强',
    ],
    availableSects: ['datang', 'nuercun', 'huashengsi'],
    baseStats: {
      hp: 100,
      mp: 80,
      attack: 50,
      defense: 50,
      speed: 50,
    },
  },
  immortal: {
    id: 'immortal',
    name: '仙族',
    description: '仙族是修炼仙法的种族，拥有强大的法术能力和灵力。',
    features: [
      '法术伤害+15%',
      '灵力恢复速度快',
      '可学习高级仙法',
      '受到物理伤害-10%',
    ],
    availableSects: ['tiangong', 'fangcunshan', 'putuoshan'],
    baseStats: {
      hp: 80,
      mp: 120,
      attack: 40,
      defense: 45,
      speed: 55,
    },
  },
  demon: {
    id: 'demon',
    name: '魔族',
    description: '魔族是强大的战斗种族，拥有惊人的力量和生命力。',
    features: [
      '物理攻击+15%',
      '生命值上限+20%',
      '暴击率+10%',
      '受到法术伤害-10%',
    ],
    availableSects: ['shituoling', 'mowangzhai', 'pansidong', 'longgong'],
    baseStats: {
      hp: 120,
      mp: 70,
      attack: 60,
      defense: 55,
      speed: 45,
    },
  },
};

/**
 * 门派数据
 */
export const sects: Record<string, SectData> = {
  // 人族门派
  datang: {
    id: 'datang',
    name: '大唐官府',
    description: '大唐官府是人族的武学圣地，以强大的物理攻击和连击技能闻名。',
    race: 'human',
    requiredLevel: 15,
    features: ['物理攻击', '连击', '横扫千军'],
    skills: ['横扫千军', '后发制人', '破血狂攻'],
    icon: '⚔️',
  },
  nuercun: {
    id: 'nuercun',
    name: '女儿村',
    description: '女儿村精通医术和辅助技能，是队伍中不可或缺的治疗者。',
    race: 'human',
    requiredLevel: 15,
    features: ['治疗', '辅助', '封印'],
    skills: ['回春妙手', '玉清诀', '笑里藏刀'],
    icon: '💊',
  },
  huashengsi: {
    id: 'huashengsi',
    name: '化生寺',
    description: '化生寺是佛门圣地，拥有强大的治疗和复活能力。',
    race: 'human',
    requiredLevel: 15,
    features: ['治疗', '复活', '防御'],
    skills: ['杨柳甘露', '推气过宫', '金刚护体'],
    icon: '🙏',
  },

  // 仙族门派
  tiangong: {
    id: 'tiangong',
    name: '天宫',
    description: '天宫是仙界圣地，掌握雷电之力，拥有强大的法术输出。',
    race: 'immortal',
    requiredLevel: 15,
    features: ['雷系法术', '高伤害', '群攻'],
    skills: ['雷霆万钧', '天雷斩', '紫电青霜'],
    icon: '⚡',
  },
  fangcunshan: {
    id: 'fangcunshan',
    name: '方寸山',
    description: '方寸山精通封印之术，可以控制敌人的行动。',
    race: 'immortal',
    requiredLevel: 15,
    features: ['封印', '控制', '辅助'],
    skills: ['失心符', '催眠符', '定身符'],
    icon: '📿',
  },
  putuoshan: {
    id: 'putuoshan',
    name: '普陀山',
    description: '普陀山是佛门净土，拥有强大的治疗和救援能力。',
    race: 'immortal',
    requiredLevel: 15,
    features: ['治疗', '救援', '辅助'],
    skills: ['杨柳甘露', '慈航普度', '五行咒'],
    icon: '🌊',
  },

  // 魔族门派
  shituoling: {
    id: 'shituoling',
    name: '狮驼岭',
    description: '狮驼岭是妖族聚集地，拥有强大的变身和物理攻击能力。',
    race: 'demon',
    requiredLevel: 15,
    features: ['变身', '物理攻击', '群攻'],
    skills: ['鹰击', '象形', '连环击'],
    icon: '🦁',
  },
  mowangzhai: {
    id: 'mowangzhai',
    name: '魔王寨',
    description: '魔王寨掌握黑暗魔法，拥有强大的群体法术攻击。',
    race: 'demon',
    requiredLevel: 15,
    features: ['魔法攻击', '群攻', '吸血'],
    skills: ['三昧真火', '地狱烈火', '魔息术'],
    icon: '🔥',
  },
  pansidong: {
    id: 'pansidong',
    name: '盘丝洞',
    description: '盘丝洞精通封印和毒术，可以削弱敌人的战斗力。',
    race: 'demon',
    requiredLevel: 15,
    features: ['封印', '毒术', '吸取'],
    skills: ['盘丝', '蛛网', '毒雾'],
    icon: '🕷️',
  },
  longgong: {
    id: 'longgong',
    name: '龙宫',
    description: '龙宫掌握水系法术，拥有强大的法术输出和群攻能力。',
    race: 'demon',
    requiredLevel: 15,
    features: ['水系法术', '群攻', '高伤害'],
    skills: ['龙卷雨击', '二龙戏珠', '龙腾'],
    icon: '🐉',
  },
};

/**
 * 根据人种获取可选门派
 */
export function getSectsByRace(raceId: string): SectData[] {
  return Object.values(sects).filter(sect => sect.race === raceId);
}

/**
 * 检查是否可以选择门派
 */
export function canChooseSect(level: number): boolean {
  return level >= 15;
}
