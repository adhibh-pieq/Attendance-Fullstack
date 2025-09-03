import React, { useState, useEffect } from 'react';
import { User, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import type { User as UserType } from '../types';
import apiService from '../services/api';

interface CheckInOutProps {
  user: UserType;
}

const CheckInOut: React.FC<CheckInOutProps> = ({ user }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [lastCheckIn, setLastCheckIn] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    checkCurrentStatus();
  }, []);

  const checkCurrentStatus = async () => {
    try {
      const attendanceRes = await apiService.getAllAttendance();
      if (attendanceRes.data) {
        const today = new Date().toISOString().split('T')[0];
        const todayRecord = attendanceRes.data.find(a => 
          a.employeeId === user.employeeId && 
          a.dateTimeOfCheckIn.startsWith(today) &&
          !a.dateTimeOfCheckOut
        );
        
        setIsCheckedIn(!!todayRecord);
        if (todayRecord) {
          setLastCheckIn(todayRecord.dateTimeOfCheckIn);
        }
      }
    } catch (error) {
      console.error('Error checking status:', error);
    }
  };

  const handleCheckIn = async () => {
    setIsLoading(true);
    setMessage(null);

    try {
      const checkInData = {
        employeeId: user.employeeId,
        checkIn: currentTime.toISOString()
      };

      const response = await apiService.checkIn(checkInData);
      
      if (response.error) {
        setMessage({ type: 'error', text: response.error });
      } else {
        setMessage({ type: 'success', text: 'Successfully checked in!' });
        setIsCheckedIn(true);
        setLastCheckIn(currentTime.toISOString());
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to check in. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setIsLoading(true);
    setMessage(null);

    try {
      const checkOutData = {
        employeeId: user.employeeId,
        checkOut: currentTime.toISOString()
      };

      const response = await apiService.checkOut(checkOutData);
      
      if (response.error) {
        setMessage({ type: 'error', text: response.error });
      } else {
        setMessage({ type: 'success', text: 'Successfully checked out!' });
        setIsCheckedIn(false);
        setLastCheckIn(null);
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to check out. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card">
        <div className="text-center mb-8">
          <div className="h-20 w-20 bg-gradient-to-r from-blue-500 to-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="h-10 w-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {user.firstName} {user.lastName}
          </h2>
          <p className="text-gray-600">
            {user.role} • {user.department}
          </p>
        </div>

        {/* Current Time Display */}
        <div className="text-center mb-8">
          <div className="bg-gray-50 rounded-lg p-6">
            <Clock className="h-8 w-8 text-blue-500 mx-auto mb-2" />
            <p className="text-3xl font-bold text-gray-900 mb-1">
              {formatTime(currentTime)}
            </p>
            <p className="text-gray-600">{formatDate(currentTime)}</p>
          </div>
        </div>

        {/* Status and Actions */}
        <div className="space-y-6">
          {/* Current Status */}
          <div className={`p-4 rounded-lg border-2 ${
            isCheckedIn 
              ? 'border-green-200 bg-green-50' 
              : 'border-blue-200 bg-blue-50'
          }`}>
            <div className="flex items-center justify-center">
              {isCheckedIn ? (
                <>
                  <CheckCircle className="h-6 w-6 text-green-600 mr-2" />
                  <span className="text-green-700 font-medium">Currently Checked In</span>
                </>
              ) : (
                <>
                  <XCircle className="h-6 w-6 text-blue-600 mr-2" />
                  <span className="text-blue-700 font-medium">Not Checked In</span>
                </>
              )}
            </div>
            
            {lastCheckIn && (
              <p className="text-center text-sm text-gray-600 mt-2">
                Last check-in: {new Date(lastCheckIn).toLocaleTimeString()}
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-4">
            {!isCheckedIn ? (
              <button
                onClick={handleCheckIn}
                disabled={isLoading}
                className="flex-1 btn-primary py-4 text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Checking In...
                  </div>
                ) : (
                  <>
                    <CheckCircle className="h-5 w-5 mr-2 inline" />
                    Check In
                  </>
                )}
              </button>
            ) : (
              <button
                onClick={handleCheckOut}
                disabled={isLoading}
                className="flex-1 btn-secondary py-4 text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Checking Out...
                  </div>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 mr-2 inline" />
                    Check Out
                  </>
                )}
              </button>
            )}
          </div>

          {/* Message Display */}
          {message && (
            <div className={`p-4 rounded-lg border ${
              message.type === 'success' 
                ? 'border-green-200 bg-green-50 text-green-700' 
                : 'border-red-200 bg-red-50 text-red-700'
            }`}>
              <div className="flex items-center">
                {message.type === 'success' ? (
                  <CheckCircle className="h-5 w-5 mr-2" />
                ) : (
                  <AlertCircle className="h-5 w-5 mr-2" />
                )}
                {message.text}
              </div>
            </div>
          )}

          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2">Instructions:</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Click "Check In" when you start your work day</li>
              <li>• Click "Check Out" when you finish your work day</li>
              <li>• You can only check in once per day</li>
              <li>• Check-out time must be after check-in time</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckInOut;
