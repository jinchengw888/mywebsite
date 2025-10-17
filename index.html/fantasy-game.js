// 梦幻西游 - 游戏逻辑
class FantasyGame {
    constructor() {
        this.player = null;
        this.pet = null;
        this.pets = [];
        this.enemies = [];
        this.inventory = [];
        this.equipment = { weapon: null, armor: null, helmet: null, boots: null, accessory: null };
        this.currentRound = 1;
        this.battleInProgress = false;
        this.autoMode = false;
        
        // 门派模板
        this.sects = {
            dragon: { name: '龙宫', sprite: '🐉', hp: 150, mp: 200, atk: 30, def: 25, spd: 40, skills: ['龙卷雨击', '龙腾', '二龙戏珠'] },
            tang: { name: '大唐官府', sprite: '⚔️', hp: 200, mp: 100, atk: 50, def: 30, spd: 35, skills: ['横扫千军', '后发制人', '破血狂攻'] },
            putuo: { name: '普陀山', sprite: '🙏', hp: 180, mp: 180, atk: 25, def: 28, spd: 50, skills: ['杨柳甘露', '五行咒', '慈航普度'] },
            hell: { name: '地府', sprite: '👻', hp: 170, mp: 160, atk: 28, def: 32, spd: 45, skills: ['阎罗令', '鬼眼', '判官令'] },
            lion: { name: '狮驼岭', sprite: '🦁', hp: 220, mp: 120, atk: 45, def: 28, spd: 38, skills: ['鹰击', '象形', '狮搏'] },
            wuzhuang: { name: '五庄观', sprite: '🌳', hp: 190, mp: 170, atk: 32, def: 35, spd: 42, skills: ['日月乾坤', '袖里乾坤', '乾坤借法'] }
        };
        
        // 宠物模板
        this.petTemplates = [
            { name: '泡泡', sprite: '🐡', hp: 80, atk: 20, def: 15, spd: 30, skills: ['水攻', '防御'] },
            { name: '龙女', sprite: '🐲', hp: 100, atk: 35, def: 20, spd: 40, skills: ['龙卷', '治疗'] },
            { name: '凤凰', sprite: '🦅', hp: 90, atk: 30, def: 18, spd: 50, skills: ['火焰', '复活'] },
            { name: '麒麟', sprite: '🦄', hp: 120, atk: 25, def: 30, spd: 35, skills: ['雷击', '护盾'] },
            { name: '白虎', sprite: '🐯', hp: 110, atk: 40, def: 22, spd: 45, skills: ['撕咬', '狂暴'] }
        ];
        
        // 敌人模板
        this.enemyTemplates = [
            { name: '野猪精', sprite: '🐗', hp: 60, atk: 18, def: 12, spd: 25 },
            { name: '蛇妖', sprite: '🐍', hp: 50, atk: 22, def: 8, spd: 35 },
            { name: '虎头怪', sprite: '🐯', hp: 80, atk: 25, def: 15, spd: 30 },
            { name: '牛魔王', sprite: '🐂', hp: 120, atk: 35, def: 25, spd: 20 },
            { name: '白骨精', sprite: '💀', hp: 70, atk: 30, def: 10, spd: 40 }
        ];
        
        // 物品
        this.shopItems = [
            { name: '金创药', type: 'item', effect: 'heal', value: 50, price: 50, icon: '💊' },
            { name: '魔法药', type: 'item', effect: 'mana', value: 50, price: 50, icon: '🧪' },
            { name: '复活丹', type: 'item', effect: 'revive', value: 100, price: 200, icon: '💫' },
            { name: '铁剑', type: 'weapon', atk: 10, price: 500, icon: '⚔️' },
            { name: '布甲', type: 'armor', def: 8, price: 400, icon: '🛡️' }
        ];
    }
    
    showSectSelect() {
        this.switchScreen('sect-select');
    }
    
