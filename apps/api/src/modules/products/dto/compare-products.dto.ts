import { IsArray, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

/**
 * Compare products DTO
 */
export class CompareProductsDto {
  @ApiProperty({
    description: 'Array of product IDs to compare',
    example: ['uuid-1', 'uuid-2', 'uuid-3'],
  })
  @IsArray()
  @IsString({ each: true })
  @MaxLength(50, { each: true })
  @Type(() => String)
  productIds: string[];
}
