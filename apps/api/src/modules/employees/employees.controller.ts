import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  UseGuards,
  ParseEnumPipe,
  ParseBoolPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { EmployeesService } from './employees.service';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';

interface CreateEmployeeDto {
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  position?: string;
  department?: string;
  hireDate?: Date;
  salary?: number;
  commissionRate?: number;
}

interface UpdateEmployeeDto {
  employeeCode?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  position?: string;
  department?: string;
  hireDate?: Date;
  salary?: number;
  commissionRate?: number;
  status?: string;
}

interface CreateTaskDto {
  employeeId: string;
  title: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high';
  dueDate?: Date;
}

interface UpdateTaskDto {
  title?: string;
  description?: string;
  status?: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority?: 'low' | 'medium' | 'high';
  dueDate?: Date;
}

@ApiTags('Employees')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('employees')
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all employees with pagination and filters' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'email', required: false, type: String })
  @ApiQuery({ name: 'position', required: false, type: String })
  @ApiQuery({ name: 'department', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: ['active', 'inactive', 'suspended', 'terminated'] })
  async findAll(
    @Query('page', new ParseIntPipe({ optional: true })) page: number = 1,
    @Query('limit', new ParseIntPipe({ optional: true })) limit: number = 20,
    @Query('search') search?: string,
    @Query('email') email?: string,
    @Query('position') position?: string,
    @Query('department') department?: string,
    @Query('status') status?: string,
  ) {
    return this.employeesService.findAll({
      page,
      limit,
      search,
      email,
      position,
      department,
      status,
    });
  }

  @Get('search')
  @ApiOperation({ summary: 'Search employees by query' })
  @ApiQuery({ name: 'q', required: true, type: String })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async search(
    @Query('q') query: string,
    @Query('limit', new ParseIntPipe({ optional: true })) limit: number = 10,
  ) {
    return this.employeesService.search(query, limit);
  }

  @Get('today/attendance')
  @ApiOperation({ summary: "Get today's attendance records" })
  async getTodayAttendance() {
    return this.employeesService.getTodayAttendance();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get employee by ID' })
  async findOne(@Param('id') id: string) {
    return this.employeesService.findOne(id);
  }

  @Get(':id/statistics')
  @ApiOperation({ summary: 'Get employee statistics' })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  async getStatistics(
    @Param('id') id: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.employeesService.getStatistics(
      id,
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @Get(':id/attendance')
  @ApiOperation({ summary: "Get employee's attendance records" })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getAttendance(
    @Param('id') id: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('page', new ParseIntPipe({ optional: true })) page: number = 1,
    @Query('limit', new ParseIntPipe({ optional: true })) limit: number = 30,
  ) {
    return this.employeesService.getAttendance(
      id,
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
      page,
      limit,
    );
  }

  @Get(':id/tasks')
  @ApiOperation({ summary: "Get employee's tasks" })
  @ApiQuery({ name: 'status', required: false, enum: ['pending', 'in_progress', 'completed', 'cancelled'] })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getTasks(
    @Param('id') id: string,
    @Query('status') status?: string,
    @Query('page', new ParseIntPipe({ optional: true })) page: number = 1,
    @Query('limit', new ParseIntPipe({ optional: true })) limit: number = 20,
  ) {
    return this.employeesService.getTasks(id, status, page, limit);
  }

  @Get(':id/commissions')
  @ApiOperation({ summary: "Get employee's commissions" })
  @ApiQuery({ name: 'isPaid', required: false, type: Boolean })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getCommissions(
    @Param('id') id: string,
    @Query('isPaid', new ParseBoolPipe({ optional: true })) isPaid?: boolean,
    @Query('page', new ParseIntPipe({ optional: true })) page: number = 1,
    @Query('limit', new ParseIntPipe({ optional: true })) limit: number = 20,
  ) {
    return this.employeesService.getCommissions(id, isPaid, page, limit);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new employee' })
  async create(@Body() data: CreateEmployeeDto) {
    return this.employeesService.create(data);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update an employee' })
  async update(@Param('id') id: string, @Body() data: UpdateEmployeeDto) {
    return this.employeesService.update(id, data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an employee (soft delete if has sales)' })
  async delete(@Param('id') id: string) {
    return this.employeesService.delete(id);
  }

  @Post(':id/clock-in')
  @ApiOperation({ summary: 'Clock in an employee' })
  @ApiQuery({ name: 'notes', required: false, type: String })
  async clockIn(
    @Param('id') id: string,
    @Query('notes') notes?: string,
  ) {
    return this.employeesService.clockIn(id, notes);
  }

  @Post(':id/clock-out')
  @ApiOperation({ summary: 'Clock out an employee' })
  @ApiQuery({ name: 'notes', required: false, type: String })
  async clockOut(
    @Param('id') id: string,
    @Query('notes') notes?: string,
  ) {
    return this.employeesService.clockOut(id, notes);
  }

  @Post('tasks')
  @ApiOperation({ summary: 'Create a task for an employee' })
  async createTask(@Body() data: CreateTaskDto) {
    return this.employeesService.createTask(data);
  }

  @Put('tasks/:id')
  @ApiOperation({ summary: 'Update a task' })
  async updateTask(
    @Param('id') id: string,
    @Body() data: UpdateTaskDto,
  ) {
    return this.employeesService.updateTask(id, data);
  }

  @Post(':id/commissions/calculate/:saleId')
  @ApiOperation({ summary: 'Calculate commission for a sale' })
  async calculateCommission(
    @Param('id') employeeId: string,
    @Param('saleId') saleId: string,
  ) {
    return this.employeesService.calculateCommission(employeeId, saleId);
  }

  @Post(':id/commissions/:saleId')
  @ApiOperation({ summary: 'Create commission record for a sale' })
  async createCommission(
    @Param('id') employeeId: string,
    @Param('saleId') saleId: string,
  ) {
    return this.employeesService.createCommission(employeeId, saleId);
  }

  @Post('commissions/:id/mark-paid')
  @ApiOperation({ summary: 'Mark commission as paid' })
  async markCommissionAsPaid(@Param('id') id: string) {
    return this.employeesService.markCommissionAsPaid(id);
  }

  @Get('commissions/pending/payroll')
  @ApiOperation({ summary: 'Get pending commissions for payroll' })
  @ApiQuery({ name: 'employeeId', required: false, type: String })
  async getPendingCommissionsForPayroll(
    @Query('employeeId') employeeId?: string,
  ) {
    return this.employeesService.getPendingCommissionsForPayroll(employeeId);
  }
}
