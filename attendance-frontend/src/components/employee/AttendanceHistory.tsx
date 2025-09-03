import React from 'react';
import { Calendar, Clock, CheckCircle, XCircle, TrendingUp } from 'lucide-react';
import type { Attendance } from '../../types';

interface AttendanceHistoryProps {
  attendance: Attendance[];
}

const AttendanceHistory: React.FC<AttendanceHistoryProps> = ({ attendance }) => {
  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      }),
      time: date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      })
    };
  };

  const getStatusIcon = (record: Attendance) => {
    if (record.dateTimeOfCheckOut) {
      return <CheckCircle className="h-5 w-5 text-green-600" />;
    }
    return <XCircle className="h-5 w-5 text-blue-600" />;
  };

  const getStatusText = (record: Attendance) => {
    if (record.dateTimeOfCheckOut) {
      return 'Completed';
    }
    return 'In Progress';
  };

  const getStatusColor = (record: Attendance) => {
    if (record.dateTimeOfCheckOut) {
      return 'text-green-700 bg-green-100 border-green-200';
    }
    return 'text-blue-700 bg-blue-100 border-blue-200';
  };

  const getWorkingHoursColor = (hours: string) => {
    if (!hours) return 'text-gray-400';
    
    const [h, m] = hours.split(':').map(Number);
    const totalHours = h + m / 60;
    
    if (totalHours >= 8) return 'text-green-600';
    if (totalHours >= 6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getWorkingHoursStatus = (hours: string) => {
    if (!hours) return 'No data';
    
    const [h, m] = hours.split(':').map(Number);
    const totalHours = h + m / 60;
    
    if (totalHours >= 8) return 'Full Day';
    if (totalHours >= 6) return 'Partial Day';
    return 'Short Day';
  };

  const getWorkingHoursStatusColor = (hours: string) => {
    if (!hours) return 'bg-gray-100 text-gray-800';
    
    const [h, m] = hours.split(':').map(Number);
    const totalHours = h + m / 60;
    
    if (totalHours >= 8) return 'bg-green-100 text-green-800';
    if (totalHours >= 6) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  // Group attendance by month
  const groupByMonth = () => {
    const groups: { [key: string]: Attendance[] } = {};
    
    attendance.forEach(record => {
      const date = new Date(record.dateTimeOfCheckIn);
      const monthKey = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      
      if (!groups[monthKey]) {
        groups[monthKey] = [];
      }
      groups[monthKey].push(record);
    });

    // Sort months and records within each month
    return Object.keys(groups)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
      .map(month => ({
        month,
        records: groups[month].sort((a, b) => 
          new Date(b.dateTimeOfCheckIn).getTime() - new Date(a.dateTimeOfCheckIn).getTime()
        )
      }));
  };

  const monthlyGroups = groupByMonth();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Attendance History</h2>
        <div className="text-sm text-gray-500">
          Total Records: {attendance.length}
        </div>
      </div>

      {monthlyGroups.map(({ month, records }) => (
        <div key={month} className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">{month}</h3>
            <div className="flex items-center space-x-4 text-sm text-gray-500">
              <span className="flex items-center">
                <Calendar className="h-4 w-4 mr-1" />
                {records.length} days
              </span>
              <span className="flex items-center">
                <TrendingUp className="h-4 w-4 mr-1" />
                {records.filter(r => r.workedHours).length} completed
              </span>
            </div>
          </div>

          <div className="space-y-3">
            {records.map((record) => (
              <div key={record.attendanceId} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {/* Date and Time */}
                    <div className="text-center">
                      <div className="text-lg font-bold text-gray-900">
                        {formatDateTime(record.dateTimeOfCheckIn).date}
                      </div>
                      <div className="text-sm text-gray-500">
                        {formatDateTime(record.dateTimeOfCheckIn).time}
                      </div>
                    </div>

                    {/* Status Icon */}
                    <div className="flex items-center">
                      {getStatusIcon(record)}
                      <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(record)}`}>
                        {getStatusText(record)}
                      </span>
                    </div>

                    {/* Check Out Time */}
                    {record.dateTimeOfCheckOut && (
                      <div className="text-center">
                        <div className="text-sm text-gray-500">Check Out</div>
                        <div className="text-sm font-medium text-gray-900">
                          {formatDateTime(record.dateTimeOfCheckOut).time}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Working Hours */}
                  <div className="text-right">
                    {record.workedHours ? (
                      <div>
                        <div className={`text-lg font-bold ${getWorkingHoursColor(record.workedHours)}`}>
                          {record.workedHours}
                        </div>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getWorkingHoursStatusColor(record.workedHours)}`}>
                          {getWorkingHoursStatus(record.workedHours)}
                        </span>
                      </div>
                    ) : (
                      <div className="text-gray-400 text-sm">
                        <Clock className="h-4 w-4 mx-auto mb-1" />
                        In Progress
                      </div>
                    )}
                  </div>
                </div>

                {/* Additional Details */}
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Employee ID:</span>
                      <span className="ml-2 font-medium text-gray-900">
                        {record.employeeId.slice(0, 8)}...
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">Record ID:</span>
                      <span className="ml-2 font-medium text-gray-900">
                        {record.attendanceId.slice(0, 8)}...
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {attendance.length === 0 && (
        <div className="card text-center py-12">
          <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Attendance Records</h3>
          <p className="text-gray-500">
            You haven't recorded any attendance yet. Start by checking in for your first day!
          </p>
        </div>
      )}
    </div>
  );
};

export default AttendanceHistory;
