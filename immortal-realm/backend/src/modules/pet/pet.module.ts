import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PetController } from './pet.controller';
import { PetService } from './pet.service';
import { Pet, PetSchema } from '../../schemas/pet.schema';
import { Character, CharacterSchema } from '../../schemas/character.schema';
import { Item, ItemSchema } from '../../schemas/item.schema';
import { AuditLog, AuditLogSchema } from '../../schemas/audit-log.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Pet.name, schema: PetSchema },
      { name: Character.name, schema: CharacterSchema },
      { name: Item.name, schema: ItemSchema },
      { name: AuditLog.name, schema: AuditLogSchema },
    ]),
  ],
  controllers: [PetController],
  providers: [PetService],
  exports: [PetService],
})
export class PetModule {}
