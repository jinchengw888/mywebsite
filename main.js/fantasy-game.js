// Game State
const game = {
    player: null,
    enemy: null,
    currentScreen: 'start',
    inBattle: false,
    playerDefending: false,
    
    // Character Templates
    characters: {
        warrior: {
            name: '剑客',
            sprite: '⚔️',
            maxHp: 120,
            hp: 120,
            maxMp: 50,
            mp: 50,
            attack: 25,
            defense: 15,
            level: 1,
            exp: 0,
            gold: 100,
            skills: [
                { name: '破甲斩', damage: 35, mpCost: 20, description: '强力攻击，无视部分防御' }
            ]
        },
        mage: {
            name: '法师',
            sprite: '🔮',
            maxHp: 80,
            hp: 80,
            maxMp: 100,
            mp: 100,
            attack: 35,
            defense: 8,
            level: 1,
            exp: 0,
            gold: 100,
            skills: [
                { name: '火球术', damage: 50, mpCost: 30, description: '释放强大的火球' }
            ]
        },
        monk: {
            name: '僧侣',
            sprite: '🙏',
            maxHp: 100,
            hp: 100,
            maxMp: 80,
            mp: 80,
            attack: 18,
            defense: 12,
            level: 1,
            exp: 0,
            gold: 100,
            skills: [
                { name: '治疗术', damage: -40, mpCost: 25, description: '恢复生命值' }
            ]
        },
        assassin: {
            name: '刺客',
            sprite: '🗡️',
            maxHp: 90,
            hp: 90,
            maxMp: 60,
            mp: 60,
            attack: 30,
            defense: 10,
            level: 1,
            exp: 0,
            gold: 100,
            skills: [
                { name: '致命一击', damage: 45, mpCost: 25, description: '高额暴击伤害' }
            ]
        }
    },
    
    // Enemy Templates
    enemies: [
        { name: '小妖怪', sprite: '👹', hp: 50, maxHp: 50, attack: 15, defense: 5, exp: 50, gold: 30 },
        { name: '野狼', sprite: '🐺', hp: 60, maxHp: 60, attack: 18, defense: 6, exp: 60, gold: 35 },
        { name: '骷髅战士', sprite: '💀', hp: 70, maxHp: 70, attack: 20, defense: 8, exp: 70, gold: 40 },
        { name: '恶鬼', sprite: '👻', hp: 80, maxHp: 80, attack: 22, defense: 10, exp: 80, gold: 50 },
        { name: '妖龙', sprite: '🐉', hp: 100, maxHp: 100, attack: 25, defense: 12, exp: 100, gold: 70 }
    ],
    
    // Screen Management
    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
        this.currentScreen = screenId;
    },
    
    showCharacterSelect() {
        this.showScreen('character-select');
    },
    
    selectCharacter(type) {
        this.player = JSON.parse(JSON.stringify(this.characters[type]));
        this.showScreen('game-screen');
        this.returnToTown();
    },
    
    // Battle System
    startBattle() {
        // Hide town, show battle
        document.getElementById('town-area').style.display = 'none';
        document.getElementById('battle-area').style.display = 'block';
        
        // Generate random enemy based on player level
        const enemyIndex = Math.min(
            Math.floor(Math.random() * (this.player.level + 1)),
            this.enemies.length - 1
        );
        this.enemy = JSON.parse(JSON.stringify(this.enemies[enemyIndex]));
        
        // Scale enemy stats with player level
        const levelMultiplier = 1 + (this.player.level - 1) * 0.3;
        this.enemy.hp = Math.floor(this.enemy.hp * levelMultiplier);
        this.enemy.maxHp = this.enemy.hp;
        this.enemy.attack = Math.floor(this.enemy.attack * levelMultiplier);
        this.enemy.defense = Math.floor(this.enemy.defense * levelMultiplier);
        this.enemy.exp = Math.floor(this.enemy.exp * levelMultiplier);
        this.enemy.gold = Math.floor(this.enemy.gold * levelMultiplier);
        
        this.inBattle = true;
        this.playerDefending = false;
        
        this.updateBattleUI();
        this.addLog('战斗开始！遭遇了 ' + this.enemy.name + '！');
    },
    
    updateBattleUI() {
        // Update player
        document.getElementById('player-sprite').textContent = this.player.sprite;
        document.getElementById('player-battle-name').textContent = this.player.name;
        document.getElementById('player-hp').textContent = this.player.hp;
        document.getElementById('player-max-hp').textContent = this.player.maxHp;
        document.getElementById('player-mp').textContent = this.player.mp;
        document.getElementById('player-max-mp').textContent = this.player.maxMp;
        document.getElementById('player-health-fill').style.width = 
            (this.player.hp / this.player.maxHp * 100) + '%';
        document.getElementById('player-mana-fill').style.width = 
            (this.player.mp / this.player.maxMp * 100) + '%';
        
        // Update enemy
        document.getElementById('enemy-sprite').textContent = this.enemy.sprite;
        document.getElementById('enemy-name').textContent = this.enemy.name;
        document.getElementById('enemy-hp').textContent = this.enemy.hp;
        document.getElementById('enemy-max-hp').textContent = this.enemy.maxHp;
        document.getElementById('enemy-health-fill').style.width = 
            (this.enemy.hp / this.enemy.maxHp * 100) + '%';
        
        // Update HUD
        document.getElementById('player-name').textContent = this.player.name;
        document.getElementById('player-level').textContent = this.player.level;
        document.getElementById('player-gold').textContent = this.player.gold;
    },
    
    addLog(message, type = '') {
        const log = document.getElementById('battle-log');
        const entry = document.createElement('div');
        entry.className = 'log-entry ' + type;
        entry.textContent = message;
        log.appendChild(entry);
        log.scrollTop = log.scrollHeight;
    },
    
    showDamageNumber(damage, isPlayer) {
        const sprite = isPlayer ? 
            document.getElementById('player-sprite') : 
            document.getElementById('enemy-sprite');
        
        const damageNum = document.createElement('div');
        damageNum.className = damage < 0 ? 'damage-number heal-number' : 'damage-number';
        damageNum.textContent = damage < 0 ? '+' + Math.abs(damage) : '-' + damage;
        
        const rect = sprite.getBoundingClientRect();
        damageNum.style.position = 'fixed';
        damageNum.style.left = rect.left + rect.width / 2 + 'px';
        damageNum.style.top = rect.top + 'px';
        
        document.body.appendChild(damageNum);
        
        setTimeout(() => {
            damageNum.remove();
        }, 1000);
    },
    
    playerAttack() {
        if (!this.inBattle) return;
        
        this.disableActions();
        
        // Player attacks
        const playerSprite = document.getElementById('player-battle');
        playerSprite.classList.add('attacking');
        
        setTimeout(() => {
            const damage = Math.max(1, this.player.attack - this.enemy.defense);
            this.enemy.hp = Math.max(0, this.enemy.hp - damage);
            
            this.addLog(`${this.player.name} 攻击了 ${this.enemy.name}，造成 ${damage} 点伤害！`, 'damage');
            this.showDamageNumber(damage, false);
            
            const enemySprite = document.getElementById('enemy-battle');
            enemySprite.classList.add('damaged');
            
            setTimeout(() => {
                playerSprite.classList.remove('attacking');
                enemySprite.classList.remove('damaged');
                this.updateBattleUI();
                this.checkBattleEnd();
            }, 500);
        }, 300);
    },
    
    playerSkill() {
        if (!this.inBattle) return;
        
        const skill = this.player.skills[0];
        
        if (this.player.mp < skill.mpCost) {
            this.addLog('法力不足！');
            return;
        }
        
        this.disableActions();
        this.player.mp -= skill.mpCost;
        
        const playerSprite = document.getElementById('player-battle');
        playerSprite.classList.add('attacking');
        
        setTimeout(() => {
            if (skill.damage < 0) {
                // Healing skill
                const healAmount = Math.abs(skill.damage);
                this.player.hp = Math.min(this.player.maxHp, this.player.hp + healAmount);
                this.addLog(`${this.player.name} 使用了 ${skill.name}，恢复了 ${healAmount} 点生命！`, 'heal');
                this.showDamageNumber(-healAmount, true);
            } else {
                // Attack skill
                const damage = Math.max(1, skill.damage - Math.floor(this.enemy.defense / 2));
                this.enemy.hp = Math.max(0, this.enemy.hp - damage);
                this.addLog(`${this.player.name} 使用了 ${skill.name}，造成 ${damage} 点伤害！`, 'skill');
                this.showDamageNumber(damage, false);
                
                const enemySprite = document.getElementById('enemy-battle');
                enemySprite.classList.add('damaged');
                setTimeout(() => enemySprite.classList.remove('damaged'), 500);
            }
            
            setTimeout(() => {
                playerSprite.classList.remove('attacking');
                this.updateBattleUI();
                this.checkBattleEnd();
            }, 500);
        }, 300);
    },
    
    playerDefend() {
        if (!this.inBattle) return;
        
        this.disableActions();
        this.playerDefending = true;
        
        this.addLog(`${this.player.name} 进入防御姿态！`);
        
        setTimeout(() => {
            this.enemyTurn();
        }, 1000);
    },
    
    playerHeal() {
        if (!this.inBattle) return;
        
        if (this.player.gold < 20) {
            this.addLog('金币不足！需要 20 金币');
            return;
        }
        
        this.disableActions();
        this.player.gold -= 20;
        
        const healAmount = Math.floor(this.player.maxHp * 0.3);
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + healAmount);
        
        this.addLog(`${this.player.name} 使用了药品，恢复了 ${healAmount} 点生命！`, 'heal');
        this.showDamageNumber(-healAmount, true);
        
        setTimeout(() => {
            this.updateBattleUI();
            this.enemyTurn();
        }, 1000);
    },
    
    enemyTurn() {
        if (!this.inBattle) return;
        
        setTimeout(() => {
            const enemySprite = document.getElementById('enemy-battle');
            enemySprite.classList.add('attacking');
            
            setTimeout(() => {
                let damage = Math.max(1, this.enemy.attack - this.player.defense);
                
                if (this.playerDefending) {
                    damage = Math.floor(damage / 2);
                    this.addLog(`${this.player.name} 防御减免了伤害！`);
                    this.playerDefending = false;
                }
                
                this.player.hp = Math.max(0, this.player.hp - damage);
                
                this.addLog(`${this.enemy.name} 攻击了 ${this.player.name}，造成 ${damage} 点伤害！`, 'damage');
                this.showDamageNumber(damage, true);
                
                const playerSprite = document.getElementById('player-battle');
                playerSprite.classList.add('damaged');
                
                setTimeout(() => {
                    enemySprite.classList.remove('attacking');
                    playerSprite.classList.remove('damaged');
                    this.updateBattleUI();
                    this.checkBattleEnd();
                    this.enableActions();
                }, 500);
            }, 300);
        }, 500);
    },
    
    checkBattleEnd() {
        if (this.enemy.hp <= 0) {
            this.inBattle = false;
            this.victory();
        } else if (this.player.hp <= 0) {
            this.inBattle = false;
            this.defeat();
        }
    },
    
    victory() {
        setTimeout(() => {
            this.addLog(`${this.enemy.name} 被击败了！`);
            
            // Calculate rewards
            const expGained = this.enemy.exp;
            const goldGained = this.enemy.gold;
            
            this.player.exp += expGained;
            this.player.gold += goldGained;
            
            // Check level up
            const expNeeded = this.player.level * 100;
            let leveledUp = false;
            
            if (this.player.exp >= expNeeded) {
                this.player.level++;
                this.player.exp -= expNeeded;
                
                // Increase stats
                this.player.maxHp += 10;
                this.player.hp = this.player.maxHp;
                this.player.maxMp += 5;
                this.player.mp = this.player.maxMp;
                this.player.attack += 3;
                this.player.defense += 2;
                
                leveledUp = true;
            }
            
            // Show victory screen
            document.getElementById('exp-gained').textContent = expGained;
            document.getElementById('gold-gained').textContent = goldGained;
            
            if (leveledUp) {
                document.getElementById('level-up-msg').style.display = 'block';
            } else {
                document.getElementById('level-up-msg').style.display = 'none';
            }
            
            this.showScreen('victory-screen');
        }, 1000);
    },
    
    defeat() {
        setTimeout(() => {
            this.addLog(`${this.player.name} 被击败了...`);
            this.showScreen('defeat-screen');
        }, 1000);
    },
    
    returnToTown() {
        // Restore HP and MP
        this.player.hp = this.player.maxHp;
        this.player.mp = this.player.maxMp;
        
        this.showScreen('game-screen');
        document.getElementById('battle-area').style.display = 'none';
        document.getElementById('town-area').style.display = 'block';
        
        this.updateBattleUI();
        
        // Clear battle log
        document.getElementById('battle-log').innerHTML = '<div class="log-entry">欢迎来到长安城！</div>';
    },
    
    rest() {
        this.player.hp = this.player.maxHp;
        this.player.mp = this.player.maxMp;
        this.updateBattleUI();
        alert('休息完毕！生命和法力已恢复！');
    },
    
    openShop() {
        alert('商店功能开发中...\n\n可以购买：\n- 药品（恢复生命）\n- 装备（提升属性）\n- 技能书（学习新技能）');
    },
    
    openInventory() {
        alert('背包功能开发中...\n\n当前状态：\n等级: ' + this.player.level + 
              '\n经验: ' + this.player.exp + '/' + (this.player.level * 100) +
              '\n金币: ' + this.player.gold);
    },
    
    restart() {
        this.showScreen('start-screen');
        this.player = null;
        this.enemy = null;
        this.inBattle = false;
    },
    
    disableActions() {
        const buttons = document.querySelectorAll('.action-btn');
        buttons.forEach(btn => btn.disabled = true);
    },
    
    enableActions() {
        const buttons = document.querySelectorAll('.action-btn');
        buttons.forEach(btn => btn.disabled = false);
    }
};

// Initialize game
window.addEventListener('load', () => {
    console.log('梦幻修仙游戏已加载！');
});
