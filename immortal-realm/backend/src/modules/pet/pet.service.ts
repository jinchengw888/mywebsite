import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Pet, PetDocument } from '../../schemas/pet.schema';
import { Character, CharacterDocument } from '../../schemas/character.schema';
import { Item, ItemDocument } from '../../schemas/item.schema';
import { AuditLog, AuditLogDocument } from '../../schemas/audit-log.schema';
import { CatchPetDto } from './dto/catch-pet.dto';
import { ActivatePetDto } from './dto/activate-pet.dto';
import { LearnSkillDto } from './dto/learn-skill.dto';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class PetService {
  private petTemplates: any[];

  constructor(
    @InjectModel(Pet.name) private petModel: Model<PetDocument>,
    @InjectModel(Character.name) private characterModel: Model<CharacterDocument>,
    @InjectModel(Item.name) private itemModel: Model<ItemDocument>,
    @InjectModel(AuditLog.name) private auditLogModel: Model<AuditLogDocument>,
  ) {
    // 加载宠物模板
    const petsPath = path.join(__dirname, '../../../../data/pets.json');
    const petsData = JSON.parse(fs.readFileSync(petsPath, 'utf-8'));
    this.petTemplates = petsData.pets;
  }

  /**
   * 获取角色的所有宠物
   */
  async findByCharacter(characterId: string): Promise<Pet[]> {
    return this.petModel.find({ ownerId: characterId }).exec();
  }

  /**
   * 捕捉宠物
   */
  async catchPet(characterId: string, dto: CatchPetDto): Promise<{
    success: boolean;
    pet?: Pet;
    message: string;
  }> {
    // 查找角色
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new NotFoundException('角色不存在');
    }

    // 查找宠物模板
    const template = this.petTemplates.find(p => p.id === dto.petTemplateId);
    if (!template) {
      throw new NotFoundException('宠物模板不存在');
    }

    // 检查体力
    const staminaCost = 10;
    if (character.stamina < staminaCost) {
      throw new BadRequestException('体力不足');
    }

    // 计算捕捉成功率
    let captureRate = template.captureRate;
    let itemUsed = null;

    // 如果使用了捕捉道具
    if (dto.itemId) {
      // 从角色背包中查找道具
      const inventoryItem = character.inventory.find(
        (inv) => inv.itemId === dto.itemId,
      );

      if (!inventoryItem || inventoryItem.quantity < 1) {
        throw new BadRequestException('捕捉道具不足');
      }

      // 获取道具模板
      const itemTemplate = await this.itemModel.findOne({ itemId: dto.itemId });
      if (!itemTemplate) {
        throw new NotFoundException('道具模板不存在');
      }

      // 道具增加成功率
      const captureBonus = (itemTemplate as any).effects?.captureBonus || 20;
      captureRate += captureBonus;

      // 扣除道具
      inventoryItem.quantity -= 1;
      if (inventoryItem.quantity === 0) {
        character.inventory = character.inventory.filter(
          (inv) => inv.itemId !== dto.itemId,
        );
      }
      await character.save();
      itemUsed = itemTemplate.name;
    }

    // 稀有度修正 (越稀有越难捕捉)
    const rarityModifier = {
      common: 1.0,
      excellent: 0.8,
      rare: 0.6,
      epic: 0.4,
      legendary: 0.2,
    };
    captureRate *= rarityModifier[template.rarity] || 1.0;

    // 角色幸运值影响
    const luckBonus = (character.luck || 0) * 0.1;
    captureRate += luckBonus;

    // 确保成功率在 1-95 之间
    captureRate = Math.max(1, Math.min(95, captureRate));

    // 扣除体力
    character.stamina -= staminaCost;
    await character.save();

    // 判断是否成功
    const roll = Math.random() * 100;
    const success = roll < captureRate;

    if (!success) {
      // 记录审计日志
      await this.auditLogModel.create({
        userId: character.userId,
        action: 'pet_catch_failed',
        targetType: 'pet',
        targetId: dto.petTemplateId,
        changes: {
          captureRate,
          roll,
          itemUsed,
        },
      });

      return {
        success: false,
        message: `捕捉失败！成功率: ${captureRate.toFixed(1)}%, 掷骰: ${roll.toFixed(1)}%`,
      };
    }

    // 成功捕捉，生成宠物
    const newPet = await this.createPetFromTemplate(characterId, template);

    // 记录审计日志
    await this.auditLogModel.create({
      userId: character.userId,
      action: 'pet_catch_success',
      targetType: 'pet',
      targetId: (newPet as any)._id.toString(),
      changes: {
        templateId: dto.petTemplateId,
        captureRate,
        roll,
        itemUsed,
        rarity: newPet.rarity,
      },
    });

    return {
      success: true,
      pet: newPet,
      message: `成功捕捉 ${newPet.name}！稀有度: ${newPet.rarity}`,
    };
  }

  /**
   * 从模板创建宠物
   */
  private async createPetFromTemplate(ownerId: string, template: any): Promise<Pet> {
    // 随机生成资质 (根据模板范围)
    const aptitude = {
      hp: this.randomInRange(template.aptitude.hp),
      atk: this.randomInRange(template.aptitude.atk),
      def: this.randomInRange(template.aptitude.def),
      matk: template.aptitude.matk ? this.randomInRange(template.aptitude.matk) : 50,
      mdef: template.aptitude.mdef ? this.randomInRange(template.aptitude.mdef) : 50,
      spd: this.randomInRange(template.aptitude.spd),
    };

    // 计算初始属性 (基础属性 * 资质百分比)
    const level = 1;
    const stats = {
      hp: Math.floor(template.baseStats.hp * (1 + aptitude.hp / 100)),
      atk: Math.floor(template.baseStats.atk * (1 + aptitude.atk / 100)),
      def: Math.floor(template.baseStats.def * (1 + aptitude.def / 100)),
      matk: Math.floor(template.baseStats.matk * (1 + aptitude.matk / 100)),
      mdef: Math.floor(template.baseStats.mdef * (1 + aptitude.mdef / 100)),
      spd: Math.floor(template.baseStats.spd * (1 + aptitude.spd / 100)),
    };

    // 提取初始技能
    const skills = template.skills.slice(0, 2).map(s => s.id);

    const pet = await this.petModel.create({
      ownerId,
      templateId: template.id,
      name: template.name,
      level,
      exp: 0,
      hp: stats.hp,
      maxHp: stats.hp,
      atk: stats.atk,
      def: stats.def,
      matk: stats.matk,
      mdef: stats.mdef,
      spd: stats.spd,
      aptitude,
      skills,
      rarity: template.rarity,
      type: template.type,
      totalBattles: 0,
    });

    return pet;
  }

  /**
   * 从范围字符串中随机生成数值 (如 "60-80")
   */
  private randomInRange(range: string): number {
    const [min, max] = range.split('-').map(Number);
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /**
   * 激活宠物 (设为出战)
   */
  async activatePet(characterId: string, dto: ActivatePetDto): Promise<Pet> {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new NotFoundException('角色不存在');
    }

    const pet = await this.petModel.findOne({
      _id: dto.petId,
      ownerId: characterId,
    });

    if (!pet) {
      throw new NotFoundException('宠物不存在或不属于该角色');
    }

    // 更新角色的出战宠物
    character.activePet = dto.petId;
    await character.save();

    // 记录审计日志
    await this.auditLogModel.create({
      userId: character.userId,
      action: 'pet_activate',
      targetType: 'pet',
      targetId: dto.petId,
      changes: {
        petName: pet.name,
        petLevel: pet.level,
      },
    });

    return pet;
  }

  /**
   * 学习技能
   */
  async learnSkill(characterId: string, dto: LearnSkillDto): Promise<Pet> {
    const character = await this.characterModel.findById(characterId);
    if (!character) {
      throw new NotFoundException('角色不存在');
    }

    const pet = await this.petModel.findOne({
      _id: dto.petId,
      ownerId: characterId,
    });

    if (!pet) {
      throw new NotFoundException('宠物不存在或不属于该角色');
    }

    // 从角色背包中查找技能书
    const inventoryItem = character.inventory.find(
      (inv) => inv.itemId === dto.skillBookId,
    );

    if (!inventoryItem || inventoryItem.quantity < 1) {
      throw new BadRequestException('技能书不足');
    }

    // 获取技能书模板
    const skillBookTemplate = await this.itemModel.findOne({ itemId: dto.skillBookId });
    if (!skillBookTemplate) {
      throw new NotFoundException('技能书模板不存在');
    }

    // 获取技能ID
    const skillId = (skillBookTemplate as any).effects?.skillId;
    if (!skillId) {
      throw new BadRequestException('技能书无效');
    }

    // 检查是否已学会该技能
    if (pet.skills.includes(skillId)) {
      throw new BadRequestException('宠物已学会该技能');
    }

    // 如果技能槽未满，直接添加
    if (pet.skills.length < 4) {
      pet.skills.push(skillId);
    } else {
      // 技能槽已满，需要替换
      if (dto.slotIndex === undefined) {
        throw new BadRequestException('技能槽已满，请指定要替换的技能槽位 (0-3)');
      }

      if (dto.slotIndex < 0 || dto.slotIndex > 3) {
        throw new BadRequestException('技能槽位无效');
      }

      const oldSkill = pet.skills[dto.slotIndex];
      pet.skills[dto.slotIndex] = skillId;

      // 记录替换信息
      await this.auditLogModel.create({
        userId: character.userId,
        action: 'pet_skill_replace',
        targetType: 'pet',
        targetId: dto.petId,
        changes: {
          oldSkill,
          newSkill: skillId,
          slotIndex: dto.slotIndex,
        },
      });
    }

    // 扣除技能书
    inventoryItem.quantity -= 1;
    if (inventoryItem.quantity === 0) {
      character.inventory = character.inventory.filter(
        (inv) => inv.itemId !== dto.skillBookId,
      );
    }
    await character.save();

    await pet.save();

    // 记录审计日志
    await this.auditLogModel.create({
      userId: character.userId,
      action: 'pet_learn_skill',
      targetType: 'pet',
      targetId: dto.petId,
      changes: {
        skillId,
        skillBookId: dto.skillBookId,
        currentSkills: pet.skills,
      },
    });

    return pet;
  }

  /**
   * 获取宠物详情
   */
  async findOne(petId: string, characterId: string): Promise<Pet> {
    const pet = await this.petModel.findOne({
      _id: petId,
      ownerId: characterId,
    });

    if (!pet) {
      throw new NotFoundException('宠物不存在');
    }

    return pet;
  }
}