    selectSect(sectType) {
        const sect = this.sects[sectType];
        this.player = {
            ...sect,
            maxHp: sect.hp,
            maxMp: sect.mp,
            level: 1,
            exp: 0,
            gold: 5000,
            gems: 100,
            skillPoints: 5,
            learnedSkills: [sect.skills[0]]
        };
        
        // 初始宠物
        const initialPet = { ...this.petTemplates[0], maxHp: this.petTemplates[0].hp, level: 1 };
        this.pets.push(initialPet);
        this.pet = initialPet;
        
        // 初始物品
        this.inventory = [
            { ...this.shopItems[0], count: 5 },
            { ...this.shopItems[1], count: 5 }
        ];
        
        this.updatePlayerUI();
        this.switchScreen('game-screen');
    }
    
    switchScreen(screenId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(screenId).classList.add('active');
        this.currentScreen = screenId;
    }
    
    startBattle() {
        document.getElementById('town-area').style.display = 'none';
        document.getElementById('battle-area').style.display = 'block';
        
        // 生成敌人队伍
        const enemyCount = Math.min(3, 1 + Math.floor(this.player.level / 3));
        this.enemies = [];
        for (let i = 0; i < enemyCount; i++) {
            const template = this.enemyTemplates[Math.floor(Math.random() * this.enemyTemplates.length)];
            this.enemies.push({
                ...template,
                maxHp: template.hp + this.player.level * 5,
                hp: template.hp + this.player.level * 5,
                id: i
            });
        }
        
        this.currentRound = 1;
        this.battleInProgress = true;
        this.updateBattleUI();
        this.clearBattleLog();
        this.addBattleLog('战斗开始！');
    }
    
    updateBattleUI() {
        document.getElementById('battle-round').textContent = this.currentRound;
        this.updatePlayerUI();
        this.updatePetUI();
        this.updateEnemyTeam();
    }
    
    updatePlayerUI() {
        if (!this.player) return;
        document.getElementById('player-name').textContent = this.player.name;
        document.getElementById('player-level').textContent = this.player.level;
        document.getElementById('player-gold').textContent = this.player.gold;
        document.getElementById('player-gems').textContent = this.player.gems;
        document.getElementById('player-sprite').textContent = this.player.sprite;
        document.getElementById('player-battle-name').textContent = this.player.name;
        document.getElementById('player-hp').textContent = this.player.hp;
        document.getElementById('player-max-hp').textContent = this.player.maxHp;
        document.getElementById('player-mp').textContent = this.player.mp;
        document.getElementById('player-max-mp').textContent = this.player.maxMp;
        
        const hpPct = (this.player.hp / this.player.maxHp) * 100;
        const mpPct = (this.player.mp / this.player.maxMp) * 100;
        document.getElementById('player-health-fill').style.width = hpPct + '%';
        document.getElementById('player-mana-fill').style.width = mpPct + '%';
    }
    
    updatePetUI() {
        if (!this.pet) return;
        document.getElementById('pet-sprite').textContent = this.pet.sprite;
        document.getElementById('pet-name').textContent = this.pet.name;
        document.getElementById('pet-hp').textContent = this.pet.hp;
        document.getElementById('pet-max-hp').textContent = this.pet.maxHp;
        
        const hpPct = (this.pet.hp / this.pet.maxHp) * 100;
        document.getElementById('pet-health-fill').style.width = hpPct + '%';
    }
    
    updateEnemyTeam() {
        const teamDiv = document.getElementById('enemy-team');
        teamDiv.innerHTML = '';
        this.enemies.forEach(enemy => {
            const slot = document.createElement('div');
            slot.className = 'unit-slot';
            slot.innerHTML = `
                <div class="unit-sprite">${enemy.sprite}</div>
                <div class="unit-name">${enemy.name}</div>
                <div class="health-bar-container">
                    <div class="health-bar">
                        <div class="health-fill" style="width: ${(enemy.hp/enemy.maxHp)*100}%"></div>
                    </div>
                    <div class="health-text">${enemy.hp}/${enemy.maxHp}</div>
                </div>
            `;
            slot.onclick = () => this.selectTarget(enemy);
            teamDiv.appendChild(slot);
        });
    }
    
