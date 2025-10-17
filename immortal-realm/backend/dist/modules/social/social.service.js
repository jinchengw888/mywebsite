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
exports.SocialService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const character_schema_1 = require("../../schemas/character.schema");
let SocialService = class SocialService {
    constructor(characterModel) {
        this.characterModel = characterModel;
        this.friendRequests = new Map();
        this.teams = new Map();
        this.guilds = new Map();
    }
    async sendFriendRequest(fromId, toName) {
        const fromChar = await this.characterModel.findById(fromId);
        if (!fromChar) {
            throw new common_1.BadRequestException('角色不存在');
        }
        const toChar = await this.characterModel.findOne({ name: toName });
        if (!toChar) {
            throw new common_1.BadRequestException('目标角色不存在');
        }
        if (fromId === toChar._id.toString()) {
            throw new common_1.BadRequestException('不能添加自己为好友');
        }
        if (fromChar.friends.includes(toChar._id.toString())) {
            throw new common_1.BadRequestException('已经是好友');
        }
        const existingRequest = Array.from(this.friendRequests.values()).find(req => req.fromId === fromId && req.toId === toChar._id.toString() && req.status === 'pending');
        if (existingRequest) {
            throw new common_1.BadRequestException('已发送过好友请求');
        }
        const request = {
            id: `${fromId}_${toChar._id}_${Date.now()}`,
            fromId,
            fromName: fromChar.name,
            toId: toChar._id.toString(),
            status: 'pending',
            createdAt: new Date(),
        };
        this.friendRequests.set(request.id, request);
        return request;
    }
    async acceptFriendRequest(requestId) {
        const request = this.friendRequests.get(requestId);
        if (!request) {
            throw new common_1.BadRequestException('好友请求不存在');
        }
        if (request.status !== 'pending') {
            throw new common_1.BadRequestException('请求已处理');
        }
        const fromChar = await this.characterModel.findById(request.fromId);
        const toChar = await this.characterModel.findById(request.toId);
        if (!fromChar || !toChar) {
            throw new common_1.BadRequestException('角色不存在');
        }
        if (!fromChar.friends.includes(request.toId)) {
            fromChar.friends.push(request.toId);
        }
        if (!toChar.friends.includes(request.fromId)) {
            toChar.friends.push(request.fromId);
        }
        await fromChar.save();
        await toChar.save();
        request.status = 'accepted';
        this.friendRequests.set(requestId, request);
    }
    async rejectFriendRequest(requestId) {
        const request = this.friendRequests.get(requestId);
        if (!request) {
            throw new common_1.BadRequestException('好友请求不存在');
        }
        request.status = 'rejected';
        this.friendRequests.set(requestId, request);
    }
    async removeFriend(characterId, friendId) {
        const character = await this.characterModel.findById(characterId);
        const friend = await this.characterModel.findById(friendId);
        if (!character || !friend) {
            throw new common_1.BadRequestException('角色不存在');
        }
        character.friends = character.friends.filter(id => id !== friendId);
        friend.friends = friend.friends.filter(id => id !== characterId);
        await character.save();
        await friend.save();
    }
    async getFriendList(characterId) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.BadRequestException('角色不存在');
        }
        const friends = await this.characterModel
            .find({ _id: { $in: character.friends } })
            .select('name level sect race position')
            .lean();
        return friends.map(friend => ({
            id: friend._id,
            name: friend.name,
            level: friend.level,
            sect: friend.sect,
            race: friend.race,
            online: true,
            location: friend.position?.mapId || 'unknown',
        }));
    }
    getPendingRequests(characterId) {
        return Array.from(this.friendRequests.values()).filter(req => req.toId === characterId && req.status === 'pending');
    }
    async createTeam(leaderId) {
        const leader = await this.characterModel.findById(leaderId);
        if (!leader) {
            throw new common_1.BadRequestException('角色不存在');
        }
        const existingTeam = Array.from(this.teams.values()).find(team => team.members.includes(leaderId));
        if (existingTeam) {
            throw new common_1.BadRequestException('已在队伍中');
        }
        const team = {
            id: `team_${leaderId}_${Date.now()}`,
            leaderId,
            members: [leaderId],
            maxMembers: 5,
            createdAt: new Date(),
        };
        this.teams.set(team.id, team);
        return team;
    }
    async inviteToTeam(teamId, targetId) {
        const team = this.teams.get(teamId);
        if (!team) {
            throw new common_1.BadRequestException('队伍不存在');
        }
        if (team.members.length >= team.maxMembers) {
            throw new common_1.BadRequestException('队伍已满');
        }
        const target = await this.characterModel.findById(targetId);
        if (!target) {
            throw new common_1.BadRequestException('目标角色不存在');
        }
        const targetInTeam = Array.from(this.teams.values()).find(t => t.members.includes(targetId));
        if (targetInTeam) {
            throw new common_1.BadRequestException('目标已在队伍中');
        }
        team.members.push(targetId);
        this.teams.set(teamId, team);
        return team;
    }
    async leaveTeam(teamId, characterId) {
        const team = this.teams.get(teamId);
        if (!team) {
            throw new common_1.BadRequestException('队伍不存在');
        }
        team.members = team.members.filter(id => id !== characterId);
        if (team.members.length === 0) {
            this.teams.delete(teamId);
        }
        else if (team.leaderId === characterId) {
            team.leaderId = team.members[0];
            this.teams.set(teamId, team);
        }
        else {
            this.teams.set(teamId, team);
        }
    }
    async getTeamInfo(teamId) {
        const team = this.teams.get(teamId);
        if (!team) {
            throw new common_1.BadRequestException('队伍不存在');
        }
        const members = await this.characterModel
            .find({ _id: { $in: team.members } })
            .select('name level sect hp maxHp mp maxMp')
            .lean();
        return {
            id: team.id,
            leaderId: team.leaderId,
            members: members.map(m => ({
                id: m._id,
                name: m.name,
                level: m.level,
                sect: m.sect,
                hp: m.hp,
                maxHp: m.maxHp,
                mp: m.mp,
                maxMp: m.maxMp,
                isLeader: m._id.toString() === team.leaderId,
            })),
            maxMembers: team.maxMembers,
            createdAt: team.createdAt,
        };
    }
    async createGuild(leaderId, guildName) {
        const leader = await this.characterModel.findById(leaderId);
        if (!leader) {
            throw new common_1.BadRequestException('角色不存在');
        }
        if (leader.guildId) {
            throw new common_1.BadRequestException('已加入公会');
        }
        const existingGuild = Array.from(this.guilds.values()).find(g => g.name === guildName);
        if (existingGuild) {
            throw new common_1.BadRequestException('公会名已存在');
        }
        const createCost = 10000;
        if (leader.coins < createCost) {
            throw new common_1.BadRequestException('金币不足');
        }
        leader.coins -= createCost;
        const guild = {
            id: `guild_${Date.now()}`,
            name: guildName,
            leaderId,
            members: [{
                    characterId: leaderId,
                    role: 'leader',
                    contribution: 0,
                    joinedAt: new Date(),
                }],
            level: 1,
            exp: 0,
            maxMembers: 30,
            announcement: '欢迎加入公会！',
            createdAt: new Date(),
        };
        this.guilds.set(guild.id, guild);
        leader.guildId = guild.id;
        await leader.save();
        return guild;
    }
    async joinGuild(characterId, guildId) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.BadRequestException('角色不存在');
        }
        if (character.guildId) {
            throw new common_1.BadRequestException('已加入公会');
        }
        const guild = this.guilds.get(guildId);
        if (!guild) {
            throw new common_1.BadRequestException('公会不存在');
        }
        if (guild.members.length >= guild.maxMembers) {
            throw new common_1.BadRequestException('公会已满');
        }
        guild.members.push({
            characterId,
            role: 'member',
            contribution: 0,
            joinedAt: new Date(),
        });
        this.guilds.set(guildId, guild);
        character.guildId = guildId;
        await character.save();
        return guild;
    }
    async leaveGuild(characterId) {
        const character = await this.characterModel.findById(characterId);
        if (!character) {
            throw new common_1.BadRequestException('角色不存在');
        }
        if (!character.guildId) {
            throw new common_1.BadRequestException('未加入公会');
        }
        const guild = this.guilds.get(character.guildId);
        if (!guild) {
            throw new common_1.BadRequestException('公会不存在');
        }
        const member = guild.members.find(m => m.characterId === characterId);
        if (member?.role === 'leader') {
            throw new common_1.BadRequestException('会长不能直接离开公会，请先转让会长或解散公会');
        }
        guild.members = guild.members.filter(m => m.characterId !== characterId);
        this.guilds.set(guild.id, guild);
        character.guildId = undefined;
        await character.save();
    }
    async getGuildInfo(guildId) {
        const guild = this.guilds.get(guildId);
        if (!guild) {
            throw new common_1.BadRequestException('公会不存在');
        }
        const memberIds = guild.members.map(m => m.characterId);
        const characters = await this.characterModel
            .find({ _id: { $in: memberIds } })
            .select('name level sect')
            .lean();
        const membersWithDetails = guild.members.map(member => {
            const char = characters.find(c => c._id.toString() === member.characterId);
            return {
                ...member,
                name: char?.name || 'Unknown',
                level: char?.level || 0,
                sect: char?.sect || 'unknown',
            };
        });
        return {
            ...guild,
            members: membersWithDetails,
        };
    }
    getGuildList() {
        return Array.from(this.guilds.values());
    }
};
exports.SocialService = SocialService;
exports.SocialService = SocialService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(character_schema_1.Character.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], SocialService);
//# sourceMappingURL=social.service.js.map