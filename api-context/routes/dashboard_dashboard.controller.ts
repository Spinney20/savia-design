import { Controller, Get, Query } from '@nestjs/common';
import type { AuthUser } from '@ssm/shared';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  @Roles('MUNCITOR')
  getStats(
    @CurrentUser() user: AuthUser,
    @Query('siteUuid') siteUuid?: string,
  ) {
    return this.dashboardService.getStats(user, siteUuid);
  }
}
