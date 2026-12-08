import { Controller, Get, Query, Delete, Param, Patch, UseGuards, Req, ForbiddenException } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { AuthGuard } from '@/guards/auth.guard';

@Controller('api/analytics')
@UseGuards(AuthGuard)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) { }

  @Get('dashboard')
  getDashboardStats(@Req() req: any, @Query('year') year?: string) {
    return this.analyticsService.getDashboardData(req.user, year);
  }

  @Get('branch-dashboard')
  getBranchDashboard(@Req() req: any) {
    return this.analyticsService.getBranchDashboardData(req.user);
  }

  @Get('reports')
  getReportsAnalytics(
    @Req() req: any,
    @Query('branchId') branchId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    // Branch isolation logic
    let effectiveBranchId = branchId;
    if (req.user.role === 'manager') {
      effectiveBranchId = req.user.branchId;
    } else if (req.user.role !== 'admin' && !branchId) {
      throw new ForbiddenException('Unauthorized branch access');
    }

    return this.analyticsService.getReportsData(req.user, { branchId: effectiveBranchId, startDate, endDate });
  }

  @Get('top-performing-branches')
  getTopPerformingBranches(@Req() req: any, @Query('period') period?: string) {
    if (req.user.role !== 'admin') {
      throw new ForbiddenException('Only administrators can view top performing branches across all branches');
    }
    return this.analyticsService.getTopPerformingBranches(req.user, period);
  }

  @Patch('alerts/:id/read')
  markAsRead(@Param('id') id: string) {
    return this.analyticsService.markAlertAsRead(id);
  }

  @Delete('alerts/:id')
  deleteAlert(@Param('id') id: string) {
    return this.analyticsService.deleteAlert(id);
  }
}
