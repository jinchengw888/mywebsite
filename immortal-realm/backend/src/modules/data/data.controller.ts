import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import * as fs from 'fs';
import * as path from 'path';

@ApiTags('静态数据')
@Controller('data')
export class DataController {
  private sectData: any;
  private petData: any;
  private itemData: any;

  constructor() {
    // 加载静态数据
    const dataPath = path.join(__dirname, '../../../data');
    this.sectData = JSON.parse(fs.readFileSync(path.join(dataPath, 'sects.json'), 'utf-8'));
    this.petData = JSON.parse(fs.readFileSync(path.join(dataPath, 'pets.json'), 'utf-8'));
    this.itemData = JSON.parse(fs.readFileSync(path.join(dataPath, 'items.json'), 'utf-8'));
  }

  @Get('sects')
  @ApiOperation({ summary: '获取门派数据' })
  @ApiResponse({ status: 200, description: '获取成功' })
  getSects() {
    return {
      success: true,
      data: this.sectData.sects,
    };
  }

  @Get('pets')
  @ApiOperation({ summary: '获取宠物模板数据' })
  @ApiResponse({ status: 200, description: '获取成功' })
  getPets() {
    return {
      success: true,
      data: this.petData.pets,
    };
  }

  @Get('items')
  @ApiOperation({ summary: '获取物品数据' })
  @ApiResponse({ status: 200, description: '获取成功' })
  getItems() {
    return {
      success: true,
      data: {
        items: this.itemData.items,
        equipment: this.itemData.equipment,
      },
    };
  }
}
