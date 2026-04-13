import { Module } from '@nestjs/common';
import { ReceiptsController } from './receipts.controller';
import { ReceiptService } from './receipts.service';
import { SalesModule } from '../sales/sales.module';

@Module({
  imports: [SalesModule],
  controllers: [ReceiptsController],
  providers: [ReceiptService],
  exports: [ReceiptService],
})
export class ReceiptsModule {}
