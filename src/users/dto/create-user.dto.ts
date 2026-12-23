import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ example: 'Giovanna Caetano' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'giovanna@email.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'QA Tester' })
  @IsString()
  @IsNotEmpty()
  role: string;

  @ApiProperty({ example: 'senha123', minLength: 6 })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiPropertyOptional({ example: 'https://site.com/foto.png' })
  @IsOptional()
  @IsUrl()
  photoUrl?: string;
}
