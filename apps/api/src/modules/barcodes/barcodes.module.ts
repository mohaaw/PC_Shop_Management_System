import { Module } from '@nestjs/common';
import { BarcodesController } from './barcodes.controller';
import { BarcodesService } from './barcodes.service';
import { PrismaModule } from '../../common/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [BarcodesController],
  providers: [BarcodesService],
  exports: [BarcodesService],
})
export class BarcodesModule {}
