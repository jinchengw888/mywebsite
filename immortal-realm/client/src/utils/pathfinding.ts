/**
 * A* 寻路算法实现
 */

export interface Point {
  x: number;
  y: number;
}

interface Node {
  x: number;
  y: number;
  g: number; // 从起点到当前点的代价
  h: number; // 从当前点到终点的估计代价
  f: number; // g + h
  parent: Node | null;
}

/**
 * 计算两点之间的曼哈顿距离
 */
function heuristic(a: Point, b: Point): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

/**
 * 检查点是否在障碍物内
 */
function isWalkable(x: number, y: number, obstacles: Point[] = []): boolean {
  // 简化版：检查是否在地图边界内
  if (x < 0 || x > 800 || y < 0 || y > 600) {
    return false;
  }
  
  // 检查是否碰撞障碍物
  for (const obstacle of obstacles) {
    const distance = Math.sqrt(
      Math.pow(x - obstacle.x, 2) + Math.pow(y - obstacle.y, 2)
    );
    if (distance < 30) {
      return false;
    }
  }
  
  return true;
}

/**
 * A* 寻路算法
 */
export function findPath(
  start: Point,
  end: Point,
  obstacles: Point[] = []
): Point[] {
  const gridSize = 20; // 网格大小
  
  // 将坐标转换为网格坐标
  const startNode: Node = {
    x: Math.floor(start.x / gridSize) * gridSize,
    y: Math.floor(start.y / gridSize) * gridSize,
    g: 0,
    h: heuristic(start, end),
    f: 0,
    parent: null,
  };
  startNode.f = startNode.g + startNode.h;
  
  const endNode: Node = {
    x: Math.floor(end.x / gridSize) * gridSize,
    y: Math.floor(end.y / gridSize) * gridSize,
    g: 0,
    h: 0,
    f: 0,
    parent: null,
  };
  
  const openList: Node[] = [startNode];
  const closedList: Node[] = [];
  
  while (openList.length > 0) {
    // 找到 f 值最小的节点
    let currentIndex = 0;
    for (let i = 1; i < openList.length; i++) {
      if (openList[i].f < openList[currentIndex].f) {
        currentIndex = i;
      }
    }
    
    const current = openList[currentIndex];
    
    // 到达终点
    if (current.x === endNode.x && current.y === endNode.y) {
      const path: Point[] = [];
      let temp: Node | null = current;
      while (temp) {
        path.unshift({ x: temp.x, y: temp.y });
        temp = temp.parent;
      }
      return path;
    }
    
    // 从开放列表移除，加入关闭列表
    openList.splice(currentIndex, 1);
    closedList.push(current);
    
    // 检查相邻节点
    const neighbors = [
      { x: current.x + gridSize, y: current.y },
      { x: current.x - gridSize, y: current.y },
      { x: current.x, y: current.y + gridSize },
      { x: current.x, y: current.y - gridSize },
    ];
    
    for (const neighbor of neighbors) {
      // 检查是否可行走
      if (!isWalkable(neighbor.x, neighbor.y, obstacles)) {
        continue;
      }
      
      // 检查是否在关闭列表中
      if (closedList.some(n => n.x === neighbor.x && n.y === neighbor.y)) {
        continue;
      }
      
      const g = current.g + gridSize;
      const h = heuristic(neighbor, end);
      const f = g + h;
      
      // 检查是否在开放列表中
      const existingNode = openList.find(
        n => n.x === neighbor.x && n.y === neighbor.y
      );
      
      if (existingNode) {
        if (g < existingNode.g) {
          existingNode.g = g;
          existingNode.f = f;
          existingNode.parent = current;
        }
      } else {
        openList.push({
          x: neighbor.x,
          y: neighbor.y,
          g,
          h,
          f,
          parent: current,
        });
      }
    }
  }
  
  // 没有找到路径，返回直线路径
  return [start, end];
}

/**
 * 平滑路径
 */
export function smoothPath(path: Point[]): Point[] {
  if (path.length <= 2) return path;
  
  const smoothed: Point[] = [path[0]];
  
  for (let i = 1; i < path.length - 1; i++) {
    // 每隔一个点取一个，使路径更平滑
    if (i % 2 === 0) {
      smoothed.push(path[i]);
    }
  }
  
  smoothed.push(path[path.length - 1]);
  return smoothed;
}
