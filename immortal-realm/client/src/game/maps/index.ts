/**
 * 游戏地图数据 - 9个门派 + 主城
 */

import { TileMapData, TileType } from '../TileMap';

/**
 * 生成地图数据的辅助函数
 */
function createEmptyMap(width: number, height: number, fillType: TileType = TileType.GRASS): number[][] {
  return Array(height).fill(0).map(() => Array(width).fill(fillType));
}

/**
 * 主城地图
 */
export const mainCityMap: TileMapData = {
  width: 30,
  height: 20,
  tileSize: 40,
  layers: [
    {
      name: 'ground',
      visible: true,
      data: (() => {
        const map = createEmptyMap(30, 20, TileType.STONE);
        
        // 添加草地装饰
        for (let y = 0; y < 20; y++) {
          for (let x = 0; x < 30; x++) {
            if (x < 3 || x > 26 || y < 2 || y > 17) {
              map[y][x] = TileType.GRASS;
            }
          }
        }
        
        // 添加建筑物
        for (let y = 5; y < 8; y++) {
          for (let x = 5; x < 10; x++) {
            map[y][x] = TileType.BUILDING;
          }
        }
        
        for (let y = 5; y < 8; y++) {
          for (let x = 20; x < 25; x++) {
            map[y][x] = TileType.BUILDING;
          }
        }
        
        return map;
      })()
    }
  ],
  portals: [
    { x: 15, y: 18, label: '天宫', targetMap: 'tiangong' },
    { x: 5, y: 10, label: '龙宫', targetMap: 'longgong' },
    { x: 25, y: 10, label: '方寸山', targetMap: 'fangcunshan' },
    { x: 10, y: 5, label: '女儿村', targetMap: 'nuercun' },
    { x: 20, y: 5, label: '大唐官府', targetMap: 'datang' },
  ],
  npcs: [
    { id: 'npc_city_guide', name: '城市向导', x: 15, y: 10, dialogue: ['欢迎来到主城！', '这里可以传送到各个门派。'] },
    { id: 'npc_quest_master', name: '任务使者', x: 15, y: 12, dialogue: ['我这里有很多任务！'], questId: 'daily_quest_1' },
  ]
};

/**
 * 天宫地图
 */
export const tiangongMap: TileMapData = {
  width: 25,
  height: 20,
  tileSize: 40,
  layers: [
    {
      name: 'ground',
      visible: true,
      data: (() => {
        const map = createEmptyMap(25, 20, TileType.WOOD);
        
        // 云彩效果（用水表示）
        for (let y = 0; y < 20; y++) {
          for (let x = 0; x < 25; x++) {
            if (Math.random() > 0.7) {
              map[y][x] = TileType.WATER;
            }
          }
        }
        
        // 中央宫殿
        for (let y = 8; y < 12; y++) {
          for (let x = 10; x < 15; x++) {
            map[y][x] = TileType.BUILDING;
          }
        }
        
        return map;
      })()
    }
  ],
  portals: [
    { x: 12, y: 18, label: '返回主城', targetMap: 'main_city' },
  ],
  npcs: [
    { id: 'npc_tiangong_master', name: '天宫掌门', x: 12, y: 10, dialogue: ['天宫乃仙界圣地！', '修炼法术，普度众生。'] },
    { id: 'npc_tiangong_elder', name: '天宫长老', x: 10, y: 8, dialogue: ['勤加修炼，方能成仙。'] },
  ]
};

/**
 * 龙宫地图
 */
export const longgongMap: TileMapData = {
  width: 25,
  height: 20,
  tileSize: 40,
  layers: [
    {
      name: 'ground',
      visible: true,
      data: (() => {
        const map = createEmptyMap(25, 20, TileType.WATER);
        
        // 珊瑚和石头
        for (let y = 0; y < 20; y++) {
          for (let x = 0; x < 25; x++) {
            if (Math.random() > 0.8) {
              map[y][x] = TileType.STONE;
            }
          }
        }
        
        // 龙宫大殿
        for (let y = 8; y < 12; y++) {
          for (let x = 10; x < 15; x++) {
            map[y][x] = TileType.BUILDING;
          }
        }
        
        return map;
      })()
    }
  ],
  portals: [
    { x: 12, y: 18, label: '返回主城', targetMap: 'main_city' },
  ],
  npcs: [
    { id: 'npc_longgong_master', name: '龙王', x: 12, y: 10, dialogue: ['龙宫掌管四海！', '水系法术无人能敌。'] },
  ]
};

