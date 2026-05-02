import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  HttpCode,
  HttpStatus,
  UsePipes,
} from '@nestjs/common';
import {
  CreateIssueSchema,
  UpdateIssueStatusSchema,
  AssignIssueSchema,
  CreateIssueCategorySchema,
  UpdateIssueCategorySchema,
} from '@ssm/shared';
import type {
  AuthUser,
  CreateIssueInput,
  UpdateIssueStatusInput,
  AssignIssueInput,
  CreateIssueCategoryInput,
  UpdateIssueCategoryInput,
} from '@ssm/shared';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { ParseUuidPipe } from '../common/pipes/parse-uuid.pipe';
import { IssuesService } from './issues.service';

@Controller('issues')
export class IssuesController {
  constructor(private readonly issuesService: IssuesService) {}

  // ─── CATEGORIES ─────────────────────────────────────────

  @Get('categories')
  @Roles('MUNCITOR')
  listCategories(@CurrentUser() user: AuthUser) {
    return this.issuesService.listCategories(user);
  }

  @Post('categories')
  @Roles('MANAGER_SSM')
  @UsePipes(new ZodValidationPipe(CreateIssueCategorySchema))
  createCategory(@CurrentUser() user: AuthUser, @Body() body: CreateIssueCategoryInput) {
    return this.issuesService.createCategory(user, body);
  }

  @Patch('categories/:uuid')
  @Roles('MANAGER_SSM')
  @UsePipes(new ZodValidationPipe(UpdateIssueCategorySchema))
  updateCategory(
    @CurrentUser() user: AuthUser,
    @Param('uuid', ParseUuidPipe) uuid: string,
    @Body() body: UpdateIssueCategoryInput,
  ) {
    return this.issuesService.updateCategory(user, uuid, body);
  }

  @Get('categories/:uuid/usage')
  @Roles('MANAGER_SSM')
  getCategoryUsage(@CurrentUser() user: AuthUser, @Param('uuid', ParseUuidPipe) uuid: string) {
    return this.issuesService.getCategoryUsageCount(user, uuid);
  }

  @Delete('categories/:uuid')
  @Roles('MANAGER_SSM')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeCategory(@CurrentUser() user: AuthUser, @Param('uuid', ParseUuidPipe) uuid: string) {
    await this.issuesService.removeCategory(user, uuid);
  }

  // ─── ISSUES ─────────────────────────────────────────────

  @Get()
  @Roles('MUNCITOR')
  list(@CurrentUser() user: AuthUser, @Query() query: Record<string, unknown>) {
    return this.issuesService.list(user, query);
  }

  @Post()
  @Roles('MUNCITOR')
  @UsePipes(new ZodValidationPipe(CreateIssueSchema))
  create(@CurrentUser() user: AuthUser, @Body() body: CreateIssueInput) {
    return this.issuesService.create(user, body);
  }

  @Get(':uuid')
  @Roles('MUNCITOR')
  findOne(@CurrentUser() user: AuthUser, @Param('uuid', ParseUuidPipe) uuid: string) {
    return this.issuesService.findOne(user, uuid);
  }

  @Patch(':uuid/status')
  @Roles('SEF_SANTIER')
  @UsePipes(new ZodValidationPipe(UpdateIssueStatusSchema))
  updateStatus(
    @CurrentUser() user: AuthUser,
    @Param('uuid', ParseUuidPipe) uuid: string,
    @Body() body: UpdateIssueStatusInput,
  ) {
    return this.issuesService.updateStatus(user, uuid, body);
  }

  @Patch(':uuid/assign')
  @Roles('SEF_SANTIER')
  @UsePipes(new ZodValidationPipe(AssignIssueSchema))
  assign(
    @CurrentUser() user: AuthUser,
    @Param('uuid', ParseUuidPipe) uuid: string,
    @Body() body: AssignIssueInput,
  ) {
    return this.issuesService.assign(user, uuid, body);
  }

  @Delete(':uuid')
  @Roles('MANAGER_SSM')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@CurrentUser() user: AuthUser, @Param('uuid', ParseUuidPipe) uuid: string) {
    await this.issuesService.remove(user, uuid);
  }
}
