import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ExorcismController } from './exorcism.controller';
import { ExorcismService } from '../../services/exorcism.service';
import { EncounterService } from '../../services/encounter.service';
import { Exorcism, ExorcismSchema } from '../../schemas/exorcism.schema';
import { Character, CharacterSchema } from '../../schemas/character.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Exorcism.name, schema: ExorcismSchema },
      { name: Character.name, schema: CharacterSchema },
    ]),
  ],
  controllers: [ExorcismController],
  providers: [ExorcismService, EncounterService],
  exports: [ExorcismService],
})
export class ExorcismModule {}
