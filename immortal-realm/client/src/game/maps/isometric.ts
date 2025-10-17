/**
 * 等轴视角地图数据 - 梦幻西游风格
 */

import { MapData, Portal, NPC, TileType } from '../IsometricMap';

/**
 * 创建空地图
 */
function createEmptyMap(width: number, height: number, fillType: TileType = TileType.GRASS): number[][] {
  return Array(height).fill(0).map(() => Array(width).fill(fillType));
}

/**
 * 主城地图
 */
export const mainCityIsometric: MapData = {
  width: 20,
  height: 20,
  tiles: (() => {
    const map = createEmptyMap(20, 20, TileType.STONE);

    // 草地边界
    for (let y = 0; y < 20; y++) {
      for (let x = 0; x < 20; x++) {
        if (x < 2 || x > 17 || y < 2 || y > 17) {
          map[y][x] = TileType.GRASS;
        }
      }
    }

    // 水池
    for (let y = 8; y < 12; y++) {
      for (let x = 8; x < 12; x++) {
        map[y][x] = TileType.WATER;
      }
    }

    // 建筑物
    map[5][5] = TileType.BUILDING;
    map[5][14] = TileType.BUILDING;
    map[14][5] = TileType.BUILDING;
    map[14][14] = TileType.BUILDING;

    // 树木
    map[3][3] = TileType.TREE;
    map[3][16] = TileType.TREE;
    map[16][3] = TileType.TREE;
    map[16][16] = TileType.TREE;

    // 传送门位置
    map[10][2] = TileType.PORTAL;
    map[10][17] = TileType.PORTAL;
    map[2][10] = TileType.PORTAL;
    map[17][10] = TileType.PORTAL;

    return map;
  })(),
};

export const mainCityPortals: Portal[] = [
  { gridX: 10, gridY: 2, label: '天宫', targetMap: 'tiangong' },
  { gridX: 10, gridY: 17, label: '龙宫', targetMap: 'longgong' },
  { gridX: 2, gridY: 10, label: '方寸山', targetMap: 'fangcunshan' },
  { gridX: 17, gridY: 10, label: '女儿村', targetMap: 'nuercun' },
];

export const mainCityNPCs: NPC[] = [
  {
    id: 'npc_guide',
    name: '城市向导',
    gridX: 10,
    gridY: 10,
    dialogue: ['欢迎来到主城！', '点击传送门可以前往各个门派。', '祝你游戏愉快！'],
  },
  {
    id: 'npc_quest',
    name: '任务使者',
    gridX: 12,
    gridY: 10,
    dialogue: ['我这里有很多任务！', '完成任务可以获得丰厚奖励。'],
    questId: 'daily_quest_1',
  },
];

/**
 * 天宫地图
 */
export const tiangongIsometric: MapData = {
  width: 18,
  height: 18,
  tiles: (() => {
    const map = createEmptyMap(18, 18, TileType.STONE);

    // 云彩效果（用水表示）
    for (let y = 0; y < 18; y++) {
      for (let x = 0; x < 18; x++) {
        if ((x + y) % 4 === 0) {
          map[y][x] = TileType.WATER;
        }
      }
    }

    // 中央宫殿
    for (let y = 7; y < 11; y++) {
      for (let x = 7; x < 11; x++) {
        map[y][x] = TileType.BUILDING;
      }
    }

    // 道路
    for (let i = 0; i < 18; i++) {
      map[9][i] = TileType.ROAD;
      map[i][9] = TileType.ROAD;
    }

    // 传送门
    map[9][16] = TileType.PORTAL;

    return map;
  })(),
};

export const tiangongPortals: Portal[] = [
  { gridX: 9, gridY: 16, label: '返回主城', targetMap: 'main_city' },
];

export const tiangongNPCs: NPC[] = [
  {
    id: 'npc_tiangong_master',
    name: '天宫掌门',
    gridX: 9,
    gridY: 9,
    dialogue: ['天宫乃仙界圣地！', '修炼法术，普度众生。', '愿你早日成仙。'],
  },
];

/**
 * 龙宫地图
 */
export const longgongIsometric: MapData = {
  width: 18,
  height: 18,
  tiles: (() => {
    const map = createEmptyMap(18, 18, TileType.WATER);

    // 石头路
    for (let i = 0; i < 18; i++) {
      map[9][i] = TileType.STONE;
      map[i][9] = TileType.STONE;
    }

    // 中央龙宫
    for (let y = 7; y < 11; y++) {
      for (let x = 7; x < 11; x++) {
        map[y][x] = TileType.BUILDING;
      }
    }

    // 桥梁
    for (let i = 4; i < 14; i++) {
      map[5][i] = TileType.BRIDGE;
      map[13][i] = TileType.BRIDGE;
      map[i][5] = TileType.BRIDGE;
      map[i][13] = TileType.BRIDGE;
    }

    // 传送门
    map[9][2] = TileType.PORTAL;

    return map;
  })(),
};

