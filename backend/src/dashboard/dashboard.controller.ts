import { Controller, Get, Query } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import type { DashboardPeriod } from './dashboard.service';
import { DashboardSummaryDto } from './dto/dashboard-summary.dto';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  // T075: GET /dashboard/summary endpoint
  @Get('summary')
  async getSummary(
    @Query('period') period?: DashboardPeriod,
  ): Promise<DashboardSummaryDto> {
    return this.dashboardService.getSummary(period || 'month');
  }
}
