// 梦幻世界 - 开放世界RPG游戏
class DreamWorld {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.player = null;
        this.currentMap = 'village';
        this.npcs = [];
        this.enemies = [];
        this.objects = [];
        this.keys = {};
        this.camera = { x: 0, y: 0 };
        this.tileSize = 40;
        this.inBattle = false;
        this.currentEnemy = null;
        this.targetPosition = null;
        this.pathToTarget = [];
        
        // 地图数据
        this.maps = {
            village: {
                name: '新手村',
                width: 20,
                height: 15,
                tiles: this.generateVillageMap(),
                npcs: [
                    { x: 10, y: 5, sprite: '👨', name: '村长', dialog: ['欢迎来到新手村！', '北边的森林里有很多怪物。', '小心点！'] },
                    { x: 15, y: 8, sprite: '👩', name: '商人', dialog: ['需要买点东西吗？', '我这里有各种物品！'] },
                    { x: 5, y: 10, sprite: '🧙', name: '法师', dialog: ['想学习魔法吗？', '多多练习吧！'] }
                ],
                portals: [
                    { x: 10, y: 0, target: 'forest', targetX: 10, targetY: 14 }
                ]
            },
            forest: {
                name: '迷雾森林',
                width: 20,
                height: 15,
                tiles: this.generateForestMap(),
                npcs: [],
                portals: [
                    { x: 10, y: 14, target: 'village', targetX: 10, targetY: 1 }
                ],
                encounterRate: 0.05
            }
        };
    }
    
    generateVillageMap() {
        const map = [];
        for (let y = 0; y < 15; y++) {
            const row = [];
            for (let x = 0; x < 20; x++) {
                // 边界是树
                if (x === 0 || x === 19 || y === 0 || y === 14) {
                    row.push(y === 0 && x === 10 ? 2 : 1); // 2是传送门
                }
                // 房屋
                else if ((x >= 3 && x <= 5 && y >= 3 && y <= 5) ||
                         (x >= 14 && x <= 16 && y >= 7 && y <= 9)) {
                    row.push(3);
                }
                // 道路
                else if (x === 10 || y === 7) {
                    row.push(4);
                }
                // 草地
                else {
                    row.push(0);
                }
            }
            map.push(row);
        }
        return map;
    }
    
    generateForestMap() {
        const map = [];
        for (let y = 0; y < 15; y++) {
            const row = [];
            for (let x = 0; x < 20; x++) {
                if (y === 14 && x === 10) {
                    row.push(2); // 传送门
                } else if (Math.random() < 0.3) {
                    row.push(1); // 树
                } else {
                    row.push(5); // 森林地面
                }
            }
            map.push(row);
        }
        return map;
    }
    
    startGame() {
        console.log('startGame 被调用');
        this.switchScreen('character-creation');
    }
    
    selectClass(className) {
        const name = document.getElementById('char-name').value || '冒险者';
        const classes = {
            warrior: { sprite: '⚔️', hp: 120, mp: 50, atk: 30, def: 20 },
            mage: { sprite: '🔮', hp: 80, mp: 100, atk: 40, def: 10 },
            priest: { sprite: '🙏', hp: 100, mp: 80, atk: 20, def: 15 },
            rogue: { sprite: '🗡️', hp: 90, mp: 60, atk: 35, def: 12 }
        };
        
        const classData = classes[className];
        this.player = {
            name: name,
            class: className,
            sprite: classData.sprite,
            x: 10,
            y: 7,
            hp: classData.hp,
            maxHp: classData.hp,
            mp: classData.mp,
            maxMp: classData.mp,
            atk: classData.atk,
            def: classData.def,
            level: 1,
            exp: 0,
            gold: 100,
            inventory: [],
            skills: []
        };
        
        this.initGame();
    }
    
    initGame() {
        this.switchScreen('game-world');
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.updateHUD();
        this.setupControls();
        this.gameLoop();
    }
    
    setupControls() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            
            // 对话框中按空格继续
            if (e.key === ' ' && document.getElementById('dialog-box').style.display === 'block') {
                this.closeDialog();
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });
        
        // 鼠标点击移动
        this.canvas.addEventListener('click', (e) => {
            if (this.inBattle) return;
            
            const rect = this.canvas.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const clickY = e.clientY - rect.top;
            
            // 转换为世界坐标
            const worldX = (clickX + this.camera.x) / this.tileSize;
            const worldY = (clickY + this.camera.y) / this.tileSize;
            
            this.targetPosition = { x: worldX, y: worldY };
        });
    }
    
    gameLoop() {
        this.update();
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
    
    update() {
        if (this.inBattle) return;
        
        const speed = 0.15;
        let moved = false;
        let newX = this.player.x;
        let newY = this.player.y;
        
        // 鼠标点击移动
        if (this.targetPosition) {
            const dx = this.targetPosition.x - this.player.x;
            const dy = this.targetPosition.y - this.player.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > 0.2) {
                newX += (dx / distance) * speed;
                newY += (dy / distance) * speed;
                moved = true;
            } else {
                this.targetPosition = null;
            }
        }
        
        // 键盘移动（优先级更高，会取消鼠标移动）
        if (this.keys['ArrowUp'] || this.keys['w'] || this.keys['W']) {
            newY -= speed;
            moved = true;
            this.targetPosition = null;
        }
        if (this.keys['ArrowDown'] || this.keys['s'] || this.keys['S']) {
            newY += speed;
            moved = true;
            this.targetPosition = null;
        }
        if (this.keys['ArrowLeft'] || this.keys['a'] || this.keys['A']) {
            newX -= speed;
            moved = true;
            this.targetPosition = null;
        }
        if (this.keys['ArrowRight'] || this.keys['d'] || this.keys['D']) {
            newX += speed;
            moved = true;
            this.targetPosition = null;
        }
        
        if (moved) {
            const map = this.maps[this.currentMap];
            const tileX = Math.floor(newX);
            const tileY = Math.floor(newY);
            
            // 检查边界
            if (tileX >= 0 && tileX < map.width && tileY >= 0 && tileY < map.height) {
                const tile = map.tiles[tileY][tileX];
                
                // 检查碰撞（1=树, 3=房屋）
                if (tile !== 1 && tile !== 3) {
                    this.player.x = newX;
                    this.player.y = newY;
                    
                    // 检查传送门
                    if (tile === 2) {
                        this.checkPortal(tileX, tileY);
                    }
                    
                    // 检查随机遭遇
                    if (map.encounterRate && Math.random() < map.encounterRate) {
                        this.startRandomBattle();
                    }
                }
            }
            
            // 更新相机
            this.camera.x = this.player.x * this.tileSize - this.canvas.width / 2;
            this.camera.y = this.player.y * this.tileSize - this.canvas.height / 2;
            
            // 检查NPC交互
            this.checkNPCInteraction();
        }
    }
    
    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        const map = this.maps[this.currentMap];
        
        // 渲染地图
        for (let y = 0; y < map.height; y++) {
            for (let x = 0; x < map.width; x++) {
                const tile = map.tiles[y][x];
                const screenX = x * this.tileSize - this.camera.x;
                const screenY = y * this.tileSize - this.camera.y;
                
                // 只渲染可见区域
                if (screenX > -this.tileSize && screenX < this.canvas.width &&
                    screenY > -this.tileSize && screenY < this.canvas.height) {
                    
                    this.drawTile(tile, screenX, screenY);
                }
            }
        }
        
        // 渲染NPC
        map.npcs.forEach(npc => {
            const screenX = npc.x * this.tileSize - this.camera.x;
            const screenY = npc.y * this.tileSize - this.camera.y;
            this.ctx.font = '32px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(npc.sprite, screenX + this.tileSize / 2, screenY + this.tileSize - 5);
        });
        
        // 渲染玩家
        const playerScreenX = this.player.x * this.tileSize - this.camera.x;
        const playerScreenY = this.player.y * this.tileSize - this.camera.y;
        this.ctx.font = '32px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(this.player.sprite, playerScreenX + this.tileSize / 2, playerScreenY + this.tileSize - 5);
        
        // 渲染玩家名字
        this.ctx.font = '12px Arial';
        this.ctx.fillStyle = 'white';
        this.ctx.strokeStyle = 'black';
        this.ctx.lineWidth = 3;
        this.ctx.strokeText(this.player.name, playerScreenX + this.tileSize / 2, playerScreenY - 5);
        this.ctx.fillText(this.player.name, playerScreenX + this.tileSize / 2, playerScreenY - 5);
    }
    
    drawTile(type, x, y) {
        const colors = {
            0: '#90EE90',  // 草地
            1: '#228B22',  // 树
            2: '#FFD700',  // 传送门
            3: '#8B4513',  // 房屋
            4: '#D2B48C',  // 道路
            5: '#2F4F2F'   // 森林地面
        };
        
        this.ctx.fillStyle = colors[type] || '#90EE90';
        this.ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        // 绘制网格
        this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
        this.ctx.strokeRect(x, y, this.tileSize, this.tileSize);
        
        // 特殊图标
        if (type === 1) {
            this.ctx.font = '24px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('🌲', x + this.tileSize / 2, y + this.tileSize - 8);
        } else if (type === 2) {
            this.ctx.font = '24px Arial';
            this.ctx.fillText('🌀', x + this.tileSize / 2, y + this.tileSize - 8);
        } else if (type === 3) {
            this.ctx.font = '24px Arial';
            this.ctx.fillText('🏠', x + this.tileSize / 2, y + this.tileSize - 8);
        }
    }
    
    checkNPCInteraction() {
        const map = this.maps[this.currentMap];
        const playerTileX = Math.floor(this.player.x);
        const playerTileY = Math.floor(this.player.y);
        
        map.npcs.forEach(npc => {
            const distance = Math.abs(npc.x - playerTileX) + Math.abs(npc.y - playerTileY);
            if (distance <= 1 && this.keys[' ']) {
                this.showDialog(npc);
            }
        });
    }
    
    showDialog(npc) {
        const dialogBox = document.getElementById('dialog-box');
        document.getElementById('dialog-icon').textContent = npc.sprite;
        document.getElementById('dialog-name').textContent = npc.name;
        document.getElementById('dialog-text').textContent = npc.dialog[0];
        
        const options = document.getElementById('dialog-options');
        options.innerHTML = '<button class="dialog-btn" onclick="game.closeDialog()">继续</button>';
        
        dialogBox.style.display = 'block';
    }
    
    closeDialog() {
        document.getElementById('dialog-box').style.display = 'none';
    }
    
    checkPortal(x, y) {
        const map = this.maps[this.currentMap];
        const portal = map.portals.find(p => p.x === x && p.y === y);
        
        if (portal) {
            this.currentMap = portal.target;
            this.player.x = portal.targetX;
            this.player.y = portal.targetY;
            document.getElementById('hud-location').textContent = this.maps[this.currentMap].name;
        }
    }
    
    startRandomBattle() {
        const enemies = [
            { name: '史莱姆', sprite: '🟢', hp: 30, atk: 10, def: 5, exp: 20, gold: 15 },
            { name: '野狼', sprite: '🐺', hp: 50, atk: 15, def: 8, exp: 35, gold: 25 },
            { name: '哥布林', sprite: '👺', hp: 40, atk: 12, def: 6, exp: 30, gold: 20 }
        ];
        
        this.currentEnemy = { ...enemies[Math.floor(Math.random() * enemies.length)] };
        this.currentEnemy.maxHp = this.currentEnemy.hp;
        
        this.inBattle = true;
        this.switchScreen('battle-screen');
        this.updateBattleUI();
        this.addBattleLog('遭遇了 ' + this.currentEnemy.name + '！');
    }
    
    updateBattleUI() {
        document.getElementById('battle-player-sprite').textContent = this.player.sprite;
        document.getElementById('battle-player-name').textContent = this.player.name;
        document.getElementById('battle-enemy-sprite').textContent = this.currentEnemy.sprite;
        document.getElementById('battle-enemy-name').textContent = this.currentEnemy.name;
        
        const playerHpPct = (this.player.hp / this.player.maxHp) * 100;
        const enemyHpPct = (this.currentEnemy.hp / this.currentEnemy.maxHp) * 100;
        
        document.getElementById('battle-player-hp').style.width = playerHpPct + '%';
        document.getElementById('battle-enemy-hp').style.width = enemyHpPct + '%';
        document.getElementById('battle-player-hp-text').textContent = `${this.player.hp}/${this.player.maxHp}`;
        document.getElementById('battle-enemy-hp-text').textContent = `${this.currentEnemy.hp}/${this.currentEnemy.maxHp}`;
    }
    
    battleAction(action) {
        if (action === 'attack') {
            const damage = Math.max(5, this.player.atk - this.currentEnemy.def);
            this.currentEnemy.hp -= damage;
            this.addBattleLog(`你攻击了${this.currentEnemy.name}，造成${damage}点伤害！`);
            
            if (this.currentEnemy.hp <= 0) {
                this.battleVictory();
                return;
            }
            
            this.enemyTurn();
        } else if (action === 'escape') {
            if (Math.random() > 0.5) {
                this.addBattleLog('成功逃跑！');
                this.endBattle();
            } else {
                this.addBattleLog('逃跑失败！');
                this.enemyTurn();
            }
        }
    }
    
    enemyTurn() {
        setTimeout(() => {
            const damage = Math.max(3, this.currentEnemy.atk - this.player.def);
            this.player.hp -= damage;
            this.addBattleLog(`${this.currentEnemy.name}攻击了你，造成${damage}点伤害！`);
            this.updateBattleUI();
            this.updateHUD();
            
            if (this.player.hp <= 0) {
                this.battleDefeat();
            }
        }, 1000);
    }
    
    battleVictory() {
        this.player.exp += this.currentEnemy.exp;
        this.player.gold += this.currentEnemy.gold;
        this.addBattleLog(`战斗胜利！获得${this.currentEnemy.exp}经验和${this.currentEnemy.gold}金币！`);
        
        setTimeout(() => this.endBattle(), 2000);
    }
    
    battleDefeat() {
        this.addBattleLog('你被击败了...');
        this.player.hp = this.player.maxHp;
        this.player.x = 10;
        this.player.y = 7;
        this.currentMap = 'village';
        
        setTimeout(() => this.endBattle(), 2000);
    }
    
    endBattle() {
        this.inBattle = false;
        this.currentEnemy = null;
        document.getElementById('battle-log').innerHTML = '';
        this.switchScreen('game-world');
        this.updateHUD();
    }
    
    addBattleLog(msg) {
        const log = document.getElementById('battle-log');
        const entry = document.createElement('div');
        entry.textContent = msg;
        log.appendChild(entry);
        log.scrollTop = log.scrollHeight;
    }
    
    updateHUD() {
        document.getElementById('hud-name').textContent = this.player.name;
        document.getElementById('hud-level').textContent = this.player.level;
        document.getElementById('hud-gold').textContent = this.player.gold;
        document.getElementById('hud-hp').textContent = `${this.player.hp}/${this.player.maxHp}`;
        document.getElementById('hud-mp').textContent = `${this.player.mp}/${this.player.maxMp}`;
        document.getElementById('hud-location').textContent = this.maps[this.currentMap].name;
        
        const hpPct = (this.player.hp / this.player.maxHp) * 100;
        const mpPct = (this.player.mp / this.player.maxMp) * 100;
        document.getElementById('hud-hp-fill').style.width = hpPct + '%';
        document.getElementById('hud-mp-fill').style.width = mpPct + '%';
    }
    
    openMenu(type) {
        const overlay = document.getElementById('menu-overlay');
        const content = document.getElementById('menu-content');
        
        content.innerHTML = `<h2>${type}</h2><p>功能开发中...</p>`;
        overlay.style.display = 'flex';
    }
    
    closeMenu() {
        document.getElementById('menu-overlay').style.display = 'none';
    }
    
    switchScreen(screenId) {
        console.log('切换到屏幕:', screenId);
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        const targetScreen = document.getElementById(screenId);
        if (targetScreen) {
            targetScreen.classList.add('active');
            console.log('屏幕切换成功');
        } else {
            console.error('找不到屏幕:', screenId);
        }
    }
}

const game = new DreamWorld();
