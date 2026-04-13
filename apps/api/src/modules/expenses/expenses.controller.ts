import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';
import { ExpensesService } from './expenses.service';
import {
  CreateExpenseDto,
  UpdateExpenseDto,
  CreateExpenseCategoryDto,
  UpdateExpenseCategoryDto,
  ExpenseQueryDto,
  ExpenseStatus,
} from './dto';

@ApiTags('Expenses')
@ApiBearerAuth()
@Controller('expenses')
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  // ==========================================================================
  // EXPENSE CATEGORIES
  // ==========================================================================

  @Get('categories')
  @ApiOperation({
    summary: 'Get all expense categories',
    description: 'Retrieve all expense categories with hierarchy.',
  })
  @ApiResponse({
    status: 200,
    description: 'Categories retrieved successfully',
  })
  async findAllCategories() {
    return this.expensesService.findAllCategories();
  }

  @Get('categories/:id')
  @ApiOperation({
    summary: 'Get expense category by ID',
    description: 'Retrieve a single expense category with details.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Category UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'Category retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Category not found',
  })
  async findCategoryById(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.expensesService.findCategoryById(id);
  }

  @Post('categories')
  @ApiOperation({
    summary: 'Create expense category',
    description: 'Create a new expense category.',
  })
  @ApiBody({
    type: CreateExpenseCategoryDto,
    description: 'Category creation data',
  })
  @ApiResponse({
    status: 201,
    description: 'Category created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input or duplicate code',
  })
  async createCategory(@Body() dto: CreateExpenseCategoryDto) {
    return this.expensesService.createCategory(dto);
  }

  @Put('categories/:id')
  @ApiOperation({
    summary: 'Update expense category',
    description: 'Update an existing expense category.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Category UUID',
  })
  @ApiBody({
    type: UpdateExpenseCategoryDto,
    description: 'Category update data',
  })
  @ApiResponse({
    status: 200,
    description: 'Category updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Category not found',
  })
  async updateCategory(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateExpenseCategoryDto,
  ) {
    return this.expensesService.updateCategory(id, dto);
  }

  @Delete('categories/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete expense category',
    description: 'Delete an expense category (must have no expenses).',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Category UUID',
  })
  @ApiResponse({
    status: 204,
    description: 'Category deleted successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Category has expenses',
  })
  @ApiResponse({
    status: 404,
    description: 'Category not found',
  })
  async deleteCategory(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.expensesService.deleteCategory(id);
  }

  // ==========================================================================
  // EXPENSES
  // ==========================================================================

  @Get()
  @ApiOperation({
    summary: 'Get all expenses',
    description: 'Retrieve a paginated list of expenses with filtering.',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page',
    example: 20,
  })
  @ApiQuery({
    name: 'categoryId',
    required: false,
    type: String,
    description: 'Filter by category ID',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: ExpenseStatus,
    description: 'Filter by status',
  })
  @ApiQuery({
    name: 'startDate',
    required: false,
    type: String,
    description: 'Filter by start date',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    type: String,
    description: 'Filter by end date',
  })
  @ApiQuery({
    name: 'query',
    required: false,
    type: String,
    description: 'Search query',
  })
  @ApiResponse({
    status: 200,
    description: 'Expenses retrieved successfully',
  })
  async findAll(@Query() query: ExpenseQueryDto) {
    return this.expensesService.findAll(query);
  }

  @Get('statistics')
  @ApiOperation({
    summary: 'Get expense statistics',
    description: 'Retrieve expense statistics and summaries.',
  })
  @ApiResponse({
    status: 200,
    description: 'Statistics retrieved successfully',
  })
  async getStatistics() {
    return this.expensesService.getStatistics();
  }

  @Get('category-breakdown')
  @ApiOperation({
    summary: 'Get category breakdown',
    description: 'Get expenses grouped by category.',
  })
  @ApiQuery({
    name: 'startDate',
    required: false,
    type: String,
    description: 'Filter by start date',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    type: String,
    description: 'Filter by end date',
  })
  @ApiResponse({
    status: 200,
    description: 'Category breakdown retrieved successfully',
  })
  async getCategoryBreakdown(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.expensesService.getCategoryBreakdown(startDate, endDate);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get expense by ID',
    description: 'Retrieve a single expense with details.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Expense UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'Expense retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Expense not found',
  })
  async findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.expensesService.findOne(id);
  }

  @Get('number/:expenseNumber')
  @ApiOperation({
    summary: 'Get expense by number',
    description: 'Retrieve an expense by its expense number.',
  })
  @ApiParam({
    name: 'expenseNumber',
    required: true,
    type: String,
    description: 'Expense number (e.g., EXP-2026-03-0001)',
  })
  @ApiResponse({
    status: 200,
    description: 'Expense retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Expense not found',
  })
  async findByNumber(@Param('expenseNumber') expenseNumber: string) {
    return this.expensesService.findByNumber(expenseNumber);
  }

  @Post()
  @ApiOperation({
    summary: 'Create expense',
    description: 'Create a new expense.',
  })
  @ApiBody({
    type: CreateExpenseDto,
    description: 'Expense creation data',
    examples: {
      example: {
        summary: 'Office Supplies Expense',
        value: {
          categoryId: 'category-uuid',
          vendor: 'Office Depot',
          amount: 150.0,
          taxAmount: 15.0,
          paymentMethod: 'credit_card',
          expenseDate: '2026-03-10',
          description: 'Office supplies for Q1',
          recurring: false,
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Expense created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data',
  })
  async create(@Body() dto: CreateExpenseDto) {
    return this.expensesService.create(dto);
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update expense',
    description: 'Update an existing expense.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Expense UUID',
  })
  @ApiBody({
    type: UpdateExpenseDto,
    description: 'Expense update data',
  })
  @ApiResponse({
    status: 200,
    description: 'Expense updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Expense not found',
  })
  async update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateExpenseDto,
  ) {
    return this.expensesService.update(id, dto);
  }

  @Post(':id/approve')
  @ApiOperation({
    summary: 'Approve expense',
    description: 'Approve a pending expense.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Expense UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'Expense approved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Expense not found',
  })
  async approve(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.expensesService.approve(id);
  }

  @Post(':id/reject')
  @ApiOperation({
    summary: 'Reject expense',
    description: 'Reject a pending expense.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Expense UUID',
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['reason'],
      properties: {
        reason: {
          type: 'string',
          description: 'Rejection reason',
          example: 'Missing receipt',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Expense rejected successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Expense not found',
  })
  async reject(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body('reason') reason: string,
  ) {
    return this.expensesService.reject(id, reason);
  }

  @Post(':id/pay')
  @ApiOperation({
    summary: 'Mark expense as paid',
    description: 'Mark an approved expense as paid.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Expense UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'Expense marked as paid',
  })
  @ApiResponse({
    status: 400,
    description: 'Expense not approved',
  })
  async markAsPaid(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.expensesService.markAsPaid(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete expense',
    description: 'Delete a draft or rejected expense.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Expense UUID',
  })
  @ApiResponse({
    status: 204,
    description: 'Expense deleted successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Cannot delete approved/paid expense',
  })
  @ApiResponse({
    status: 404,
    description: 'Expense not found',
  })
  async remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.expensesService.remove(id);
  }
}
