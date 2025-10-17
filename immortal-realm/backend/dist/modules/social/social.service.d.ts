import { Model } from 'mongoose';
import { CharacterDocument } from '../../schemas/character.schema';
export interface FriendRequest {
    id: string;
    fromId: string;
    fromName: string;
    toId: string;
    status: 'pending' | 'accepted' | 'rejected';
    createdAt: Date;
}
export interface Team {
    id: string;
    leaderId: string;
    members: string[];
    maxMembers: number;
    createdAt: Date;
}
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
export declare class SocialService {
    private characterModel;
    private friendRequests;
    private teams;
    private guilds;
    constructor(characterModel: Model<CharacterDocument>);
    sendFriendRequest(fromId: string, toName: string): Promise<FriendRequest>;
    acceptFriendRequest(requestId: string): Promise<void>;
    rejectFriendRequest(requestId: string): Promise<void>;
    removeFriend(characterId: string, friendId: string): Promise<void>;
    getFriendList(characterId: string): Promise<any[]>;
    getPendingRequests(characterId: string): FriendRequest[];
    createTeam(leaderId: string): Promise<Team>;
    inviteToTeam(teamId: string, targetId: string): Promise<Team>;
    leaveTeam(teamId: string, characterId: string): Promise<void>;
    getTeamInfo(teamId: string): Promise<any>;
    createGuild(leaderId: string, guildName: string): Promise<Guild>;
    joinGuild(characterId: string, guildId: string): Promise<Guild>;
    leaveGuild(characterId: string): Promise<void>;
    getGuildInfo(guildId: string): Promise<any>;
    getGuildList(): Guild[];
}
