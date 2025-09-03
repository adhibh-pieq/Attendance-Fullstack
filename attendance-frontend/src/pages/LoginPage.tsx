import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { User, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import apiService from '../services/api';

const LoginPage: React.FC = () => {
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSampleCredentials, setShowSampleCredentials] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await apiService.login({ employeeId, password });
      
      if (response.success && response.user) {
        login(response.user);
        navigate(response.user.isAdmin ? '/admin' : '/employee');
      } else {
        setError(response.message || 'Login failed');
      }
    } catch (error) {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const sampleCredentials = [
    { name: 'Admin (CEO)', uuid: 'bb07d0c9-84e3-42f1-8314-b5dd07e58263', password: 'admin123', role: 'CEO' },
    { name: 'Manager', uuid: 'bf89ea29-09b7-48ff-8c43-3f9a6006095e', password: 'manager123', role: 'MANAGER' },
    { name: 'Developer', uuid: '7aefd9f2-857e-48ef-9467-f804541bf9bf', password: 'developer123', role: 'DEVELOPER' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-gradient-to-r from-blue-500 to-green-500 rounded-full flex items-center justify-center mb-4">
            <User className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome Back
          </h2>
          <p className="text-gray-600">
            Sign in to your attendance account
          </p>
        </div>

        {/* Login Form */}
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Employee ID Input */}
            <div>
              <label htmlFor="employeeId" className="form-label">
                Employee UUID
              </label>
              <div className="relative">
                <input
                  id="employeeId"
                  type="text"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  className="input-field pr-10"
                  placeholder="Enter your employee UUID"
                  required
                />
                <User className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pr-10"
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="flex items-center p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
                <AlertCircle className="h-5 w-5 mr-2" />
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full py-3 text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Signing In...
                </div>
              ) : (
                <>
                  <Lock className="h-5 w-5 mr-2 inline" />
                  Sign In
                </>
              )}
            </button>
          </form>

          {/* Sample Credentials */}
          <div className="mt-6">
            <button
              type="button"
              onClick={() => setShowSampleCredentials(!showSampleCredentials)}
              className="text-sm text-blue-600 hover:text-blue-800 font-medium"
            >
              {showSampleCredentials ? 'Hide' : 'Show'} Sample Credentials
            </button>
            
            {showSampleCredentials && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="text-sm font-medium text-blue-900 mb-3">Sample Login Credentials:</h4>
                <div className="space-y-2">
                  {sampleCredentials.map((cred, index) => (
                    <div key={index} className="text-xs text-blue-800">
                      <div className="font-medium">{cred.name} ({cred.role}):</div>
                      <div className="font-mono bg-blue-100 px-2 py-1 rounded">
                        UUID: {cred.uuid}
                      </div>
                      <div className="font-mono bg-blue-100 px-2 py-1 rounded">
                        Password: {cred.password}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-sm text-gray-500">
          <p>Use your employee UUID and password to access your dashboard</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