    showAttackMenu() {
        this.hideSubMenus();
        document.getElementById('target-menu').style.display = 'block';
        this.currentAction = 'attack';
    }
    
    showSkillMenu() {
        this.hideSubMenus();
        const menu = document.getElementById('skill-menu');
        const list = document.getElementById('skill-list');
        list.innerHTML = '';
        
        this.player.learnedSkills.forEach(skill => {
            const btn = document.createElement('button');
            btn.className = 'skill-btn';
            btn.textContent = skill;
            btn.onclick = () => this.useSkill(skill);
            list.appendChild(btn);
        });
        
        menu.style.display = 'block';
    }
    
    useSkill(skillName) {
        this.hideSubMenus();
        const mpCost = 30;
        if (this.player.mp < mpCost) {
            this.addBattleLog('法力不足！');
            return;
        }
        
        this.player.mp -= mpCost;
        const target = this.enemies[0];
        const damage = Math.floor(this.player.atk * 1.5 - target.def * 0.5);
        target.hp = Math.max(0, target.hp - damage);
        
        this.addBattleLog(`${this.player.name}使用${skillName}，对${target.name}造成${damage}点伤害！`);
        this.checkBattleEnd() || this.enemyTurn();
    }
    
    selectTarget(enemy) {
        this.hideSubMenus();
        const damage = Math.max(5, this.player.atk - enemy.def);
        enemy.hp = Math.max(0, enemy.hp - damage);
        
        this.addBattleLog(`${this.player.name}攻击${enemy.name}，造成${damage}点伤害！`);
        this.updateBattleUI();
        
        this.checkBattleEnd() || this.enemyTurn();
    }
    
    playerDefend() {
        this.addBattleLog(`${this.player.name}进入防御状态！`);
        this.player.defending = true;
        this.enemyTurn();
    }
    
    tryCapture() {
        const target = this.enemies[0];
        const chance = Math.max(10, 50 - (target.hp / target.maxHp) * 40);
        
        if (Math.random() * 100 < chance) {
            this.addBattleLog(`成功捕获${target.name}！`);
            const newPet = {
                name: target.name,
                sprite: target.sprite,
                hp: target.maxHp,
                maxHp: target.maxHp,
                atk: target.atk,
                def: target.def,
                spd: target.spd,
                level: 1,
                skills: ['攻击', '防御']
            };
            this.pets.push(newPet);
            this.enemies = this.enemies.filter(e => e !== target);
            this.checkBattleEnd();
        } else {
            this.addBattleLog(`捕获失败！`);
            this.enemyTurn();
        }
    }
    
    tryEscape() {
        if (Math.random() > 0.3) {
            this.addBattleLog('成功逃跑！');
            this.returnToTown();
        } else {
            this.addBattleLog('逃跑失败！');
            this.enemyTurn();
        }
    }
    
    autoFight() {
        this.autoMode = !this.autoMode;
        if (this.autoMode) {
            this.addBattleLog('开启自动战斗');
            this.autoRound();
        } else {
            this.addBattleLog('关闭自动战斗');
        }
    }
    
    autoRound() {
        if (!this.autoMode || !this.battleInProgress) return;
        setTimeout(() => {
            this.selectTarget(this.enemies[0]);
            if (this.autoMode) this.autoRound();
        }, 1500);
    }
    
    enemyTurn() {
        setTimeout(() => {
            this.enemies.forEach(enemy => {
                if (enemy.hp <= 0) return;
                
                const target = Math.random() > 0.5 ? this.player : this.pet;
                if (!target || target.hp <= 0) return;
                
                let damage = Math.max(3, enemy.atk - target.def);
                if (this.player.defending && target === this.player) {
                    damage = Math.floor(damage * 0.5);
                    this.player.defending = false;
                }
                
                target.hp = Math.max(0, target.hp - damage);
                this.addBattleLog(`${enemy.name}攻击${target.name}，造成${damage}点伤害！`);
            });
            
            this.currentRound++;
            this.updateBattleUI();
            this.checkBattleEnd();
        }, 1000);
    }
    