export const longgongPortals: Portal[] = [
  { gridX: 9, gridY: 2, label: '返回主城', targetMap: 'main_city' },
];

export const longgongNPCs: NPC[] = [
  {
    id: 'npc_dragon_king',
    name: '龙王',
    gridX: 9,
    gridY: 9,
    dialogue: ['龙宫掌管四海！', '水系法术无人能敌。', '愿你成为水之主宰。'],
  },
];

/**
 * 方寸山地图
 */
export const fangcunshanIsometric: MapData = {
  width: 18,
  height: 18,
  tiles: (() => {
    const map = createEmptyMap(18, 18, TileType.GRASS);

    // 山路
    for (let i = 0; i < 18; i++) {
      map[9][i] = TileType.ROAD;
    }

    // 树林
    for (let y = 0; y < 18; y++) {
      for (let x = 0; x < 18; x++) {
        if (Math.random() > 0.85 && map[y][x] === TileType.GRASS) {
          map[y][x] = TileType.TREE;
        }
      }
    }

    // 道观
    for (let y = 7; y < 11; y++) {
      for (let x = 7; x < 11; x++) {
        map[y][x] = TileType.BUILDING;
      }
    }

    // 传送门
    map[9][16] = TileType.PORTAL;

    return map;
  })(),
};

export const fangcunshanPortals: Portal[] = [
  { gridX: 9, gridY: 16, label: '返回主城', targetMap: 'main_city' },
];

export const fangcunshanNPCs: NPC[] = [
  {
    id: 'npc_bodhi',
    name: '菩提祖师',
    gridX: 9,
    gridY: 9,
    dialogue: ['方寸山乃修道圣地。', '封印之术，天下无双。', '悟道需要时间和耐心。'],
  },
];

/**
 * 女儿村地图
 */
export const nuercunIsometric: MapData = {
  width: 18,
  height: 18,
  tiles: (() => {
    const map = createEmptyMap(18, 18, TileType.GRASS);

    // 花田（用沙地表示）
    for (let y = 4; y < 14; y++) {
      for (let x = 4; x < 14; x++) {
        if ((x + y) % 2 === 0) {
          map[y][x] = TileType.ROAD;
        }
      }
    }

    // 村庄建筑
    map[6][6] = TileType.BUILDING;
    map[6][11] = TileType.BUILDING;
    map[11][6] = TileType.BUILDING;
    map[11][11] = TileType.BUILDING;

    // 中央建筑
    for (let y = 8; y < 10; y++) {
      for (let x = 8; x < 10; x++) {
        map[y][x] = TileType.BUILDING;
      }
    }

    // 传送门
    map[9][2] = TileType.PORTAL;

    return map;
  })(),
};

export const nuercunPortals: Portal[] = [
  { gridX: 9, gridY: 2, label: '返回主城', targetMap: 'main_city' },
];

export const nuercunNPCs: NPC[] = [
  {
    id: 'npc_nuercun_master',
    name: '村长',
    gridX: 9,
    gridY: 9,
    dialogue: ['女儿村以医术闻名。', '治疗和辅助是我们的专长。', '愿你成为仁心医者。'],
  },
];

/**
 * 地图注册表
 */
export const isometricMapRegistry: Record<
  string,
  { map: MapData; portals: Portal[]; npcs: NPC[] }
> = {
  main_city: {
    map: mainCityIsometric,
    portals: mainCityPortals,
    npcs: mainCityNPCs,
  },
  tiangong: {
    map: tiangongIsometric,
    portals: tiangongPortals,
    npcs: tiangongNPCs,
  },
  longgong: {
    map: longgongIsometric,
    portals: longgongPortals,
    npcs: longgongNPCs,
  },
  fangcunshan: {
    map: fangcunshanIsometric,
    portals: fangcunshanPortals,
    npcs: fangcunshanNPCs,
  },
  nuercun: {
    map: nuercunIsometric,
    portals: nuercunPortals,
    npcs: nuercunNPCs,
  },
};

/**
 * 获取地图配置
 */
export function getIsometricMapConfig(mapId: string) {
  return isometricMapRegistry[mapId] || null;
}
