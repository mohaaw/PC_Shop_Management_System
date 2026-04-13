import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, IsOptional } from 'class-validator';

/**
 * Login DTO
 * SIMPLIFIED FOR PERSONAL USE - More flexible validation
 */
export class LoginDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'User email address or username',
    required: false,
  })
  @IsOptional()
  @IsEmail({}, { message: 'Please provide a valid email address' })
  email?: string;

  @ApiProperty({
    example: 'password123',
    description: 'User password (minimum 4 characters for personal use)',
    required: false,
    minLength: 4,
  })
  @IsOptional()
  @IsString()
  @MinLength(4, { message: 'Password must be at least 4 characters long' })
  password?: string;
}
