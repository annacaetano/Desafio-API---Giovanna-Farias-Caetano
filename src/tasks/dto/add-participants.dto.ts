import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsMongoId } from 'class-validator';

export class AddParticipantsDto {
  @ApiProperty({ type: [String], description: 'IDs dos usuários a associar' })
  @IsArray()
  @ArrayNotEmpty()
  @IsMongoId({ each: true })
  participants: string[];
}
