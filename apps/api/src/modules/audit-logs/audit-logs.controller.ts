import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  UseGuards,
  Headers,
} from '@nestjs/common';
import { AuditLogsService } from './audit-logs.service';
import { CreateAuditLogDto, AuditLogQueryDto } from './dto';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { RolesGuard } from '../../guards/roles.guard';
import { Roles } from '../../decorators/roles.decorator';

@Controller('api/audit-logs')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AuditLogsController {
  constructor(private readonly auditLogsService: AuditLogsService) {}

  @Get()
  @Roles('admin', 'manager')
  async findAll(@Query() query: AuditLogQueryDto) {
    return this.auditLogsService.findAll({
      ...query,
      page: query.page ? parseInt(query.page.toString()) : 1,
      limit: query.limit ? parseInt(query.limit.toString()) : 20,
    });
  }

  @Get('statistics')
  @Roles('admin', 'manager')
  async getStatistics() {
    return this.auditLogsService.getStatistics();
  }

  @Get(':id')
  @Roles('admin', 'manager')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.auditLogsService.findOne(id);
  }

  @Get('entity/:entity/:entityId')
  @Roles('admin', 'manager')
  async findByEntity(
    @Param('entity') entity: string,
    @Param('entityId') entityId: string,
  ) {
    return this.auditLogsService.findByEntity(entity, entityId);
  }

  @Get('entity/:entity/:entityId/timeline')
  @Roles('admin', 'manager')
  async getActivityTimeline(
    @Param('entity') entity: string,
    @Param('entityId') entityId: string,
  ) {
    return this.auditLogsService.getActivityTimeline(entity, entityId);
  }

  @Get('user/:userId')
  @Roles('admin', 'manager')
  async findByUser(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Query('limit') limit?: number,
  ) {
    return this.auditLogsService.findByUser(userId, limit ? parseInt(limit.toString()) : 50);
  }

  @Post()
  @Roles('admin', 'manager')
  async create(
    @Body() dto: CreateAuditLogDto,
    @Headers('x-user-id') userId: string,
    @Headers('x-forwarded-for') ipAddress: string,
    @Headers('user-agent') userAgent: string,
  ) {
    return this.auditLogsService.create({
      ...dto,
      userId: userId || dto.userId,
      ipAddress,
      userAgent,
    });
  }
}
