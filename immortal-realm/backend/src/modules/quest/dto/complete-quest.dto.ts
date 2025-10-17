import { IsString } from 'class-validator';

export class CompleteQuestDto {
  @IsString()
  questId: string; // 任务ID
}
