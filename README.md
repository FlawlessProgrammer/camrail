# CamRail Smart Ticketing System

A comprehensive train ticket booking platform for Cameroon Railway (Camrail) built with modern web technologies. This system provides a complete solution for passengers to search, book, and manage train tickets while offering administrators powerful tools for system management.

## 🚂 Features

### User Features
- **User Registration & Authentication**: Secure account creation and login system
- **Smart Train Search**: Search trains by origin, destination, and date
- **Seat Selection**: Interactive seat selection with real-time availability
- **E-Ticket Generation**: Digital tickets with QR codes for easy validation
- **Booking Management**: View, download, and cancel tickets
- **Offline Capability**: Basic functionality works without internet connection
- **Mobile Responsive**: Optimized for all devices and screen sizes

### Admin Features
- **Dashboard Analytics**: Real-time statistics and performance metrics
- **Train Management**: Add, edit, and manage train information
- **Route Management**: Configure routes, schedules, and pricing
- **User Management**: View and manage user accounts
- **Booking Overview**: Monitor all bookings and transactions
- **Revenue Reports**: Detailed financial reporting and analytics

### Technical Features
- **Progressive Web App (PWA)**: Works offline with service worker
- **Secure Authentication**: Password hashing and session management
- **RESTful API**: Clean API design for frontend-backend communication
- **Database Optimization**: Indexed queries and stored procedures
- **Real-time Updates**: Live data updates for schedules and availability
- **Error Handling**: Comprehensive error handling and user feedback

## 🛠️ Technology Stack

### Frontend
- **HTML5**: Semantic markup with accessibility features
- **CSS3 & Tailwind CSS**: Modern styling with utility-first framework
- **Vanilla JavaScript**: Native ES6+ for optimal performance
- **Service Workers**: Offline functionality and caching

### Backend
- **Python Flask**: Lightweight web framework
- **SQLAlchemy**: ORM for database operations
- **Flask-Login**: User session management
- **Werkzeug**: Password hashing and security

### Database
- **MySQL**: Relational database with optimized schema
- **Stored Procedures**: Complex operations handled at database level
- **Indexing**: Performance optimization for common queries

### Additional Tools
- **Chart.js**: Data visualization for analytics
- **Font Awesome**: Icon library
- **QR Code Generation**: Ticket validation system

## 📁 Project Structure

```
camrail-ticketing-system/
├── app.py                 # Main Flask application
├── config.py              # Application configuration
├── models.py              # Database models
├── seed_data.py           # Sample data generation
├── requirements.txt       # Python dependencies
├── database_schema.sql    # Complete database schema
├── README.md             # This file
├── .env                  # Environment variables
├── templates/            # HTML templates
│   ├── base.html         # Base template
│   ├── index.html        # Homepage
│   ├── auth/             # Authentication pages
│   ├── booking/          # Booking system pages
│   ├── user/             # User dashboard
│   └── admin/            # Admin panel
└── static/               # Static assets
    ├── css/
    │   └── style.css     # Custom styles
    └── js/
        ├── app.js        # Main JavaScript
        └── sw.js         # Service worker
```

## 🚀 Installation & Setup

### Prerequisites
- Python 3.8+
- MySQL 8.0+
- Node.js (for development tools)

### 1. Clone Repository
```bash
git clone https://github.com/your-username/camrail-ticketing-system.git
cd camrail-ticketing-system
```

### 2. Create Virtual Environment
```bash
python -m venv venv

# Windows
venv\Scripts\activate

# Linux/macOS
source venv/bin/activate
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Database Setup
```bash
# Create MySQL database
mysql -u root -p
CREATE DATABASE camrail_db;
exit

# Import schema
mysql -u root -p camrail_db < database_schema.sql
```

### 5. Environment Configuration
```bash
# Copy environment file
cp .env.example .env

# Edit .env file with your database credentials
SECRET_KEY=your-secret-key-here
DATABASE_URL=mysql+pymysql://root:password@localhost:3306/camrail_db
```

### 6. Run Application
```bash
python app.py
```

Visit `http://localhost:5000` to access the application.

## 👥 User Accounts

