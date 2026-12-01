import { Request, Response } from 'express';
import { GetRevenueReport } from '../../application/get-revenue-report';

export class ReportController {
  constructor(private readonly getRevenueReport: GetRevenueReport) {}

  revenue = async (_request: Request, response: Response) => {
    response.json(await this.getRevenueReport.execute());
  };
}
