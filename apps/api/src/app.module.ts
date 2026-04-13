import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './modules/auth/auth.module';
import { ProductsModule } from './modules/products/products.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { SalesModule } from './modules/sales/sales.module';
import { CustomersModule } from './modules/customers/customers.module';
import { EmployeesModule } from './modules/employees/employees.module';
import { ReportsModule } from './modules/reports/reports.module';
import { WarehouseModule } from './modules/warehouse/warehouse.module';
import { AccountingModule } from './modules/accounting/accounting.module';
import { DiscountsModule } from './modules/discounts/discounts.module';
import { SettingsModule } from './modules/settings/settings.module';
import { PosModule } from './modules/pos/pos.module';
import { ReceiptsModule } from './modules/receipts/receipts.module';
import { SuppliersModule } from './modules/suppliers/suppliers.module';
import { PurchaseOrdersModule } from './modules/purchase-orders/purchase-orders.module';
import { BarcodesModule } from './modules/barcodes/barcodes.module';
import { EmailNotificationsModule } from './modules/email-notifications/email-notifications.module';
import { AuditLogsModule } from './modules/audit-logs/audit-logs.module';
import { ExpensesModule } from './modules/expenses/expenses.module';
import { TaxManagementModule } from './modules/tax-management/tax-management.module';
import { FinancialReportsModule } from './modules/financial-reports/financial-reports.module';
import { CommissionsModule } from './modules/commissions/commissions.module';
import { ServiceRepairsModule } from './modules/service-repairs/service-repairs.module';
import { WarrantyRMAModule } from './modules/warranty-rma/warranty-rma.module';
import { PermissionsModule } from './modules/permissions/permissions.module';
import { WebsocketGateway } from './websocket.gateway';
import * as path from 'path';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: path.join(__dirname, '../../../.env'),
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    AuthModule,
    ProductsModule,
    InventoryModule,
    SalesModule,
    CustomersModule,
    EmployeesModule,
    ReportsModule,
    WarehouseModule,
    AccountingModule,
    DiscountsModule,
    SettingsModule,
    PosModule,
    ReceiptsModule,
    SuppliersModule,
    PurchaseOrdersModule,
    BarcodesModule,
    EmailNotificationsModule,
    AuditLogsModule,
    ExpensesModule,
    TaxManagementModule,
    FinancialReportsModule,
    CommissionsModule,
    ServiceRepairsModule,
    WarrantyRMAModule,
    PermissionsModule,
  ],
  providers: [WebsocketGateway],
})
export class AppModule {}
