// Reports Service - Connects via apiService to ASP.NET Core & Supabase PostgreSQL
import { apiService } from './apiService';

export const reportsService = {
  async getPerformanceReport(period = 'DAILY') {
    try {
      const data = await apiService.getReportsSummary(period);
      return data;
    } catch (err) {
      console.error('[Reports Service] Failed to load performance report:', err);
      throw err;
    }
  },

  async printSummary(period) {
    console.log('[Reports Service] Printing shift report for period:', period);
    return true;
  }
};
