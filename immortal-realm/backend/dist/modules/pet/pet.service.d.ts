import { Model } from 'mongoose';
import { Pet, PetDocument } from '../../schemas/pet.schema';
import { CharacterDocument } from '../../schemas/character.schema';
import { ItemDocument } from '../../schemas/item.schema';
import { AuditLogDocument } from '../../schemas/audit-log.schema';
import { CatchPetDto } from './dto/catch-pet.dto';
import { ActivatePetDto } from './dto/activate-pet.dto';
import { LearnSkillDto } from './dto/learn-skill.dto';
export declare class PetService {
    private petModel;
    private characterModel;
    private itemModel;
    private auditLogModel;
    private petTemplates;
    constructor(petModel: Model<PetDocument>, characterModel: Model<CharacterDocument>, itemModel: Model<ItemDocument>, auditLogModel: Model<AuditLogDocument>);
    findByCharacter(characterId: string): Promise<Pet[]>;
    catchPet(characterId: string, dto: CatchPetDto): Promise<{
        success: boolean;
        pet?: Pet;
        message: string;
    }>;
    private createPetFromTemplate;
    private randomInRange;
    activatePet(characterId: string, dto: ActivatePetDto): Promise<Pet>;
    learnSkill(characterId: string, dto: LearnSkillDto): Promise<Pet>;
    findOne(petId: string, characterId: string): Promise<Pet>;
}
