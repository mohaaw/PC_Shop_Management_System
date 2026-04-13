import { Module } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { ServiceRepairsController } from './service-repairs.controller';
import { ServiceRepairsService } from './service-repairs.service';

@Module({
  imports: [],
  controllers: [ServiceRepairsController],
  providers: [ServiceRepairsService, PrismaService],
  exports: [ServiceRepairsService],
})
export class ServiceRepairsModule {}