    checkBattleEnd() {
        this.enemies = this.enemies.filter(e => e.hp > 0);
        
        if (this.enemies.length === 0) {
            this.victory();
            return true;
        }
        
        if (this.player.hp <= 0 && this.pet.hp <= 0) {
            this.defeat();
            return true;
        }
        
        return false;
    }
    
    victory() {
        this.battleInProgress = false;
        this.autoMode = false;
        
        const expGain = 50 + this.currentRound * 10;
        const goldGain = 100 + this.currentRound * 20;
        
        this.player.exp += expGain;
        this.player.gold += goldGain;
        
        document.getElementById('exp-gained').textContent = expGain;
        document.getElementById('gold-gained').textContent = goldGain;
        
        if (this.player.exp >= this.player.level * 100) {
            this.levelUp();
            document.getElementById('level-up-msg').style.display = 'block';
        } else {
            document.getElementById('level-up-msg').style.display = 'none';
        }
        
        this.switchScreen('victory-screen');
    }
    
    defeat() {
        this.battleInProgress = false;
        this.autoMode = false;
        const goldLost = Math.min(100, this.player.gold);
        this.player.gold -= goldLost;
        document.getElementById('gold-lost').textContent = goldLost;
        this.switchScreen('defeat-screen');
    }
    
    levelUp() {
        this.player.level++;
        this.player.exp = 0;
        this.player.maxHp += 20;
        this.player.hp = this.player.maxHp;
        this.player.maxMp += 15;
        this.player.mp = this.player.maxMp;
        this.player.atk += 5;
        this.player.def += 3;
        this.player.skillPoints += 2;
    }
    
    returnToTown() {
        this.player.hp = this.player.maxHp;
        this.player.mp = this.player.maxMp;
        if (this.pet) {
            this.pet.hp = this.pet.maxHp;
        }
        
        this.switchScreen('game-screen');
        document.getElementById('battle-area').style.display = 'none';
        document.getElementById('town-area').style.display = 'block';
        this.updatePlayerUI();
    }
    
    rest() {
        this.player.hp = this.player.maxHp;
        this.player.mp = this.player.maxMp;
        if (this.pet) this.pet.hp = this.pet.maxHp;
        this.updatePlayerUI();
        this.updatePetUI();
        alert('休息完毕，状态全满！');
    }
    
    openPetHouse() {
        const modal = document.getElementById('pet-house');
        const list = document.getElementById('pet-list');
        list.innerHTML = '';
        
        this.pets.forEach((pet, i) => {
            const card = document.createElement('div');
            card.className = 'pet-card';
            card.innerHTML = `
                <div class="pet-sprite">${pet.sprite}</div>
                <div class="pet-name">${pet.name}</div>
                <div>等级: ${pet.level}</div>
                <div>气血: ${pet.maxHp}</div>
                <div>攻击: ${pet.atk}</div>
                <button onclick="game.equipPet(${i})">出战</button>
            `;
            list.appendChild(card);
        });
        
        modal.style.display = 'block';
    }
    
    equipPet(index) {
        this.pet = this.pets[index];
        this.updatePetUI();
        alert(`${this.pet.name}已出战！`);
    }
    
    closePetHouse() {
        document.getElementById('pet-house').style.display = 'none';
    }
    
    openShop() {
        document.getElementById('shop').style.display = 'block';
        this.showShopTab('items');
    }
    
    showShopTab(tab) {
        const grid = document.getElementById('shop-items');
        grid.innerHTML = '';
        
        this.shopItems.filter(item => tab === 'items' ? item.type === 'item' : item.type !== 'item').forEach(item => {
            const card = document.createElement('div');
            card.className = 'shop-item';
            card.innerHTML = `
                <div class="item-icon">${item.icon}</div>
                <div class="item-name">${item.name}</div>
                <div class="item-price">💰 ${item.price}</div>
                <button onclick="game.buyItem('${item.name}')">购买</button>
            `;
            grid.appendChild(card);
        });
    }
    
