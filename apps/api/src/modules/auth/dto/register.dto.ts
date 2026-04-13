import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  IsOptional,
  IsEnum,
} from 'class-validator';
import { IsStrongPassword, getPasswordRequirements } from './password.validator';

export enum UserRole {
  OWNER = 'owner',
  MANAGER = 'manager',
  CASHIER = 'cashier',
  WAREHOUSE = 'warehouse',
  ACCOUNTANT = 'accountant',
  TECHNICIAN = 'technician',
}

/**
 * Register DTO
 * Enforces strong password requirements for security
 */
export class RegisterDto {
  @ApiPropertyOptional({
    example: 'user@example.com',
    description: 'User email address',
  })
  @IsOptional()
  @IsEmail({}, { message: 'Please provide a valid email address' })
  email?: string;

  @ApiProperty({
    example: 'SecureP@ss1',
    description: `User password. Requirements: ${getPasswordRequirements()}`,
    required: true,
  })
  @IsString()
  @IsNotEmpty({ message: 'Password is required' })
  @IsStrongPassword({ message: getPasswordRequirements() })
  password: string;

  @ApiPropertyOptional({
    example: 'John',
    description: 'User first name',
  })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiPropertyOptional({
    example: 'Doe',
    description: 'User last name',
  })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiPropertyOptional({
    example: 'cashier',
    description: 'User role (default: owner for personal use)',
    enum: UserRole,
    default: UserRole.OWNER,
  })
  @IsOptional()
  @IsEnum(UserRole, { message: 'Invalid role. Must be one of: owner, manager, cashier, warehouse, accountant, technician' })
  role?: UserRole;

  @ApiPropertyOptional({
    example: 'EMP001',
    description: 'Employee code (optional)',
  })
  @IsOptional()
  @IsString()
  employeeCode?: string;
}
