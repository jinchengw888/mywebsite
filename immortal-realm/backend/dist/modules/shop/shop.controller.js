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
exports.ShopController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const shop_service_1 = require("./shop.service");
let ShopController = class ShopController {
    constructor(shopService) {
        this.shopService = shopService;
    }
    getAllShops() {
        return {
            success: true,
            data: this.shopService.getShopItems(),
        };
    }
    async getAvailableItems(characterId, shopType) {
        const items = await this.shopService.getAvailableItems(characterId, shopType);
        return {
            success: true,
            data: {
                shopType,
                items,
                total: items.length,
            },
        };
    }
    async buyItem(characterId, body) {
        const result = await this.shopService.buyItem(characterId, body.shopType, body.itemId, body.quantity || 1);
        return {
            success: true,
            message: '购买成功',
            data: {
                item: result.item,
                totalCost: result.totalCost,
                character: {
                    coins: result.character.coins,
                    gems: result.character.gems,
                    inventory: result.character.inventory,
                },
            },
        };
    }
    async sellItem(characterId, body) {
        const result = await this.shopService.sellItem(characterId, body.itemId, body.quantity || 1);
        return {
            success: true,
            message: `出售成功，获得 ${result.coinsGained} 金币`,
            data: {
                coinsGained: result.coinsGained,
                character: {
                    coins: result.character.coins,
                    inventory: result.character.inventory,
                },
            },
        };
    }
    async sellMultipleItems(characterId, body) {
        const result = await this.shopService.sellMultipleItems(characterId, body.items);
        return {
            success: true,
            message: `批量出售成功，获得 ${result.totalCoinsGained} 金币`,
            data: {
                totalCoinsGained: result.totalCoinsGained,
                character: {
                    coins: result.character.coins,
                    inventory: result.character.inventory,
                },
            },
        };
    }
};
exports.ShopController = ShopController;
__decorate([
    (0, common_1.Get)('all'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ShopController.prototype, "getAllShops", null);
__decorate([
    (0, common_1.Get)(':characterId/:shopType'),
    __param(0, (0, common_1.Param)('characterId')),
    __param(1, (0, common_1.Param)('shopType')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ShopController.prototype, "getAvailableItems", null);
__decorate([
    (0, common_1.Post)(':characterId/buy'),
    __param(0, (0, common_1.Param)('characterId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ShopController.prototype, "buyItem", null);
__decorate([
    (0, common_1.Post)(':characterId/sell'),
    __param(0, (0, common_1.Param)('characterId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ShopController.prototype, "sellItem", null);
__decorate([
    (0, common_1.Post)(':characterId/sell-multiple'),
    __param(0, (0, common_1.Param)('characterId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ShopController.prototype, "sellMultipleItems", null);
exports.ShopController = ShopController = __decorate([
    (0, common_1.Controller)('shop'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [shop_service_1.ShopService])
], ShopController);
//# sourceMappingURL=shop.controller.js.map