import { Module } from '@nestjs/common';
import { WarrantyRMAController } from './warranty-rma.controller';
import { WarrantyRMAService } from './warranty-rma.service';
import { PrismaService } from '../../common/prisma.service';

@Module({
  controllers: [WarrantyRMAController],
  providers: [WarrantyRMAService, PrismaService],
  exports: [WarrantyRMAService],
})
export class WarrantyRMAModule {}
