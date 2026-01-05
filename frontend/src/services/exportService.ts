import api from './api';
import { TransactionFilters } from './transactionService';

export const exportService = {
  /**
   * T123: Export transactions to CSV file
   * Downloads a CSV file with all transactions matching the provided filters
   */
  async exportToCSV(filters?: TransactionFilters): Promise<void> {
    try {
      // Build query params from filters
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== '') {
            params.append(key, value.toString());
          }
        });
      }
      
      const queryString = params.toString();
      const url = queryString ? `/transactions/export?${queryString}` : '/transactions/export';
      
      // Request CSV file
      const response = await api.get(url, {
        responseType: 'blob', // Important for file download
      });
      
      // T124: Trigger download with timestamped filename
      const timestamp = new Date().toISOString().split('T')[0];
      const filename = `transactions-${timestamp}.csv`;
      
      // Create blob and download
      const blob = new Blob([response.data], { type: 'text/csv' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      throw new Error('Failed to export transactions to CSV');
    }
  },
};
