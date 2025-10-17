import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({ 
    description: '邮箱地址',
    example: 'test@immortal-realm.com'
  })
  @IsEmail({}, { message: '请输入有效的邮箱地址' })
  email: string;

  @ApiProperty({ 
    description: '密码',
    example: 'Test123456!'
  })
  @IsString()
  password: string;
}
