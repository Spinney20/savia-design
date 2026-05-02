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
import { CreateSiteSchema, UpdateSiteSchema } from '@ssm/shared';
import type { AuthUser, CreateSiteInput, UpdateSiteInput } from '@ssm/shared';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { ParseUuidPipe } from '../common/pipes/parse-uuid.pipe';
import { SitesService } from './sites.service';

@Controller('sites')
export class SitesController {
  constructor(private readonly sitesService: SitesService) {}

  @Get('types')
  @Roles('SEF_SANTIER')
  listTypes(@CurrentUser() user: AuthUser) {
    return this.sitesService.listTypes(user);
  }

  @Get()
  @Roles('SEF_SANTIER')
  list(@CurrentUser() user: AuthUser, @Query() query: Record<string, unknown>) {
    return this.sitesService.list(user, query);
  }

  @Post()
  @Roles('SEF_AGENTIE')
  @UsePipes(new ZodValidationPipe(CreateSiteSchema))
  create(@CurrentUser() user: AuthUser, @Body() body: CreateSiteInput) {
    return this.sitesService.create(user, body);
  }

  @Get(':uuid')
  @Roles('SEF_SANTIER')
  findOne(@CurrentUser() user: AuthUser, @Param('uuid', ParseUuidPipe) uuid: string) {
    return this.sitesService.findOne(user, uuid);
  }

  @Patch(':uuid')
  @Roles('SEF_AGENTIE')
  @UsePipes(new ZodValidationPipe(UpdateSiteSchema))
  update(
    @CurrentUser() user: AuthUser,
    @Param('uuid', ParseUuidPipe) uuid: string,
    @Body() body: UpdateSiteInput,
  ) {
    return this.sitesService.update(user, uuid, body);
  }

  @Delete(':uuid')
  @Roles('SEF_AGENTIE')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@CurrentUser() user: AuthUser, @Param('uuid', ParseUuidPipe) uuid: string) {
    await this.sitesService.remove(user, uuid);
  }

  @Get(':uuid/stats')
  @Roles('SEF_SANTIER')
  getStats(@CurrentUser() user: AuthUser, @Param('uuid', ParseUuidPipe) uuid: string) {
    return this.sitesService.getStats(user, uuid);
  }

  @Get(':uuid/employees')
  @Roles('SEF_SANTIER')
  listEmployees(@CurrentUser() user: AuthUser, @Param('uuid', ParseUuidPipe) uuid: string) {
    return this.sitesService.listEmployees(user, uuid);
  }
}