/**
 * 方寸山地图
 */
export const fangcunshanMap: TileMapData = {
  width: 25,
  height: 20,
  tileSize: 40,
  layers: [
    {
      name: 'ground',
      visible: true,
      data: (() => {
        const map = createEmptyMap(25, 20, TileType.GRASS);
        
        // 山脉
        for (let y = 0; y < 20; y++) {
          for (let x = 0; x < 25; x++) {
            if (x < 5 || x > 19 || y < 3 || y > 16) {
              map[y][x] = TileType.MOUNTAIN;
            }
          }
        }
        
        // 树木
        for (let i = 0; i < 20; i++) {
          const x = Math.floor(Math.random() * 15) + 5;
          const y = Math.floor(Math.random() * 14) + 3;
          map[y][x] = TileType.TREE;
        }
        
        // 道观
        for (let y = 8; y < 12; y++) {
          for (let x = 10; x < 15; x++) {
            map[y][x] = TileType.BUILDING;
          }
        }
        
        return map;
      })()
    }
  ],
  portals: [
    { x: 12, y: 18, label: '返回主城', targetMap: 'main_city' },
  ],
  npcs: [
    { id: 'npc_fangcun_master', name: '菩提祖师', x: 12, y: 10, dialogue: ['方寸山乃修道圣地。', '封印之术，天下无双。'] },
  ]
};

/**
 * 女儿村地图
 */
export const nuercunMap: TileMapData = {
  width: 25,
  height: 20,
  tileSize: 40,
  layers: [
    {
      name: 'ground',
      visible: true,
      data: (() => {
        const map = createEmptyMap(25, 20, TileType.GRASS);
        
        // 花田
        for (let y = 5; y < 15; y++) {
          for (let x = 5; x < 20; x++) {
            if (Math.random() > 0.6) {
              map[y][x] = TileType.SAND; // 用沙地表示花田
            }
          }
        }
        
        // 村庄建筑
        for (let y = 8; y < 12; y++) {
          for (let x = 10; x < 15; x++) {
            map[y][x] = TileType.BUILDING;
          }
        }
        
        return map;
      })()
    }
  ],
  portals: [
    { x: 12, y: 18, label: '返回主城', targetMap: 'main_city' },
  ],
  npcs: [
    { id: 'npc_nuercun_master', name: '女儿村村长', x: 12, y: 10, dialogue: ['女儿村以医术闻名。', '治疗和辅助是我们的专长。'] },
  ]
};

/**
 * 大唐官府地图
 */
export const datangMap: TileMapData = {
  width: 25,
  height: 20,
  tileSize: 40,
  layers: [
    {
      name: 'ground',
      visible: true,
      data: (() => {
        const map = createEmptyMap(25, 20, TileType.STONE);
        
        // 草地边界
        for (let y = 0; y < 20; y++) {
          for (let x = 0; x < 25; x++) {
            if (x < 3 || x > 21 || y < 2 || y > 17) {
              map[y][x] = TileType.GRASS;
            }
          }
        }
        
        // 官府大殿
        for (let y = 7; y < 13; y++) {
          for (let x = 9; x < 16; x++) {
            map[y][x] = TileType.BUILDING;
          }
        }
        
        return map;
      })()
    }
  ],
  portals: [
    { x: 12, y: 18, label: '返回主城', targetMap: 'main_city' },
  ],
  npcs: [
    { id: 'npc_datang_master', name: '程咬金', x: 12, y: 10, dialogue: ['大唐官府，武力天下第一！', '物理攻击无人能挡。'] },
  ]
};

/**
 * 狮驼岭地图
 */
export const shituolingMap: TileMapData = {
  width: 25,
  height: 20,
  tileSize: 40,
  layers: [
    {
      name: 'ground',
      visible: true,
      data: (() => {
        const map = createEmptyMap(25, 20, TileType.SAND);
        
        // 山石
        for (let i = 0; i < 30; i++) {
          const x = Math.floor(Math.random() * 25);
          const y = Math.floor(Math.random() * 20);
          map[y][x] = TileType.MOUNTAIN;
        }
        
        // 妖洞
        for (let y = 8; y < 12; y++) {
          for (let x = 10; x < 15; x++) {
            map[y][x] = TileType.BUILDING;
          }
        }
        
        return map;
      })()
    }
  ],
  portals: [
    { x: 12, y: 18, label: '返回主城', targetMap: 'main_city' },
  ],
  npcs: [
    { id: 'npc_shituo_master', name: '狮驼王', x: 12, y: 10, dialogue: ['狮驼岭妖族聚集地。', '变身之术，威力无穷。'] },
  ]
};

