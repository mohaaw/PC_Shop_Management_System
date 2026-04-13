import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
import { IsStrongPassword, getPasswordRequirements } from './password.validator';

export class ChangePasswordDto {
  @ApiProperty({
    example: 'oldPassword123!',
    description: 'Current password',
    required: true,
  })
  @IsString()
  @IsNotEmpty({ message: 'Current password is required' })
  currentPassword: string;

  @ApiProperty({
    example: 'N3wS3cur3P@ss',
    description: `New password. Requirements: ${getPasswordRequirements()}`,
    required: true,
  })
  @IsString()
  @IsNotEmpty({ message: 'New password is required' })
  @IsStrongPassword({ message: getPasswordRequirements() })
  newPassword: string;
}
