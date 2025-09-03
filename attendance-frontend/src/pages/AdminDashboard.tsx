import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Users, 
  Clock, 
  BarChart3, 
  LogOut, 
  User,
  Calendar,
  TrendingUp,
  Activity
} from 'lucide-react';
import type { Employee, Attendance } from '../types';
import apiService from '../services/api';
import EmployeeManagement from '../components/admin/EmployeeManagement';
import AttendanceOverview from '../components/admin/AttendanceOverview';
import WorkingHoursSummary from '../components/admin/WorkingHoursSummary';
import CheckInOut from '../components/CheckInOut';

type TabType = 'overview' | 'employees' | 'attendance' | 'summary' | 'checkinout';

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalAttendance: 0,
    activeToday: 0,
    avgWorkingHours: 0
  });

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const [employeesRes, attendanceRes] = await Promise.all([
        apiService.getAllEmployees(),
        apiService.getAllAttendance()
      ]);

      if (employeesRes.data) setEmployees(employeesRes.data);
      if (attendanceRes.data) setAttendance(attendanceRes.data);

      // Calculate stats
      const today = new Date().toISOString().split('T')[0];
      const activeToday = attendanceRes.data?.filter(a => 
        a.dateTimeOfCheckIn.startsWith(today) && !a.dateTimeOfCheckOut
      ).length || 0;

      const totalHours = attendanceRes.data?.reduce((sum, a) => {
        if (a.workedHours) {
          const [hours, minutes] = a.workedHours.split(':').map(Number);
          return sum + hours + minutes / 60;
        }
        return sum;
      }, 0) || 0;

      setStats({
        totalEmployees: employeesRes.data?.length || 0,
        totalAttendance: attendanceRes.data?.length || 0,
        activeToday,
        avgWorkingHours: attendanceRes.data?.length ? totalHours / attendanceRes.data.length : 0
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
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
    { id: 'employees', label: 'Employees', icon: Users },
    { id: 'attendance', label: 'Attendance', icon: Clock },
    { id: 'summary', label: 'Working Hours', icon: TrendingUp },
    { id: 'checkinout', label: 'Check In/Out', icon: Activity }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="card bg-gradient-to-r from-blue-500 to-blue-600 text-white">
                <div className="flex items-center">
                  <Users className="h-8 w-8 text-blue-100" />
                  <div className="ml-4">
                    <p className="text-sm text-blue-100">Total Employees</p>
                    <p className="text-2xl font-bold">{stats.totalEmployees}</p>
                  </div>
                </div>
              </div>

              <div className="card bg-gradient-to-r from-green-500 to-green-600 text-white">
                <div className="flex items-center">
                  <Clock className="h-8 w-8 text-green-100" />
                  <div className="ml-4">
                    <p className="text-sm text-green-100">Total Attendance</p>
                    <p className="text-2xl font-bold">{stats.totalAttendance}</p>
                  </div>
                </div>
              </div>

              <div className="card bg-gradient-to-r from-purple-500 to-purple-600 text-white">
                <div className="flex items-center">
                  <User className="h-8 w-8 text-purple-100" />
                  <div className="ml-4">
                    <p className="text-sm text-purple-100">Active Today</p>
                    <p className="text-2xl font-bold">{stats.activeToday}</p>
                  </div>
                </div>
              </div>

              <div className="card bg-gradient-to-r from-yellow-500 to-yellow-600 text-white">
                <div className="flex items-center">
                  <Calendar className="h-8 w-8 text-yellow-100" />
                  <div className="ml-4">
                    <p className="text-sm text-yellow-100">Avg Hours</p>
                    <p className="text-2xl font-bold">{stats.avgWorkingHours.toFixed(1)}h</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
              <div className="space-y-3">
                {attendance.slice(0, 5).map((record) => (
                  <div key={record.attendanceId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <div className="h-2 w-2 bg-green-500 rounded-full mr-3"></div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          Employee {record.employeeId.slice(0, 8)}...
                        </p>
                        <p className="text-xs text-gray-500">
                          Checked in at {new Date(record.dateTimeOfCheckIn).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-gray-400">
                      {new Date(record.dateTimeOfCheckIn).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'employees':
        return <EmployeeManagement employees={employees} onRefresh={loadDashboardData} />;

      case 'attendance':
        return <AttendanceOverview attendance={attendance} />;

      case 'summary':
        return <WorkingHoursSummary onLoadSummary={() => {}} />;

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
          <p className="text-gray-600">Loading dashboard...</p>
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
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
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

export default AdminDashboard;
