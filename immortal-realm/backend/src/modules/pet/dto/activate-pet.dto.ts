import { IsString } from 'class-validator';

export class ActivatePetDto {
  @IsString()
  petId: string; // 要激活的宠物ID
}
