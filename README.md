# AgriApp - Comprehensive Agricultural Marketplace

A full-featured agricultural marketplace application built with Flutter and Node.js, designed to connect farmers, agents, retailers, and administrators in a secure and efficient ecosystem.

## 🚀 New Features Implemented

### 1. Enhanced User Types & Flows

#### 👨‍🌾 **Farmer**
- **Enhanced Profile**: Name, Location, Crops, Season, Production capacity, Payment preference
- **Crop Management**: Add products with photos, quantity, quality grade, price
- **Quality Control**: Integrated QC checklist with moisture %, freshness rating, pest-free status
- **Notifications**: Order received, Payment updates, Delivery schedule
- **Wallet**: Earnings, withdrawal request, micro-loan eligibility check
- **Quality Feedback**: View buyer/agent quality ratings for products

#### 👨‍💼 **Farmer Agent (New)**
- **Enhanced Profile**: Name, Location, Area coverage, Farmer network, Commission rate
- **Verification**: Agent ID verification, Linked farmer profiles
- **Bulk Operations**: Bulk upload crops from multiple farmers
- **Logistics**: Manage delivery logistics for assigned farmers
- **Quality Support**: Assist with quality inspections and grading
- **Wallet**: Commission tracking, instant payouts, micro-finance options

#### 🏪 **Retailer/Dealer**
- **Enhanced Profile**: Business name, Type, Location, Purchase history
- **Advanced Search**: Filter by crop, quantity, quality, delivery time
- **Order Management**: Place, track, reorder with enhanced tracking
- **Wallet**: Payment history, credit option requests

#### 👨‍💻 **Admin (Agrilink)**
- **Dashboard**: Active users, orders, payments, disputes overview
- **Quality Management**: Review QC reports, dispute resolution tools
- **Disaster Management**: Fund allocation, emergency payouts, compensation tracking
- **Analytics**: Sales trends, regional supply/demand heatmaps, KPI tracking

### 2. Quality Control Layer

#### 🔍 **Integrated QC Checklist**
- Moisture percentage tracking
- Freshness rating (1-5 scale)
- Pest-free status verification
- Color grade assessment
- Size consistency evaluation
- Damage percentage calculation
- Organic certification tracking

#### 📸 **Photo-based Verification**
- Upload 3-5 images before pickup
- QC inspection images
- Auto-quality grading based on checklist

#### 👨‍🔬 **Third-party QC Agent System**
- Optional inspection service before dispatch
- Professional QC agents with specializations
- Performance tracking and ratings
- Scheduled inspections with priority levels

#### 🏷️ **Auto-tagging System**
- "Premium", "Standard", "Low-grade" badges
- Automatic grade calculation based on QC scores
- Quality-based pricing recommendations

### 3. Special Features

#### 🚨 **Disaster Management Fund**
- Emergency payout system for affected users
- Disaster reporting and verification
- Compensation claim processing
- Fund allocation tracking
- Admin-side disaster management dashboard

#### 💰 **Micro-finance Integration**
- bKash Loan API integration (for agents first, then farmers)
- Credit score calculation
- Loan eligibility assessment
- Payment history tracking

#### 🛡️ **Escrow Protection**
- Funds held until delivery & QC confirmation
- Dispute resolution system
- Refund processing
- Payment security

#### 📱 **Offline Mode Support**
- Limited feature set for low-internet areas
- Local data storage
- Sync when connection restored
- Offline transaction tracking

## 🏗️ Technical Architecture

### Backend (Node.js + MongoDB)

#### **Enhanced Models**
- **User Model**: Extended with user-specific fields, verification status, quality ratings
- **Crop Model**: Enhanced QC, escrow, disaster management, offline support
- **Order Model**: Escrow protection, delivery tracking, dispute resolution
- **Wallet Model**: Micro-finance, disaster fund, transaction limits
- **New Models**:
  - `NotificationModel`: User notifications and preferences
  - `DisasterModel`: Disaster reporting and management
  - `QCAgentModel`: Quality control agent management

#### **New API Routes**
- `/api/admin/*` - Admin dashboard and management
- `/api/notifications/*` - User notification system
- `/api/disasters/*` - Disaster management
- `/api/qc-agents/*` - Quality control operations

### Frontend (Flutter)

#### **New Dependencies**
- `image_picker` - Image handling and camera
- `fl_chart` - Charts and analytics
- `geolocator` - Location services
- `flutter_local_notifications` - Push notifications
- `sqflite` - Offline storage
- `provider` - State management

#### **New Screens**
- **Admin Dashboard**: Complete admin interface with navigation
- **Quality Management**: QC reports and agent performance
- **Disaster Management**: Fund allocation and compensation
- **Analytics**: Sales trends and regional data
- **User Management**: User verification and management
- **Dispute Resolution**: Order dispute handling

## 🔧 Setup Instructions

### Prerequisites
- Node.js 18+
- MongoDB 6+
- Flutter 3.8+
- Android Studio / Xcode

### Backend Setup
```bash
cd agri_app_backend
npm install
cp .env.example .env
# Configure your MongoDB URI and JWT secret
npm start
```

### Frontend Setup
```bash
cd agri_app
flutter pub get
flutter run
```

### Environment Variables
Create a `.env` file in the backend directory:
```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
PORT=5000
```

## 📊 Database Schema

### User Collection
- Enhanced profile fields for each user type
- Verification status and KYC information
- Quality ratings and credit scores
- Offline mode support

### Crop Collection
- Comprehensive QC checklist
- Third-party QC agent information
- Escrow and payment details
- Disaster impact tracking

### Order Collection
- Escrow protection system
- Delivery tracking and logistics
- Dispute resolution workflow
- Quality confirmation

### New Collections
- **Notifications**: User notification system
- **Disasters**: Disaster reports and management
- **QCAgents**: Quality control agent profiles

## 🔐 Security Features

- JWT-based authentication
- Role-based access control
- Escrow payment protection
- KYC verification system
- Transaction limits and monitoring

## 📱 Mobile Features

- Offline mode support
- Push notifications
- Image capture and upload
- Location services
- QR code generation
- PDF reports

## 🚀 Deployment

### Backend
- Deploy to Heroku, AWS, or any Node.js hosting
- Configure MongoDB Atlas connection
- Set environment variables

### Frontend
- Build APK/IPA for mobile deployment
- Deploy web version to Firebase Hosting or similar
- Configure API endpoints

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## 🔄 Roadmap

### Phase 2 (Next Release)
- Advanced analytics and reporting
- Machine learning for quality prediction
- Blockchain integration for transparency
- Multi-language support
- Advanced payment gateways

### Phase 3 (Future)
- IoT integration for real-time monitoring
- AI-powered crop recommendations
- Advanced logistics optimization
- International market expansion

---

**Built with ❤️ for the agricultural community**
