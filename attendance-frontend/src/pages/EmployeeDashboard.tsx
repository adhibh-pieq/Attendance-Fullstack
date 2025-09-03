import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Clock, 
  Calendar, 
  LogOut, 
  CheckCircle,
  Activity,
  BarChart3
} from 'lucide-react';
import type { Attendance } from '../types';
import apiService from '../services/api';
import CheckInOut from '../components/CheckInOut';
import AttendanceHistory from '../components/employee/AttendanceHistory';

type TabType = 'overview' | 'attendance' | 'checkinout';

const EmployeeDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalDays: 0,
    totalHours: 0,
    thisMonth: 0,
    avgHours: 0
  });

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadEmployeeData();
  }, []);

  const loadEmployeeData = async () => {
    setIsLoading(true);
    try {
      const attendanceRes = await apiService.getAllAttendance();
      
      if (attendanceRes.data) {
        const employeeAttendance = attendanceRes.data.filter(
          a => a.employeeId === user?.employeeId
        );
        setAttendance(employeeAttendance);

        // Calculate stats
        const totalDays = employeeAttendance.length;
        const totalHours = employeeAttendance.reduce((sum, a) => {
          if (a.workedHours) {
            const [hours, minutes] = a.workedHours.split(':').map(Number);
            return sum + hours + minutes / 60;
          }
          return sum;
        }, 0);

        const thisMonth = new Date().getMonth();
        const thisMonthAttendance = employeeAttendance.filter(a => 
          new Date(a.dateTimeOfCheckIn).getMonth() === thisMonth
        );
        const thisMonthHours = thisMonthAttendance.reduce((sum, a) => {
          if (a.workedHours) {
            const [hours, minutes] = a.workedHours.split(':').map(Number);
            return sum + hours + minutes / 60;
          }
          return sum;
        }, 0);

        setStats({
          totalDays,
          totalHours,
          thisMonth: thisMonthHours,
          avgHours: totalDays ? totalHours / totalDays : 0
        });
      }
    } catch (error) {
      console.error('Error loading employee data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'attendance', label: 'Attendance History', icon: Calendar },
    { id: 'checkinout', label: 'Check In/Out', icon: Activity }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            {/* Welcome Card */}
            <div className="card bg-gradient-to-r from-blue-500 to-blue-600 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold mb-2">
                    Welcome back, {user?.firstName}! 👋
                  </h2>
                  <p className="text-blue-100">
                    Track your attendance and manage your work schedule
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-blue-100">Today</p>
                  <p className="text-3xl font-bold">
                    {new Date().toLocaleDateString('en-US', { 
                      weekday: 'long',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="card bg-gradient-to-r from-green-500 to-green-600 text-white">
                <div className="flex items-center">
                  <Calendar className="h-8 w-8 text-green-100" />
                  <div className="ml-4">
                    <p className="text-sm text-green-100">Total Days</p>
                    <p className="text-2xl font-bold">{stats.totalDays}</p>
                  </div>
                </div>
              </div>

              <div className="card bg-gradient-to-r from-purple-500 to-purple-600 text-white">
                <div className="flex items-center">
                  <Clock className="h-8 w-8 text-purple-100" />
                  <div className="ml-4">
                    <p className="text-sm text-purple-100">Total Hours</p>
                    <p className="text-2xl font-bold">{stats.totalHours.toFixed(1)}h</p>
                  </div>
                </div>
              </div>

              <div className="card bg-gradient-to-r from-yellow-500 to-yellow-600 text-white">
                <div className="flex items-center">
                  <BarChart3 className="h-8 w-8 text-yellow-100" />
                  <div className="ml-4">
                    <p className="text-sm text-yellow-100">This Month</p>
                    <p className="text-2xl font-bold">{stats.thisMonth.toFixed(1)}h</p>
                  </div>
                </div>
              </div>

              <div className="card bg-gradient-to-r from-indigo-500 to-indigo-600 text-white">
                <div className="flex items-center">
                  <Activity className="h-8 w-8 text-indigo-100" />
                  <div className="ml-4">
                    <p className="text-sm text-indigo-100">Avg Hours</p>
                    <p className="text-2xl font-bold">{stats.avgHours.toFixed(1)}h</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={() => setActiveTab('checkinout')}
                  className="p-4 border-2 border-dashed border-blue-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-all duration-200 text-center group"
                >
                  <CheckCircle className="h-8 w-8 text-blue-500 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                  <p className="font-medium text-blue-700">Check In/Out</p>
                  <p className="text-sm text-blue-500">Record your attendance</p>
                </button>

                <button
                  onClick={() => setActiveTab('attendance')}
                  className="p-4 border-2 border-dashed border-green-300 rounded-lg hover:border-green-400 hover:bg-green-50 transition-all duration-200 text-center group"
                >
                  <Calendar className="h-8 w-8 text-green-500 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                  <p className="font-medium text-green-700">View History</p>
                  <p className="text-sm text-green-500">Check your attendance records</p>
                </button>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
              <div className="space-y-3">
                {attendance.slice(0, 5).map((record) => (
                  <div key={record.attendanceId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <div className={`h-2 w-2 rounded-full mr-3 ${
                        record.dateTimeOfCheckOut ? 'bg-green-500' : 'bg-blue-500'
                      }`}></div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {record.dateTimeOfCheckOut ? 'Checked out' : 'Checked in'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(record.dateTimeOfCheckIn).toLocaleDateString()} at{' '}
                          {new Date(record.dateTimeOfCheckIn).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                    {record.workedHours && (
                      <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded">
                        {record.workedHours}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'attendance':
        return <AttendanceHistory attendance={attendance} />;

      case 'checkinout':
        return <CheckInOut user={user!} />;

      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">Employee Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user?.firstName} {user?.lastName}</p>
                <p className="text-xs text-gray-500">{user?.role} • {user?.department}</p>
              </div>
              <button
                onClick={handleLogout}
                className="btn-outline flex items-center"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as TabType)}
                  className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-5 w-5 mr-2" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderTabContent()}
      </main>
    </div>
  );
};

export default EmployeeDashboard;
