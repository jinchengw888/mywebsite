import { Controller, Get, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SocialService } from './social.service';

@Controller('social')
@UseGuards(JwtAuthGuard)
export class SocialController {
  constructor(private readonly socialService: SocialService) {}

  // ========== 好友系统 ==========

  /**
   * 发送好友请求
   */
  @Post('friend/request')
  async sendFriendRequest(@Body() body: { fromId: string; toName: string }) {
    const request = await this.socialService.sendFriendRequest(body.fromId, body.toName);
    return {
      success: true,
      message: '好友请求已发送',
      data: request,
    };
  }

  /**
   * 接受好友请求
   */
  @Post('friend/accept/:requestId')
  async acceptFriendRequest(@Param('requestId') requestId: string) {
    await this.socialService.acceptFriendRequest(requestId);
    return {
      success: true,
      message: '已接受好友请求',
    };
  }

  /**
   * 拒绝好友请求
   */
  @Post('friend/reject/:requestId')
  async rejectFriendRequest(@Param('requestId') requestId: string) {
    await this.socialService.rejectFriendRequest(requestId);
    return {
      success: true,
      message: '已拒绝好友请求',
    };
  }

  /**
   * 删除好友
   */
  @Delete('friend/:characterId/:friendId')
  async removeFriend(
    @Param('characterId') characterId: string,
    @Param('friendId') friendId: string,
  ) {
    await this.socialService.removeFriend(characterId, friendId);
    return {
      success: true,
      message: '已删除好友',
    };
  }

  /**
   * 获取好友列表
   */
  @Get('friend/:characterId')
  async getFriendList(@Param('characterId') characterId: string) {
    const friends = await this.socialService.getFriendList(characterId);
    return {
      success: true,
      data: {
        friends,
        total: friends.length,
      },
    };
  }

  /**
   * 获取待处理的好友请求
   */
  @Get('friend/requests/:characterId')
  getPendingRequests(@Param('characterId') characterId: string) {
    const requests = this.socialService.getPendingRequests(characterId);
    return {
      success: true,
      data: {
        requests,
        total: requests.length,
      },
    };
  }

  // ========== 队伍系统 ==========

  /**
   * 创建队伍
   */
  @Post('team/create')
  async createTeam(@Body() body: { leaderId: string }) {
    const team = await this.socialService.createTeam(body.leaderId);
    return {
      success: true,
      message: '队伍创建成功',
      data: team,
    };
  }

  /**
   * 邀请加入队伍
   */
  @Post('team/:teamId/invite')
  async inviteToTeam(
    @Param('teamId') teamId: string,
    @Body() body: { targetId: string },
  ) {
    const team = await this.socialService.inviteToTeam(teamId, body.targetId);
    return {
      success: true,
      message: '邀请成功',
      data: team,
    };
  }

  /**
   * 离开队伍
   */
  @Post('team/:teamId/leave')
  async leaveTeam(
    @Param('teamId') teamId: string,
    @Body() body: { characterId: string },
  ) {
    await this.socialService.leaveTeam(teamId, body.characterId);
    return {
      success: true,
      message: '已离开队伍',
    };
  }

  /**
   * 获取队伍信息
   */
  @Get('team/:teamId')
  async getTeamInfo(@Param('teamId') teamId: string) {
    const team = await this.socialService.getTeamInfo(teamId);
    return {
      success: true,
      data: team,
    };
  }

  // ========== 公会系统 ==========

  /**
   * 创建公会
   */
  @Post('guild/create')
  async createGuild(@Body() body: { leaderId: string; guildName: string }) {
    const guild = await this.socialService.createGuild(body.leaderId, body.guildName);
    return {
      success: true,
      message: '公会创建成功',
      data: guild,
    };
  }

  /**
   * 加入公会
   */
  @Post('guild/:guildId/join')
  async joinGuild(
    @Param('guildId') guildId: string,
    @Body() body: { characterId: string },
  ) {
    const guild = await this.socialService.joinGuild(body.characterId, guildId);
    return {
      success: true,
      message: '加入公会成功',
      data: guild,
    };
  }

  /**
   * 离开公会
   */
  @Post('guild/leave')
  async leaveGuild(@Body() body: { characterId: string }) {
    await this.socialService.leaveGuild(body.characterId);
    return {
      success: true,
      message: '已离开公会',
    };
  }

  /**
   * 获取公会信息
   */
  @Get('guild/:guildId')
  async getGuildInfo(@Param('guildId') guildId: string) {
    const guild = await this.socialService.getGuildInfo(guildId);
    return {
      success: true,
      data: guild,
    };
  }

  /**
   * 获取公会列表
   */
  @Get('guild/list/all')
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
}
