import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { InventoryController } from './inventory.controller';
import { InventoryService } from './inventory.service';
import { Inventory, InventorySchema } from '../../schemas/inventory.schema';
import { Item, ItemSchema } from '../../schemas/item.schema';
import { Equipment, EquipmentSchema } from '../../schemas/equipment.schema';
import { Character, CharacterSchema } from '../../schemas/character.schema';
import { AuditLog, AuditLogSchema } from '../../schemas/audit-log.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Inventory.name, schema: InventorySchema },
      { name: Item.name, schema: ItemSchema },
      { name: Equipment.name, schema: EquipmentSchema },
      { name: Character.name, schema: CharacterSchema },
      { name: AuditLog.name, schema: AuditLogSchema },
    ]),
  ],
  controllers: [InventoryController],
  providers: [InventoryService],
  exports: [InventoryService],
})
export class InventoryModule {}
