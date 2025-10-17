import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LevelController } from './level.controller';
import { LevelService } from './level.service';
import { Character, CharacterSchema } from '../../schemas/character.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Character.name, schema: CharacterSchema },
    ]),
  ],
  controllers: [LevelController],
  providers: [LevelService],
  exports: [LevelService], // 导出供其他模块使用
})
export class LevelModule {}
