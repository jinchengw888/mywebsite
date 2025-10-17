"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShopService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const character_schema_1 = require("../../schemas/character.schema");
const item_schema_1 = require("../../schemas/item.schema");
let ShopService = class ShopService {
    constructor(characterModel, itemModel) {
        this.characterModel = characterModel;
        this.itemModel = itemModel;
    }
    getShopItems() {
        return {
            general: [
                {
                    id: 'hp_potion_small',
                    name: '小型生命药水',
                    description: '恢复500点生命值',
                    type: 'consumable',
                    rarity: 'common',
                    price: { coins: 100 },
                    stock: -1,
                    refreshDaily: false,
                    levelRequirement: 1,
                },
                {
                    id: 'hp_potion_medium',
                    name: '中型生命药水',
                    description: '恢复1500点生命值',
                    type: 'consumable',
                    rarity: 'uncommon',
                    price: { coins: 300 },
                    stock: -1,
                    refreshDaily: false,
                    levelRequirement: 10,
                },
                {
                    id: 'hp_potion_large',
                    name: '大型生命药水',
                    description: '恢复3000点生命值',
                    type: 'consumable',
                    rarity: 'rare',
                    price: { coins: 800 },
                    stock: -1,
                    refreshDaily: false,
                    levelRequirement: 30,
                },
                {
                    id: 'mp_potion_small',
                    name: '小型法力药水',
                    description: '恢复300点法力值',
                    type: 'consumable',
                    rarity: 'common',
                    price: { coins: 80 },
                    stock: -1,
                    refreshDaily: false,
                    levelRequirement: 1,
                },
                {
                    id: 'mp_potion_medium',
                    name: '中型法力药水',
                    description: '恢复1000点法力值',
                    type: 'consumable',
                    rarity: 'uncommon',
                    price: { coins: 250 },
                    stock: -1,
                    refreshDaily: false,
                    levelRequirement: 10,
                },
                {
                    id: 'revive_scroll',
                    name: '复活卷轴',
                    description: '复活一个死亡的队友',
                    type: 'consumable',
                    rarity: 'rare',
                    price: { coins: 1000 },
                    stock: -1,
                    refreshDaily: false,
                    levelRequirement: 20,
                },
            ],
            equipment: [
                {
                    id: 'iron_sword',
                    name: '铁剑',
                    description: '普通的铁制长剑',
                    type: 'equipment',
                    rarity: 'common',
                    price: { coins: 500 },
                    stock: -1,
                    refreshDaily: false,
                    levelRequirement: 1,
                },
                {
                    id: 'steel_sword',
                    name: '钢剑',
                    description: '精钢打造的长剑',
                    type: 'equipment',
                    rarity: 'uncommon',
                    price: { coins: 2000 },
                    stock: -1,
                    refreshDaily: false,
                    levelRequirement: 10,
                },
                {
                    id: 'mithril_sword',
                    name: '秘银剑',
                    description: '秘银锻造的神兵',
                    type: 'equipment',
                    rarity: 'rare',
                    price: { coins: 10000 },
                    stock: -1,
                    refreshDaily: false,
                    levelRequirement: 30,
                },
            ],
            gem: [
                {
                    id: 'gem_atk_1',
                    name: '攻击宝石Lv.1',
                    description: '增加10点攻击力',
                    type: 'gem',
                    rarity: 'common',
                    price: { coins: 500 },
                    stock: -1,
                    refreshDaily: false,
                    levelRequirement: 10,
                },
                {
                    id: 'gem_atk_2',
                    name: '攻击宝石Lv.2',
                    description: '增加25点攻击力',
                    type: 'gem',
                    rarity: 'uncommon',
                    price: { coins: 1500 },
                    stock: -1,
                    refreshDaily: false,
                    levelRequirement: 20,
                },
                {
                    id: 'gem_def_1',
                    name: '防御宝石Lv.1',
                    description: '增加10点防御力',
                    type: 'gem',
                    rarity: 'common',
                    price: { coins: 500 },
                    stock: -1,
                    refreshDaily: false,
                    levelRequirement: 10,
                },
                {
                    id: 'gem_hp_1',
                    name: '生命宝石Lv.1',
                    description: '增加100点生命值',
                    type: 'gem',
                    rarity: 'common',
                    price: { coins: 600 },
                    stock: -1,
                    refreshDaily: false,
                    levelRequirement: 10,
                },
            ],
            special: [
                {
                    id: 'exp_scroll',
                    name: '经验卷轴',
                    description: '获得5000点经验值',
                    type: 'special',
                    rarity: 'rare',
                    price: { gems: 50 },
                    stock: 10,
                    refreshDaily: true,
                    levelRequirement: 1,
                },
                {
                    id: 'skill_reset_scroll',
                    name: '技能重置卷轴',
                    description: '重置所有技能点',
                    type: 'special',
                    rarity: 'epic',
                    price: { gems: 100 },
                    stock: -1,
                    refreshDaily: false,
                    levelRequirement: 15,
                },
                {
                    id: 'stamina_potion',
                    name: '体力药水',
                    description: '恢复60点体力',
                    type: 'special',
                    rarity: 'uncommon',
                    price: { gems: 20 },
                    stock: 5,
                    refreshDaily: true,
                    levelRequirement: 1,
                },
                {
                    id: 'lucky_charm',
                    name: '幸运符',
                    description: '提升1小时内的掉落率50%',
                    type: 'special',
                    rarity: 'rare',
                    price: { gems: 80 },
                    stock: 3,
                    refreshDaily: true,
                    levelRequirement: 20,
                },
            ],
        };
    }
    async buyItem(characterId, shopType, itemId, quantity = 1) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.BadRequestException('角色不存在');
        }
        const shops = this.getShopItems();
        const shop = shops[shopType];
        if (!shop) {
            throw new common_1.BadRequestException('商店不存在');
        }
        const item = shop.find(i => i.id === itemId);
        if (!item) {
            throw new common_1.BadRequestException('商品不存在');
        }
        if (character.level < item.levelRequirement) {
            throw new common_1.BadRequestException(`需要等级 ${item.levelRequirement}`);
        }
        if (item.vipRequirement && (!character['vipLevel'] || character['vipLevel'] < item.vipRequirement)) {
            throw new common_1.BadRequestException(`需要VIP ${item.vipRequirement}`);
        }
        const totalCost = {};
        if (item.price.coins) {
            totalCost.coins = item.price.coins * quantity;
        }
        if (item.price.gems) {
            totalCost.gems = item.price.gems * quantity;
        }
        if (totalCost.coins && character.coins < totalCost.coins) {
            throw new common_1.BadRequestException('金币不足');
        }
        if (totalCost.gems && character.gems < totalCost.gems) {
            throw new common_1.BadRequestException('仙玉不足');
        }
        if (totalCost.coins) {
            character.coins -= totalCost.coins;
        }
        if (totalCost.gems) {
            character.gems -= totalCost.gems;
        }
        const existingItem = character.inventory.find(i => i.itemId === itemId);
        if (existingItem) {
            existingItem.quantity += quantity;
        }
        else {
            character.inventory.push({ itemId, quantity });
        }
        await character.save();
        return { character, item, totalCost };
    }
    async sellItem(characterId, itemId, quantity = 1) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.BadRequestException('角色不存在');
        }
        const itemIndex = character.inventory.findIndex(i => i.itemId === itemId && i.quantity >= quantity);
        if (itemIndex === -1) {
            throw new common_1.BadRequestException('物品数量不足');
        }
        const shops = this.getShopItems();
        let itemData = null;
        for (const shopType in shops) {
            const found = shops[shopType].find(i => i.id === itemId);
            if (found) {
                itemData = found;
                break;
            }
        }
        if (!itemData || !itemData.price.coins) {
            throw new common_1.BadRequestException('该物品无法出售');
        }
        const sellPrice = Math.floor(itemData.price.coins * 0.5);
        const coinsGained = sellPrice * quantity;
        character.inventory[itemIndex].quantity -= quantity;
        if (character.inventory[itemIndex].quantity === 0) {
            character.inventory.splice(itemIndex, 1);
        }
        character.coins += coinsGained;
        await character.save();
        return { character, coinsGained };
    }
    async sellMultipleItems(characterId, items) {
        let totalCoinsGained = 0;
        for (const item of items) {
            const result = await this.sellItem(characterId, item.itemId, item.quantity);
            totalCoinsGained += result.coinsGained;
        }
        const character = await this.characterModel.findById(characterId);
        return { character, totalCoinsGained };
    }
    async getAvailableItems(characterId, shopType) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.BadRequestException('角色不存在');
        }
        const shops = this.getShopItems();
        const shop = shops[shopType];
        if (!shop) {
            throw new common_1.BadRequestException('商店不存在');
        }
        return shop.filter(item => {
            if (item.levelRequirement > character.level)
                return false;
            if (item.vipRequirement && (!character['vipLevel'] || character['vipLevel'] < item.vipRequirement)) {
                return false;
            }
            return true;
        });
    }
};
exports.ShopService = ShopService;
exports.ShopService = ShopService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(character_schema_1.Character.name)),
    __param(1, (0, mongoose_1.InjectModel)(item_schema_1.Item.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], ShopService);
//# sourceMappingURL=shop.service.js.map