    buyItem(itemName) {
        const item = this.shopItems.find(i => i.name === itemName);
        if (this.player.gold >= item.price) {
            this.player.gold -= item.price;
            const existing = this.inventory.find(i => i.name === itemName);
            if (existing) {
                existing.count++;
            } else {
                this.inventory.push({ ...item, count: 1 });
            }
            this.updatePlayerUI();
            alert(`购买${itemName}成功！`);
        } else {
            alert('金币不足！');
        }
    }
    
    closeShop() {
        document.getElementById('shop').style.display = 'none';
    }
    
    openInventory() {
        const modal = document.getElementById('inventory');
        const grid = document.getElementById('inventory-items');
        grid.innerHTML = '';
        
        this.inventory.forEach(item => {
            const card = document.createElement('div');
            card.className = 'inventory-item';
            card.innerHTML = `
                <div>${item.icon} ${item.name}</div>
                <div>数量: ${item.count}</div>
                <button onclick="game.useItem('${item.name}')">使用</button>
            `;
            grid.appendChild(card);
        });
        
        modal.style.display = 'block';
    }
    
    useItem(itemName) {
        const item = this.inventory.find(i => i.name === itemName);
        if (!item || item.count <= 0) return;
        
        if (item.effect === 'heal') {
            this.player.hp = Math.min(this.player.maxHp, this.player.hp + item.value);
            item.count--;
            this.updatePlayerUI();
            alert(`使用${itemName}，恢复${item.value}气血！`);
        } else if (item.effect === 'mana') {
            this.player.mp = Math.min(this.player.maxMp, this.player.mp + item.value);
            item.count--;
            this.updatePlayerUI();
            alert(`使用${itemName}，恢复${item.value}法力！`);
        }
        
        this.openInventory();
    }
    
    closeInventory() {
        document.getElementById('inventory').style.display = 'none';
    }
    
    openEquipment() {
        document.getElementById('equipment').style.display = 'block';
    }
    
    closeEquipment() {
        document.getElementById('equipment').style.display = 'none';
    }
    
    openSkillTree() {
        const modal = document.getElementById('skill-tree');
        const grid = document.getElementById('skill-tree-list');
        grid.innerHTML = '';
        
        document.getElementById('skill-points').textContent = this.player.skillPoints;
        
        this.player.skills.forEach(skill => {
            const learned = this.player.learnedSkills.includes(skill);
            const card = document.createElement('div');
            card.className = 'skill-card';
            card.innerHTML = `
                <div class="skill-name">${skill}</div>
                <div>${learned ? '已学习' : '未学习'}</div>
                ${!learned ? `<button onclick="game.learnSkill('${skill}')">学习(1点)</button>` : ''}
            `;
            grid.appendChild(card);
        });
        
        modal.style.display = 'block';
    }
    
    learnSkill(skill) {
        if (this.player.skillPoints > 0 && !this.player.learnedSkills.includes(skill)) {
            this.player.skillPoints--;
            this.player.learnedSkills.push(skill);
            alert(`学会了${skill}！`);
            this.openSkillTree();
        }
    }
    
    closeSkillTree() {
        document.getElementById('skill-tree').style.display = 'none';
    }
    
    openQuests() {
        alert('任务系统开发中...');
    }
    
    showItemMenu() {
        alert('战斗中使用物品功能开发中...');
    }
    
    showPetMenu() {
        alert('宠物指令功能开发中...');
    }
    
    hideSubMenus() {
        document.getElementById('skill-menu').style.display = 'none';
        document.getElementById('target-menu').style.display = 'none';
    }
    
    addBattleLog(msg) {
        const log = document.getElementById('battle-log');
        const entry = document.createElement('div');
        entry.className = 'log-entry';
        entry.textContent = msg;
        log.appendChild(entry);
        log.scrollTop = log.scrollHeight;
    }
    
    clearBattleLog() {
        document.getElementById('battle-log').innerHTML = '';
    }
}

const game = new FantasyGame();
