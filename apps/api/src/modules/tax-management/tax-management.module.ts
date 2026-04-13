import { Module } from '@nestjs/common';
import { TaxManagementController } from './tax-management.controller';
import { TaxManagementService } from './tax-management.service';
import { PrismaModule } from '../../common/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [TaxManagementController],
  providers: [TaxManagementService],
  exports: [TaxManagementService],
})
export class TaxManagementModule {}