### Demo Credentials
- **Regular User**: user@example.com / user123
- **Admin User**: admin@camrail.cm / admin123

## 📊 Database Schema

### Core Tables
- **users**: User accounts and authentication
- **stations**: Train stations and locations
- **trains**: Train information and capacity
- **routes**: Train routes between stations
- **tickets**: Booking records and passenger details
- **payments**: Payment processing and status

### Additional Tables
- **seat_assignments**: Seat availability management
- **train_schedules**: Daily operation schedules
- **notifications**: System notifications
- **system_logs**: Audit trail and logging

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Booking System
- `GET /api/stations` - Get all stations
- `GET /api/search/trains` - Search available trains
- `POST /api/book/ticket` - Book a ticket
- `GET /api/user/tickets` - Get user tickets

### Admin Functions
- `GET /api/admin/stats` - System statistics
- `GET /api/admin/users` - User management
- `GET /api/admin/bookings` - Booking management

## 🎨 UI/UX Design

### Design System
- **Primary Color**: Blue (#1E40AF) - Trust and reliability
- **Secondary Color**: Teal (#14B8A6) - Modern and fresh
- **Accent Color**: Orange (#D97706) - Energy and action
- **Typography**: Inter font family for readability
- **Spacing**: 8px grid system for consistency

### Key Features
- **Mobile-First**: Optimized for mobile devices
- **Accessibility**: WCAG 2.1 AA compliant
- **Performance**: Optimized loading and interactions
- **Animation**: Subtle micro-interactions for engagement

## 📱 Offline Functionality

The application includes comprehensive offline capabilities:

- **Service Worker**: Caches essential resources
- **Local Storage**: Stores user preferences and data
- **Offline Indicator**: Shows connection status
- **Background Sync**: Syncs data when connection returns
- **Cached API Responses**: Shows cached data when offline

## 🔒 Security Features

- **Password Hashing**: Bcrypt for secure password storage
- **Session Management**: Secure user sessions
- **SQL Injection Prevention**: Parameterized queries
- **XSS Protection**: Input sanitization and validation
- **CSRF Protection**: Cross-site request forgery prevention

## 📈 Performance Optimization

- **Database Indexing**: Optimized query performance
- **Lazy Loading**: Images and content loaded on demand
- **Minification**: Compressed CSS and JavaScript
- **Caching**: Browser and server-side caching
- **CDN**: External resources from CDN

## 🧪 Testing

### Manual Testing Checklist
- [ ] User registration and login
- [ ] Train search functionality
- [ ] Ticket booking process
- [ ] Payment processing
- [ ] Admin dashboard access
- [ ] Mobile responsiveness
- [ ] Offline functionality

### Test Data
The system includes comprehensive test data:
- 5 major stations across Cameroon
- 3 different train classes
- Multiple routes and schedules
- Sample bookings and payments

## 🚀 Deployment

### Production Setup
1. Configure production database
2. Set environment variables
3. Enable HTTPS
4. Set up backup systems
5. Configure monitoring

### Recommended Hosting
- **Backend**: Railway, Heroku, or DigitalOcean
- **Database**: Amazon RDS or PlanetScale
- **Frontend Assets**: CloudFlare or AWS CloudFront

## 📞 Support & Contact

For support or inquiries:
- Email: support@camrail.cm
- Phone: +237 123 456 789
- Address: Yaoundé, Cameroon

## 📄 License

This project is proprietary software developed for Cameroon Railway Corporation. All rights reserved.

## 🔄 Version History

### v1.0.0 (2025)
- Initial release
- Core booking functionality
- Admin dashboard
- Mobile optimization
- Offline capabilities

## 🤝 Contributing

This is a proprietary system for Cameroon Railway. Internal contributions should follow:
1. Fork the internal repository
2. Create feature branch
3. Implement changes with tests
4. Submit pull request for review

## 🌟 Acknowledgments

- Inspired by modern railway systems worldwide
- Built with accessibility and user experience in mind
- Designed for the unique needs of Cameroonian passengers
- Optimized for local network conditions and device capabilities

---

© 2025 CamRail Smart Ticketing System. All rights reserved.