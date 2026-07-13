import { Request, Response } from 'express';
import { ReportService } from '../services/ReportService';

export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  revenue = async (req: Request, res: Response): Promise<void> => {
    const { from, to } = req.query as { from?: string; to?: string };
    const report = await this.reportService.getRevenueReport(from, to);
    res.status(200).json({ data: report });
  };

  roomUtilization = async (_req: Request, res: Response): Promise<void> => {
    const report = await this.reportService.getRoomUtilizationReport();
    res.status(200).json({ data: report });
  };

  servicePopularity = async (_req: Request, res: Response): Promise<void> => {
    const report = await this.reportService.getServicePopularityReport();
    res.status(200).json({ data: report });
  };
}
