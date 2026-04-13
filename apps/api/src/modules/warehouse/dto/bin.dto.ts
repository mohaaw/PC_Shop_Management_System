import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateBinDto {
  @IsString()
  shelfId: string;

  @IsString()
  code: string;

  @IsInt()
  @Min(1)
  @IsOptional()
  capacity?: number;
}

export class UpdateBinDto {
  @IsString()
  @IsOptional()
  code?: string;

  @IsInt()
  @Min(1)
  @IsOptional()
  capacity?: number;

  @IsInt()
  @Min(0)
  @IsOptional()
  currentItems?: number;
}
