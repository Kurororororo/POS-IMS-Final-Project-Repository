// Reports Service - Sales Analytics, Hourly Volume, Sales Mix & Rankings
import { apiClient } from './apiClient';
import { INITIAL_REPORTS_DATA } from '../constants/mockData';

export const reportsService = {
  async getPerformanceReport(period = 'DAILY') {
    return apiClient.get(`/reports/performance?period=${period}`, () => ({
      period,
      ...INITIAL_REPORTS_DATA
    }));
  },

  async printSummary(period = 'DAILY') {
    return apiClient.post('/reports/print-summary', { period }, () => ({
      success: true,
      message: `Shift summary report dispatched for print (${period})`
    }));
  }
};
