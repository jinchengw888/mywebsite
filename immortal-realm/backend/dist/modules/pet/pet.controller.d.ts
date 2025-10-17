import { PetService } from './pet.service';
import { CatchPetDto } from './dto/catch-pet.dto';
import { ActivatePetDto } from './dto/activate-pet.dto';
import { LearnSkillDto } from './dto/learn-skill.dto';
export declare class PetController {
    private readonly petService;
    constructor(petService: PetService);
    findAll(req: any): Promise<import("../../schemas/pet.schema").Pet[]>;
    findOne(id: string, req: any): Promise<import("../../schemas/pet.schema").Pet>;
    catchPet(dto: CatchPetDto, req: any): Promise<{
        success: boolean;
        pet?: import("../../schemas/pet.schema").Pet;
        message: string;
    }>;
    activatePet(dto: ActivatePetDto, req: any): Promise<import("../../schemas/pet.schema").Pet>;
    learnSkill(dto: LearnSkillDto, req: any): Promise<import("../../schemas/pet.schema").Pet>;
}
