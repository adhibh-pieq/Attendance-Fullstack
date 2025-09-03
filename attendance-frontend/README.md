# Attendance Management System - Frontend

A modern, responsive web application built with React 19, TypeScript, and Tailwind CSS for managing employee attendance and administrative functions.

## 🚀 Features

### Admin Dashboard
- **Employee Management**: Add, view, and delete employees
- **Attendance Overview**: Monitor all employee attendance records
- **Working Hours Summary**: Generate reports with date range filtering
- **Check In/Out**: Personal attendance tracking
- **Real-time Statistics**: Dashboard with key metrics

### Employee Dashboard
- **Personal Overview**: Individual statistics and welcome message
- **Attendance History**: View personal attendance records grouped by month
- **Check In/Out**: Simple attendance recording interface
- **Working Hours Tracking**: Monitor daily and monthly hours

### Technical Features
- **Responsive Design**: Works on all device sizes
- **Real-time Updates**: Live data synchronization
- **Role-based Access**: Secure admin and employee views
- **Modern UI/UX**: Beautiful, intuitive interface
- **Type Safety**: Full TypeScript implementation

## 🛠️ Tech Stack

- **Frontend Framework**: React 19 + Vite
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Routing**: React Router DOM
- **State Management**: React Context API
- **HTTP Client**: Fetch API
- **Build Tool**: Vite

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Backend API running (Kotlin + Dropwizard + PostgreSQL)

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

### 3. Build for Production
```bash
npm run build
```

### 4. Preview Production Build
```bash
npm run preview
```

## 🔧 Configuration

### API Endpoint
The frontend connects to the backend API. Update the API base URL in `src/services/api.ts`:

```typescript
const API_BASE_URL = 'http://localhost:8081'; // Change this to your backend URL
```

### Environment Variables
Create a `.env` file in the root directory:

```env
VITE_API_BASE_URL=http://localhost:8081
VITE_APP_TITLE=Attendance Management System
```

## 📱 Usage

### Admin Login
1. Navigate to the login page
2. Select "Admin" login type
3. Use demo credentials: `demo123` / `password`
4. Access full administrative features

### Employee Login
1. Navigate to the login page
2. Select "Employee" login type
3. Use demo credentials: `demo123` / `password`
4. Access personal attendance features

## 🎨 Design System

### Color Palette
- **Primary**: Blue shades for main actions and branding
- **Secondary**: Green shades for success states and confirmations
- **Accent**: Purple shades for highlights and special elements
- **Warning**: Orange shades for alerts and notifications
- **Danger**: Red shades for errors and destructive actions

### Components
- **Cards**: Consistent container styling with shadows and borders
- **Buttons**: Multiple variants (primary, secondary, outline, danger)
- **Forms**: Styled inputs with focus states and validation
- **Tables**: Responsive data tables with hover effects
- **Status Badges**: Color-coded status indicators

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── admin/          # Admin-specific components
│   ├── employee/       # Employee-specific components
│   └── CheckInOut.tsx  # Shared attendance component
├── contexts/           # React context providers
├── pages/              # Page components
├── services/           # API and external services
├── types/              # TypeScript type definitions
├── App.tsx            # Main application component
├── main.tsx           # Application entry point
└── index.css          # Global styles and Tailwind
```

## 🔌 API Integration

The frontend integrates with the following backend endpoints:

### Employee Management
- `GET /employees` - Fetch all employees
- `POST /employees` - Add new employee
- `DELETE /employees/{id}` - Delete employee

### Attendance Management
- `GET /attendance/all` - Fetch all attendance records
- `POST /attendance/checkin` - Employee check-in
- `PUT /attendance/checkout` - Employee check-out
- `GET /attendance/summary` - Working hours summary

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Static Hosting
The build output in `dist/` can be deployed to:
- Vercel
- Netlify
- GitHub Pages
- AWS S3
- Any static hosting service

### Environment Configuration
Ensure your production environment has the correct API endpoint configured.

## 🧪 Development

### Code Quality
- **TypeScript**: Strict type checking enabled
- **ESLint**: Code linting and formatting
- **Prettier**: Code formatting (if configured)

### Testing
```bash
npm run test        # Run unit tests
npm run test:watch  # Run tests in watch mode
npm run test:coverage # Generate coverage report
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Check the documentation
- Review the code comments
- Open an issue on GitHub

## 🔄 Updates

### Recent Changes
- React 19 compatibility
- Enhanced TypeScript types
- Improved responsive design
- Better error handling
- Performance optimizations

---

Built with ❤️ using React, TypeScript, and Tailwind CSS
