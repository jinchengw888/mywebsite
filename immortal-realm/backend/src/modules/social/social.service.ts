import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Character, CharacterDocument } from '../../schemas/character.schema';

// 好友请求接口
export interface FriendRequest {
  id: string;
  fromId: string;
  fromName: string;
  toId: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: Date;
}

// 队伍接口
export interface Team {
  id: string;
  leaderId: string;
  members: string[]; // 角色ID数组
  maxMembers: number;
  createdAt: Date;
}

// 公会接口
export interface Guild {
  id: string;
  name: string;
  leaderId: string;
  members: GuildMember[];
  level: number;
  exp: number;
  maxMembers: number;
  announcement: string;
  createdAt: Date;
}

export interface GuildMember {
  characterId: string;
  role: 'leader' | 'officer' | 'member';
  contribution: number;
  joinedAt: Date;
}

@Injectable()
export class SocialService {
  private friendRequests: Map<string, FriendRequest> = new Map();
  private teams: Map<string, Team> = new Map();
  private guilds: Map<string, Guild> = new Map();

  constructor(
    @InjectModel(Character.name)
    private characterModel: Model<CharacterDocument>,
  ) {}

  /**
   * 发送好友请求
   */
  async sendFriendRequest(fromId: string, toName: string): Promise<FriendRequest> {
    const fromChar = await this.characterModel.findById(fromId);
    if (!fromChar) {
      throw new BadRequestException('角色不存在');
    }

    const toChar = await this.characterModel.findOne({ name: toName });
    if (!toChar) {
      throw new BadRequestException('目标角色不存在');
    }

    if (fromId === toChar._id.toString()) {
      throw new BadRequestException('不能添加自己为好友');
    }

    // 检查是否已经是好友
    if (fromChar.friends.includes(toChar._id.toString())) {
      throw new BadRequestException('已经是好友');
    }

    // 检查是否已发送过请求
    const existingRequest = Array.from(this.friendRequests.values()).find(
      req => req.fromId === fromId && req.toId === toChar._id.toString() && req.status === 'pending'
    );

    if (existingRequest) {
      throw new BadRequestException('已发送过好友请求');
    }

    const request: FriendRequest = {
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

  /**
   * 接受好友请求
   */
  async acceptFriendRequest(requestId: string): Promise<void> {
    const request = this.friendRequests.get(requestId);
    if (!request) {
      throw new BadRequestException('好友请求不存在');
    }

    if (request.status !== 'pending') {
      throw new BadRequestException('请求已处理');
    }

    const fromChar = await this.characterModel.findById(request.fromId);
    const toChar = await this.characterModel.findById(request.toId);

    if (!fromChar || !toChar) {
      throw new BadRequestException('角色不存在');
    }

    // 添加好友关系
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

  /**
   * 拒绝好友请求
   */
  async rejectFriendRequest(requestId: string): Promise<void> {
    const request = this.friendRequests.get(requestId);
    if (!request) {
      throw new BadRequestException('好友请求不存在');
    }

    request.status = 'rejected';
    this.friendRequests.set(requestId, request);
  }

  /**
   * 删除好友
   */
  async removeFriend(characterId: string, friendId: string): Promise<void> {
    const character = await this.characterModel.findById(characterId);
    const friend = await this.characterModel.findById(friendId);

    if (!character || !friend) {
      throw new BadRequestException('角色不存在');
    }

    // 移除好友关系
    character.friends = character.friends.filter(id => id !== friendId);
    friend.friends = friend.friends.filter(id => id !== characterId);

    await character.save();
    await friend.save();
  }

  /**
   * 获取好友列表
   */
  async getFriendList(characterId: string): Promise<any[]> {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new BadRequestException('角色不存在');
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
      online: true, // 实际需要从Redis或WebSocket获取在线状态
      location: friend.position?.mapId || 'unknown',
    }));
  }

  /**
   * 获取待处理的好友请求
   */
  getPendingRequests(characterId: string): FriendRequest[] {
    return Array.from(this.friendRequests.values()).filter(
      req => req.toId === characterId && req.status === 'pending'
    );
  }