/**
 * 魔王寨地图
 */
export const mowangzhaiMap: TileMapData = {
  width: 25,
  height: 20,
  tileSize: 40,
  layers: [
    {
      name: 'ground',
      visible: true,
      data: (() => {
        const map = createEmptyMap(25, 20, TileType.MOUNTAIN);
        
        // 岩浆（用水表示）
        for (let y = 0; y < 20; y++) {
          for (let x = 0; x < 25; x++) {
            if (Math.random() > 0.85) {
              map[y][x] = TileType.WATER;
            }
          }
        }
        
        // 魔王殿
        for (let y = 8; y < 12; y++) {
          for (let x = 10; x < 15; x++) {
            map[y][x] = TileType.BUILDING;
          }
        }
        
        return map;
      })()
    }
  ],
  portals: [
    { x: 12, y: 18, label: '返回主城', targetMap: 'main_city' },
  ],
  npcs: [
    { id: 'npc_mowang_master', name: '魔王', x: 12, y: 10, dialogue: ['魔王寨，魔族圣地。', '群攻法术，所向披靡。'] },
  ]
};

/**
 * 盘丝洞地图
 */
export const pansidongMap: TileMapData = {
  width: 25,
  height: 20,
  tileSize: 40,
  layers: [
    {
      name: 'ground',
      visible: true,
      data: (() => {
        const map = createEmptyMap(25, 20, TileType.GRASS);
        
        // 蛛网效果（用石头表示）
        for (let y = 0; y < 20; y++) {
          for (let x = 0; x < 25; x++) {
            if ((x + y) % 3 === 0) {
              map[y][x] = TileType.STONE;
            }
          }
        }
        
        // 洞府
        for (let y = 8; y < 12; y++) {
          for (let x = 10; x < 15; x++) {
            map[y][x] = TileType.BUILDING;
          }
        }
        
        return map;
      })()
    }
  ],
  portals: [
    { x: 12, y: 18, label: '返回主城', targetMap: 'main_city' },
  ],
  npcs: [
    { id: 'npc_pansidong_master', name: '蜘蛛精', x: 12, y: 10, dialogue: ['盘丝洞，妖女聚集地。', '封印和毒素是我们的特长。'] },
  ]
};

/**
 * 普陀山地图
 */
export const putuoshanMap: TileMapData = {
  width: 25,
  height: 20,
  tileSize: 40,
  layers: [
    {
      name: 'ground',
      visible: true,
      data: (() => {
        const map = createEmptyMap(25, 20, TileType.GRASS);
        
        // 海水
        for (let y = 15; y < 20; y++) {
          for (let x = 0; x < 25; x++) {
            map[y][x] = TileType.WATER;
          }
        }
        
        // 山峰
        for (let y = 0; y < 5; y++) {
          for (let x = 0; x < 25; x++) {
            map[y][x] = TileType.MOUNTAIN;
          }
        }
        
        // 寺庙
        for (let y = 8; y < 12; y++) {
          for (let x = 10; x < 15; x++) {
            map[y][x] = TileType.BUILDING;
          }
        }
        
        return map;
      })()
    }
  ],
  portals: [
    { x: 12, y: 14, label: '返回主城', targetMap: 'main_city' },
  ],
  npcs: [
    { id: 'npc_putuo_master', name: '观音菩萨', x: 12, y: 10, dialogue: ['普陀山，佛门圣地。', '慈悲为怀，救死扶伤。'] },
  ]
};

/**
 * 地图注册表
 */
export const mapRegistry: Record<string, TileMapData> = {
  'main_city': mainCityMap,
  'tiangong': tiangongMap,
  'longgong': longgongMap,
  'fangcunshan': fangcunshanMap,
  'nuercun': nuercunMap,
  'datang': datangMap,
  'shituoling': shituolingMap,
  'mowangzhai': mowangzhaiMap,
  'pansidong': pansidongMap,
  'putuoshan': putuoshanMap,
};

/**
 * 获取地图数据
 */
export function getMapData(mapId: string): TileMapData | null {
  return mapRegistry[mapId] || null;
}

/**
 * 获取所有地图ID
 */
export function getAllMapIds(): string[] {
  return Object.keys(mapRegistry);
}
