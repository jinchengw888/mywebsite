import { SocialService } from './social.service';
export declare class SocialController {
    private readonly socialService;
    constructor(socialService: SocialService);
    sendFriendRequest(body: {
        fromId: string;
        toName: string;
    }): Promise<{
        success: boolean;
        message: string;
        data: import("./social.service").FriendRequest;
    }>;
    acceptFriendRequest(requestId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    rejectFriendRequest(requestId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    removeFriend(characterId: string, friendId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    getFriendList(characterId: string): Promise<{
        success: boolean;
        data: {
            friends: any[];
            total: number;
        };
    }>;
    getPendingRequests(characterId: string): {
        success: boolean;
        data: {
            requests: import("./social.service").FriendRequest[];
            total: number;
        };
    };
    createTeam(body: {
        leaderId: string;
    }): Promise<{
        success: boolean;
        message: string;
        data: import("./social.service").Team;
    }>;
    inviteToTeam(teamId: string, body: {
        targetId: string;
    }): Promise<{
        success: boolean;
        message: string;
        data: import("./social.service").Team;
    }>;
    leaveTeam(teamId: string, body: {
        characterId: string;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
    getTeamInfo(teamId: string): Promise<{
        success: boolean;
        data: any;
    }>;
    createGuild(body: {
        leaderId: string;
        guildName: string;
    }): Promise<{
        success: boolean;
        message: string;
        data: import("./social.service").Guild;
    }>;
    joinGuild(guildId: string, body: {
        characterId: string;
    }): Promise<{
        success: boolean;
        message: string;
        data: import("./social.service").Guild;
    }>;
    leaveGuild(body: {
        characterId: string;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
    getGuildInfo(guildId: string): Promise<{
        success: boolean;
        data: any;
    }>;
    getGuildList(): {
        success: boolean;
        data: {
            guilds: import("./social.service").Guild[];
            total: number;
        };
    };
}
