import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CharacterQuest, CharacterQuestDocument } from '../../schemas/character-quest.schema';
import { Character, CharacterDocument } from '../../schemas/character.schema';
import { Item, ItemDocument } from '../../schemas/item.schema';
import { AuditLog, AuditLogDocument } from '../../schemas/audit-log.schema';
import { AcceptQuestDto } from './dto/accept-quest.dto';
import { CompleteQuestDto } from './dto/complete-quest.dto';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class QuestService {
  private questTemplates: any[];

  constructor(
    @InjectModel(CharacterQuest.name) private questModel: Model<CharacterQuestDocument>,
    @InjectModel(Character.name) private characterModel: Model<CharacterDocument>,
    @InjectModel(Item.name) private itemModel: Model<ItemDocument>,
    @InjectModel(AuditLog.name) private auditLogModel: Model<AuditLogDocument>,
  ) {
    // 加载任务模板
    const questsPath = path.join(__dirname, '../../../../data/quests.json');
    const questsData = JSON.parse(fs.readFileSync(questsPath, 'utf-8'));
    this.questTemplates = questsData.quests;
  }

  /**
   * 获取所有日常任务
   */
  async getDailyQuests(characterId: string): Promise<any[]> {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new NotFoundException('角色不存在');
    }

    // 获取所有日常任务模板
    const dailyQuests = this.questTemplates.filter(q => q.type === 'daily');

    // 获取角色的任务进度
    const characterQuests = await this.questModel.find({
      characterId,
      questId: { $in: dailyQuests.map(q => q.id) },
    });

    // 合并模板和进度
    return dailyQuests.map(template => {
      const progress = characterQuests.find(q => q.questId === template.id);
      return {
        ...template,
        progress: progress || null,
        canAccept: this.canAcceptQuest(character, template, progress),
      };
    });
  }

  /**
   * 检查是否可以接受任务
   */
  private canAcceptQuest(character: any, template: any, progress: any): boolean {
    // 检查等级要求
    if (template.requirements?.minLevel && character.level < template.requirements.minLevel) {
      return false;
    }

    // 检查宠物要求
    if (template.requirements?.hasPet && !character.activePetId) {
      return false;
    }

    // 日常任务检查今日次数
    if (template.type === 'daily') {
      if (progress && progress.todayCount >= template.maxDailyCount) {
        return false;
      }
    }

    // 主线任务检查是否已完成
    if (template.type === 'main') {
      if (progress && progress.status === 'completed') {
        return false;
      }
    }

    return true;
  }

  /**
   * 接受任务
   */
  async acceptQuest(characterId: string, dto: AcceptQuestDto): Promise<CharacterQuest> {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new NotFoundException('角色不存在');
    }

    const template = this.questTemplates.find(q => q.id === dto.questId);
    if (!template) {
      throw new NotFoundException('任务不存在');
    }

    // 检查是否已接受
    let quest = await this.questModel.findOne({
      characterId,
      questId: dto.questId,
    });

    if (quest) {
      // 日常任务可以重复接受
      if (template.type === 'daily') {
        if (quest.todayCount >= template.maxDailyCount) {
          throw new BadRequestException('今日任务次数已用完');
        }
        // 重置进度
        quest.status = 'active';
        quest.progress = template.objectives.map(obj => ({
          stepId: obj.id,
          current: 0,
          required: obj.required,
          completed: false,
        }));
        quest.acceptedAt = new Date();
      } else {
        throw new BadRequestException('任务已接受或已完成');
      }
    } else {
      // 创建新任务进度
      quest = await this.questModel.create({
        characterId,
        questId: dto.questId,
        status: 'active',
        progress: template.objectives.map(obj => ({
          stepId: obj.id,
          current: 0,
          required: obj.required,
          completed: false,
        })),
        todayCount: 0,
        acceptedAt: new Date(),
      });
    }

    await quest.save();

    // 记录审计日志
    await this.auditLogModel.create({
      userId: character.userId,
      action: 'quest_accept',
      targetType: 'quest',
      targetId: dto.questId,
      changes: {
        questName: template.name,
        questType: template.type,
      },
    });

    return quest;
  }

  /**
   * 完成任务
   */
  async completeQuest(characterId: string, dto: CompleteQuestDto): Promise<{
    quest: CharacterQuest;
    rewards: any;
  }> {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new NotFoundException('角色不存在');
    }

    const quest = await this.questModel.findOne({
      characterId,
      questId: dto.questId,
      status: 'active',
    });

    if (!quest) {
      throw new NotFoundException('任务不存在或未激活');
    }

    const template = this.questTemplates.find(q => q.id === dto.questId);
    if (!template) {
      throw new NotFoundException('任务模板不存在');
    }

    // 检查所有目标是否完成
    const allCompleted = quest.progress.every(p => p.completed);
    if (!allCompleted) {
      throw new BadRequestException('任务目标未完成');
    }

    // 发放奖励
    const rewards = await this.grantRewards(character, template.rewards);

    // 更新任务状态
    quest.status = 'completed';
    quest.completedAt = new Date();
    quest.todayCount += 1;
    await quest.save();

    // 记录审计日志
    await this.auditLogModel.create({
      userId: character.userId,
      action: 'quest_complete',
      targetType: 'quest',
      targetId: dto.questId,
      changes: {
        questName: template.name,
        rewards,
        todayCount: quest.todayCount,
      },
    });

    return { quest, rewards };
  }

  /**
   * 发放奖励
   */
  private async grantRewards(character: any, rewards: any): Promise<any> {
    const granted = {
      exp: 0,
      coins: 0,
      items: [],
    };

    // 经验奖励
    if (rewards.exp) {
      character.exp += rewards.exp;
      granted.exp = rewards.exp;

      // 检查升级
      const expNeeded = this.getExpNeeded(character.level);
      while (character.exp >= expNeeded) {
        character.exp -= expNeeded;
        character.level += 1;
        // 这里可以添加升级属性增长逻辑
      }
    }

    // 金币奖励
    if (rewards.coins) {
      character.coins += rewards.coins;
      granted.coins = rewards.coins;
    }

    // 物品奖励
    if (rewards.items && rewards.items.length > 0) {
      for (const itemReward of rewards.items) {
        const roll = Math.random() * 100;
        if (roll < itemReward.chance) {
          // 添加到角色背包
          const existingItem = character.inventory.find(
            (inv) => inv.itemId === itemReward.itemId,
          );

          if (existingItem) {
            existingItem.quantity += itemReward.quantity;
          } else {
            character.inventory.push({
              itemId: itemReward.itemId,
              quantity: itemReward.quantity,
            });
          }

          granted.items.push({
            itemId: itemReward.itemId,
            quantity: itemReward.quantity,
          });
        }
      }
    }

    await character.save();
    return granted;
  }

  /**
   * 计算升级所需经验
   */
  private getExpNeeded(level: number): number {
    return Math.floor(100 * Math.pow(1.2, level - 1));
  }

  /**
   * 更新任务进度
   */
  async updateProgress(
    characterId: string,
    questId: string,
    stepId: string,
    increment: number = 1,
  ): Promise<void> {
    const quest = await this.questModel.findOne({
      characterId,
      questId,
      status: 'active',
    });

    if (!quest) {
      return; // 任务未激活，忽略
    }

    const step = quest.progress.find(p => p.stepId === stepId);
    if (step) {
      step.current = Math.min(step.current + increment, step.required);
      step.completed = step.current >= step.required;
      await quest.save();
    }
  }

  /**
   * 每日重置
   */
  async dailyReset(characterId: string): Promise<void> {
    await this.questModel.updateMany(
      { characterId, status: 'completed' },
      { $set: { todayCount: 0 } },
    );
  }
}
