import { ApiProperty } from '@nestjs/swagger';

export class GenerateProductSummaryDto {
  @ApiProperty({ description: 'Whether to include RAM details', default: true })
  includeRam?: boolean = true;

  @ApiProperty({ description: 'Whether to include storage details', default: true })
  includeStorage?: boolean = true;

  @ApiProperty({ description: 'Whether to include CPU details', default: true })
  includeCpu?: boolean = true;

  @ApiProperty({ description: 'Whether to include display details', default: true })
  includeDisplay?: boolean = true;

  @ApiProperty({ description: 'Whether to include GPU details', default: true })
  includeGpu?: boolean = true;

  @ApiProperty({ description: 'Whether to include connectivity details', default: true })
  includeConnectivity?: boolean = true;

  @ApiProperty({ description: 'Whether to include battery details', default: true })
  includeBattery?: boolean = true;

  @ApiProperty({ description: 'Whether to update the main description with summary', default: false })
  updateDescription?: boolean = false;
}
