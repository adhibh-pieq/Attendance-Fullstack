import React, { useState } from 'react';
import { TrendingUp, Calendar, Download, BarChart3 } from 'lucide-react';
import type { WorkingHoursSummaryDto } from '../../types';
import apiService from '../../services/api';

interface WorkingHoursSummaryProps {
  onLoadSummary: (summary: WorkingHoursSummaryDto[]) => void;
}

const WorkingHoursSummary: React.FC<WorkingHoursSummaryProps> = ({ onLoadSummary }) => {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [summary, setSummary] = useState<WorkingHoursSummaryDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleGenerateSummary = async () => {
    if (!fromDate || !toDate) {
      setMessage({ type: 'error', text: 'Please select both start and end dates.' });
      return;
    }

    setIsLoading(true);
    setMessage(null);

    try {
      const response = await apiService.getWorkingHoursSummary(fromDate, toDate);
      
      if (response.error) {
        setMessage({ type: 'error', text: response.error });
      } else if (response.data) {
        setSummary(response.data);
        onLoadSummary(response.data);
        setMessage({ type: 'success', text: 'Working hours summary generated successfully!' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to generate summary. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const exportToCSV = () => {
    if (summary.length === 0) return;

    const headers = ['Employee ID', 'Total Hours'];
    const csvContent = [
      headers.join(','),
      ...summary.map(item => [item.employeeId, item.totalHours.toFixed(2)].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `working-hours-summary-${fromDate}-to-${toDate}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const getTotalHours = () => {
    return summary.reduce((sum, item) => sum + item.totalHours, 0);
  };

  const getAverageHours = () => {
    return summary.length > 0 ? getTotalHours() / summary.length : 0;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Working Hours Summary</h2>
        <div className="flex items-center space-x-2">
          <BarChart3 className="h-5 w-5 text-primary-600" />
          <span className="text-sm text-gray-500">
            Total Records: {summary.length}
          </span>
        </div>
      </div>

      {/* Date Selection */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Date Range</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="fromDate" className="form-label">From Date</label>
            <input
              id="fromDate"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="input-field"
              required
            />
          </div>
          <div>
            <label htmlFor="toDate" className="form-label">To Date</label>
            <input
              id="toDate"
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="input-field"
              required
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={handleGenerateSummary}
              disabled={isLoading || !fromDate || !toDate}
              className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Generating...
                </div>
              ) : (
                <>
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Generate Summary
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Message Display */}
      {message && (
        <div className={`p-4 rounded-lg border ${
          message.type === 'success' 
            ? 'border-secondary-200 bg-secondary-50 text-secondary-700' 
            : 'border-danger-200 bg-danger-50 text-danger-700'
        }`}>
          {message.text}
        </div>
      )}

      {/* Summary Statistics */}
      {summary.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card bg-gradient-to-r from-primary-500 to-primary-600 text-white">
            <div className="flex items-center">
              <Calendar className="h-8 w-8 text-primary-100" />
              <div className="ml-4">
                <p className="text-sm text-primary-100">Total Hours</p>
                <p className="text-2xl font-bold">{getTotalHours().toFixed(2)}h</p>
              </div>
            </div>
          </div>

          <div className="card bg-gradient-to-r from-secondary-500 to-secondary-600 text-white">
            <div className="flex items-center">
              <BarChart3 className="h-8 w-8 text-secondary-100" />
              <div className="ml-4">
                <p className="text-sm text-secondary-100">Average Hours</p>
                <p className="text-2xl font-bold">{getAverageHours().toFixed(2)}h</p>
              </div>
            </div>
          </div>

          <div className="card bg-gradient-to-r from-accent-500 to-accent-600 text-white">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-accent-100" />
              <div className="ml-4">
                <p className="text-sm text-accent-100">Employees</p>
                <p className="text-2xl font-bold">{summary.length}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Summary Table */}
      {summary.length > 0 && (
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Working Hours Details</h3>
            <button
              onClick={exportToCSV}
              className="btn-outline flex items-center"
            >
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Employee ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Hours
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {summary.map((item, index) => (
                  <tr key={item.employeeId} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-8 w-8 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
                          <span className="text-white font-medium text-sm">
                            {index + 1}
                          </span>
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900">
                            {item.employeeId.slice(0, 8)}...
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-2xl font-bold text-secondary-600">
                        {item.totalHours.toFixed(2)}h
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        item.totalHours >= 8 
                          ? 'bg-secondary-100 text-secondary-800' 
                          : item.totalHours >= 6 
                            ? 'bg-warning-100 text-warning-800'
                            : 'bg-danger-100 text-danger-800'
                      }`}>
                        {item.totalHours >= 8 
                          ? 'Full Day' 
                          : item.totalHours >= 6 
                            ? 'Partial Day'
                            : 'Short Day'
                        }
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkingHoursSummary;
