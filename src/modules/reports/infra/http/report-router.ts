import { Router } from 'express';
import { ReportController } from './report-controller';

export function createReportRouter(controller: ReportController): Router {
  const router = Router();
  router.get('/reports/revenue', controller.revenue);
  return router;
}
