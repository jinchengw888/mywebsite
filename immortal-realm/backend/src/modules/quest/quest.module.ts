import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { QuestController } from './quest.controller';
import { QuestService } from './quest.service';
import { CharacterQuest, CharacterQuestSchema } from '../../schemas/character-quest.schema';
import { Character, CharacterSchema } from '../../schemas/character.schema';
import { Item, ItemSchema } from '../../schemas/item.schema';
import { AuditLog, AuditLogSchema } from '../../schemas/audit-log.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: CharacterQuest.name, schema: CharacterQuestSchema },
      { name: Character.name, schema: CharacterSchema },
      { name: Item.name, schema: ItemSchema },
      { name: AuditLog.name, schema: AuditLogSchema },
    ]),
  ],
  controllers: [QuestController],
  providers: [QuestService],
  exports: [QuestService],
})
export class QuestModule {}
