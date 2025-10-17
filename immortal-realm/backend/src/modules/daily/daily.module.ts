import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DailyController } from './daily.controller';
import { DailyService } from './daily.service';
import { DailyTask, DailyTaskSchema } from '../../schemas/daily-task.schema';
import { Character, CharacterSchema } from '../../schemas/character.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: DailyTask.name, schema: DailyTaskSchema },
      { name: Character.name, schema: CharacterSchema },
    ]),
  ],
  controllers: [DailyController],
  providers: [DailyService],
  exports: [DailyService],
})
export class DailyModule {}