  /**
   * 创建队伍
   */
  async createTeam(leaderId: string): Promise<Team> {
    const leader = await this.characterModel.findById(leaderId);
    if (!leader) {
      throw new BadRequestException('角色不存在');
    }

    // 检查是否已在队伍中
    const existingTeam = Array.from(this.teams.values()).find(
      team => team.members.includes(leaderId)
    );

    if (existingTeam) {
      throw new BadRequestException('已在队伍中');
    }

    const team: Team = {
      id: `team_${leaderId}_${Date.now()}`,
      leaderId,
      members: [leaderId],
      maxMembers: 5,
      createdAt: new Date(),
    };

    this.teams.set(team.id, team);
    return team;
  }

  /**
   * 邀请加入队伍
   */
  async inviteToTeam(teamId: string, targetId: string): Promise<Team> {
    const team = this.teams.get(teamId);
    if (!team) {
      throw new BadRequestException('队伍不存在');
    }

    if (team.members.length >= team.maxMembers) {
      throw new BadRequestException('队伍已满');
    }

    const target = await this.characterModel.findById(targetId);
    if (!target) {
      throw new BadRequestException('目标角色不存在');
    }

    // 检查目标是否已在队伍中
    const targetInTeam = Array.from(this.teams.values()).find(
      t => t.members.includes(targetId)
    );

    if (targetInTeam) {
      throw new BadRequestException('目标已在队伍中');
    }

    team.members.push(targetId);
    this.teams.set(teamId, team);
    return team;
  }

  /**
   * 离开队伍
   */
  async leaveTeam(teamId: string, characterId: string): Promise<void> {
    const team = this.teams.get(teamId);
    if (!team) {
      throw new BadRequestException('队伍不存在');
    }

    team.members = team.members.filter(id => id !== characterId);

    if (team.members.length === 0) {
      // 队伍为空，解散
      this.teams.delete(teamId);
    } else if (team.leaderId === characterId) {
      // 队长离开，转移队长
      team.leaderId = team.members[0];
      this.teams.set(teamId, team);
    } else {
      this.teams.set(teamId, team);
    }
  }

  /**
   * 获取队伍信息
   */
  async getTeamInfo(teamId: string): Promise<any> {
    const team = this.teams.get(teamId);
    if (!team) {
      throw new BadRequestException('队伍不存在');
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

  /**
   * 创建公会
   */
  async createGuild(leaderId: string, guildName: string): Promise<Guild> {
    const leader = await this.characterModel.findById(leaderId);
    if (!leader) {
      throw new BadRequestException('角色不存在');
    }

    if (leader.guildId) {
      throw new BadRequestException('已加入公会');
    }

    // 检查公会名是否已存在
    const existingGuild = Array.from(this.guilds.values()).find(
      g => g.name === guildName
    );

    if (existingGuild) {
      throw new BadRequestException('公会名已存在');
    }

    const createCost = 10000; // 创建公会消耗10000金币
    if (leader.coins < createCost) {
      throw new BadRequestException('金币不足');
    }

    leader.coins -= createCost;

    const guild: Guild = {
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

  /**
   * 加入公会
   */
  async joinGuild(characterId: string, guildId: string): Promise<Guild> {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new BadRequestException('角色不存在');
    }

    if (character.guildId) {
      throw new BadRequestException('已加入公会');
    }

    const guild = this.guilds.get(guildId);
    if (!guild) {
      throw new BadRequestException('公会不存在');
    }

    if (guild.members.length >= guild.maxMembers) {
      throw new BadRequestException('公会已满');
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

  /**
   * 离开公会
   */
  async leaveGuild(characterId: string): Promise<void> {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new BadRequestException('角色不存在');
    }

    if (!character.guildId) {
      throw new BadRequestException('未加入公会');
    }

    const guild = this.guilds.get(character.guildId);
    if (!guild) {
      throw new BadRequestException('公会不存在');
    }

    const member = guild.members.find(m => m.characterId === characterId);
    if (member?.role === 'leader') {
      throw new BadRequestException('会长不能直接离开公会，请先转让会长或解散公会');
    }

    guild.members = guild.members.filter(m => m.characterId !== characterId);
    this.guilds.set(guild.id, guild);

    character.guildId = undefined;
    await character.save();
  }

  /**
   * 获取公会信息
   */
  async getGuildInfo(guildId: string): Promise<any> {
    const guild = this.guilds.get(guildId);
    if (!guild) {
      throw new BadRequestException('公会不存在');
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

  /**
   * 获取公会列表
   */
  getGuildList(): Guild[] {
    return Array.from(this.guilds.values());
  }
}
