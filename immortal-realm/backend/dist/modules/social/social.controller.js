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
exports.SocialController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const social_service_1 = require("./social.service");
let SocialController = class SocialController {
    constructor(socialService) {
        this.socialService = socialService;
    }
    async sendFriendRequest(body) {
        const request = await this.socialService.sendFriendRequest(body.fromId, body.toName);
        return {
            success: true,
            message: '好友请求已发送',
            data: request,
        };
    }
    async acceptFriendRequest(requestId) {
        await this.socialService.acceptFriendRequest(requestId);
        return {
            success: true,
            message: '已接受好友请求',
        };
    }
    async rejectFriendRequest(requestId) {
        await this.socialService.rejectFriendRequest(requestId);
        return {
            success: true,
            message: '已拒绝好友请求',
        };
    }
    async removeFriend(characterId, friendId) {
        await this.socialService.removeFriend(characterId, friendId);
        return {
            success: true,
            message: '已删除好友',
        };
    }
    async getFriendList(characterId) {
        const friends = await this.socialService.getFriendList(characterId);
        return {
            success: true,
            data: {
                friends,
                total: friends.length,
            },
        };
    }
    getPendingRequests(characterId) {
        const requests = this.socialService.getPendingRequests(characterId);
        return {
            success: true,
            data: {
                requests,
                total: requests.length,
            },
        };
    }
    async createTeam(body) {
        const team = await this.socialService.createTeam(body.leaderId);
        return {
            success: true,
            message: '队伍创建成功',
            data: team,
        };
    }
    async inviteToTeam(teamId, body) {
        const team = await this.socialService.inviteToTeam(teamId, body.targetId);
        return {
            success: true,
            message: '邀请成功',
            data: team,
        };
    }
    async leaveTeam(teamId, body) {
        await this.socialService.leaveTeam(teamId, body.characterId);
        return {
            success: true,
            message: '已离开队伍',
        };
    }
    async getTeamInfo(teamId) {
        const team = await this.socialService.getTeamInfo(teamId);
        return {
            success: true,
            data: team,
        };
    }
    async createGuild(body) {
        const guild = await this.socialService.createGuild(body.leaderId, body.guildName);
        return {
            success: true,
            message: '公会创建成功',
            data: guild,
        };
    }
    async joinGuild(guildId, body) {
        const guild = await this.socialService.joinGuild(body.characterId, guildId);
        return {
            success: true,
            message: '加入公会成功',
            data: guild,
        };
    }
    async leaveGuild(body) {
        await this.socialService.leaveGuild(body.characterId);
        return {
            success: true,
            message: '已离开公会',
        };
    }
    async getGuildInfo(guildId) {
        const guild = await this.socialService.getGuildInfo(guildId);
        return {
            success: true,
            data: guild,
        };
    }
    getGuildList() {
        const guilds = this.socialService.getGuildList();
        return {
            success: true,
            data: {
                guilds,
                total: guilds.length,
            },
        };
    }
};
exports.SocialController = SocialController;
__decorate([
    (0, common_1.Post)('friend/request'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SocialController.prototype, "sendFriendRequest", null);
__decorate([
    (0, common_1.Post)('friend/accept/:requestId'),
    __param(0, (0, common_1.Param)('requestId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SocialController.prototype, "acceptFriendRequest", null);
__decorate([
    (0, common_1.Post)('friend/reject/:requestId'),
    __param(0, (0, common_1.Param)('requestId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SocialController.prototype, "rejectFriendRequest", null);
__decorate([
    (0, common_1.Delete)('friend/:characterId/:friendId'),
    __param(0, (0, common_1.Param)('characterId')),
    __param(1, (0, common_1.Param)('friendId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], SocialController.prototype, "removeFriend", null);
__decorate([
    (0, common_1.Get)('friend/:characterId'),
    __param(0, (0, common_1.Param)('characterId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SocialController.prototype, "getFriendList", null);
__decorate([
    (0, common_1.Get)('friend/requests/:characterId'),
    __param(0, (0, common_1.Param)('characterId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "getPendingRequests", null);
__decorate([
    (0, common_1.Post)('team/create'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SocialController.prototype, "createTeam", null);
__decorate([
    (0, common_1.Post)('team/:teamId/invite'),
    __param(0, (0, common_1.Param)('teamId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], SocialController.prototype, "inviteToTeam", null);
__decorate([
    (0, common_1.Post)('team/:teamId/leave'),
    __param(0, (0, common_1.Param)('teamId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], SocialController.prototype, "leaveTeam", null);
__decorate([
    (0, common_1.Get)('team/:teamId'),
    __param(0, (0, common_1.Param)('teamId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SocialController.prototype, "getTeamInfo", null);
__decorate([
    (0, common_1.Post)('guild/create'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SocialController.prototype, "createGuild", null);
__decorate([
    (0, common_1.Post)('guild/:guildId/join'),
    __param(0, (0, common_1.Param)('guildId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], SocialController.prototype, "joinGuild", null);
__decorate([
    (0, common_1.Post)('guild/leave'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SocialController.prototype, "leaveGuild", null);
__decorate([
    (0, common_1.Get)('guild/:guildId'),
    __param(0, (0, common_1.Param)('guildId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SocialController.prototype, "getGuildInfo", null);
__decorate([
    (0, common_1.Get)('guild/list/all'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "getGuildList", null);
exports.SocialController = SocialController = __decorate([
    (0, common_1.Controller)('social'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [social_service_1.SocialService])
], SocialController);
//# sourceMappingURL=social.controller.js.map