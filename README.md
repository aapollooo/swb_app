# SWB Party Needs - Integrated Management System

A comprehensive **Web-based Integrated Management System and Online Reservation for SWB Party Needs with Decision Support System & Mobile Application**.

## Features

### 🎉 Party Reservation System
- **Event Types**: Birthday Parties, Weddings, Corporate Events, Anniversaries, Graduations, and Custom Events
- **Party Packages**: 
  - Basic Package (₱500)
  - Premium Package (₱1,200)
  - Deluxe Package (₱2,500)
  - Custom Package (Select your own equipment)
- **Equipment Selection**: Sound System, Projector & Screen, Lighting Setup, Stage & Platform, Tables & Chairs, Decorations, Catering Equipment, Photography Setup

### 📊 Decision Support System (DSS)
- **Analytics Dashboard**: 
  - Key Performance Indicators (KPIs)
  - Revenue Analytics & Forecasting
  - Business Insights
  - Equipment Usage Statistics
  - Monthly Trends Analysis
- **Intelligent Recommendations**:
  - High Priority Alerts (pending reservations, cancellation rates)
  - Peak Time Optimization Suggestions
  - Equipment Investment Recommendations
  - Service Promotion Opportunities
  - Pricing Strategy Insights

### 🛠️ Integrated Management System
- **Reservation Management**: 
  - View all reservations
  - Filter by status (pending, confirmed, cancelled)
  - Search functionality
  - Edit and update reservations
  - Status management
- **Equipment Management**:
  - Track equipment inventory
  - View booking history
  - Monitor upcoming bookings
  - Equipment status tracking (available, in-use, maintenance)

### 👥 User Management
- **Role-Based Access**:
  - Customer: Book reservations, view own bookings
  - Staff: Full management access, analytics, equipment management
- **Authentication**: Secure login and registration system

### 📱 Cross-Platform Support
- **Mobile**: iOS and Android native apps
- **Web**: Responsive web application
- Built with React Native and Expo for seamless cross-platform experience

## Technology Stack

- **Frontend**: React Native, Expo
- **UI Library**: React Native Paper
- **Navigation**: React Navigation
- **Backend**: Supabase (PostgreSQL database, Authentication, Real-time subscriptions)
- **State Management**: React Context API

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd swb_app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Supabase**
   - Update `src/config/supabase.js` with your Supabase credentials
   - Or set environment variables in `app.json`

4. **Database Setup**
   Create the following tables in Supabase:
   - `users` table with columns: id, name, email, phone, role
   - `reservations` table with columns: id, user_id, customer_name, customer_email, customer_phone, service, package, package_name, equipment (JSON), date, time, guests, status, notes, created_at, updated_at

5. **Run the application**
   ```bash
   # For mobile
   npm start
   # Then press 'i' for iOS or 'a' for Android
   
   # For web
   npm run web
   ```

## Project Structure

```
swb_app/
├── App.js                 # Main app component with navigation
├── app.json              # Expo configuration
├── package.json          # Dependencies
├── src/
│   ├── config/
│   │   └── supabase.js  # Supabase client configuration
│   ├── context/
│   │   ├── AuthContext.js              # Authentication context
│   │   ├── ReservationContext.js      # Reservation management context
│   │   └── DecisionSupportContext.js  # Decision Support System context
│   ├── screens/
│   │   ├── LandingScreen.js           # Landing page
│   │   ├── LoginScreen.js             # Login page
│   │   ├── RegisterScreen.js          # Registration page
│   │   ├── HomeScreen.js              # Dashboard/home screen
│   │   ├── BookingScreen.js           # Create new reservation
│   │   ├── ReservationsScreen.js      # View reservations
│   │   ├── ReservationDetailScreen.js # Reservation details
│   │   ├── EditReservationScreen.js   # Edit reservation
│   │   ├── ManagementScreen.js        # Staff management screen
│   │   ├── DecisionSupportScreen.js   # Analytics & DSS dashboard
│   │   └── EquipmentManagementScreen.js # Equipment management
│   └── theme/
│       └── theme.js       # App theme configuration
└── README.md
```

## Key Features Explained

### Decision Support System
The DSS provides:
- **Real-time Analytics**: Automatically calculates KPIs from reservation data
- **Revenue Forecasting**: Predicts future revenue based on current trends
- **Smart Recommendations**: AI-like suggestions for business optimization
- **Trend Analysis**: Identifies patterns in bookings, equipment usage, and peak times

### Equipment Management
- Tracks all equipment types and their usage
- Shows upcoming bookings for each equipment
- Provides status tracking (available, in-use, maintenance)
- Calculates booking statistics per equipment

### Responsive Design
- Optimized for mobile devices (iOS & Android)
- Web-responsive layout for desktop browsers
- Consistent UI/UX across all platforms

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  role TEXT DEFAULT 'customer' CHECK (role IN ('customer', 'staff'))
);
```

### Reservations Table
```sql
CREATE TABLE reservations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  service TEXT NOT NULL,
  package TEXT,
  package_name TEXT,
  equipment JSONB,
  date DATE NOT NULL,
  time TIME NOT NULL,
  guests INTEGER NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

## Future Enhancements

- [ ] Payment integration
- [ ] Email notifications
- [ ] Calendar view for reservations
- [ ] Advanced reporting and exports
- [ ] Multi-language support
- [ ] Push notifications
- [ ] Inventory tracking with stock levels
- [ ] Staff scheduling system

## License

This project is developed for SWB Party Needs management system.

## Contact

For questions or support, please contact the development team.
