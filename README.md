# 🗺️ TripSnap

A modern mobile-first travel data collection application built for NATPAC (National Transportation Planning and Research Centre) to replace traditional manual household surveys with automated trip tracking.

![TripSnap Banner](https://images.unsplash.com/photo-1687580712698-7a6d7f9d9d49?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1200)

## 📋 Overview

TripSnap revolutionizes transportation data collection by providing an intuitive mobile application that captures comprehensive trip information including origins, destinations, travel modes, timing, and companion details - all with proper user consent mechanisms.
## Vercel URL :
https://travel-data-collection-app-7jh1.vercel.app/
## ✨ Features

### 🔐 Authentication & Account Management
- **Multiple Sign-in Options**: Email/password, Google OAuth, or Demo Mode
- **Secure User Management**: Built on Supabase Authentication
- **Optional Authentication**: Browse without signing in, authenticate for advanced features
- **Demo Mode**: Test all features without account setup

### 🗺️ Smart Map Integration
- **Interactive Route Planning**: Visual route display with origin and destination markers
- **Real-time Route Calculation**: Distance and duration estimates
- **Pin Management**: Save favorite locations
- **Multiple Map Views**: Explore different map styles

### 🔍 Intelligent Search
- **Dynamic Backgrounds**: Visual contexts change based on search type (beach/hills/city)
- **Location Autocomplete**: Fast, accurate place search
- **Favorite Places**: Quick access to saved locations
- **Recent Searches**: Easy retrieval of previous searches

### 📊 Research Dashboard
- **Advanced Analytics**: Comprehensive trip statistics and insights
- **Filtering Options**: Filter by mode, date range, and companions
- **Data Export**: Export trip data in CSV format
- **Visual Charts**: Interactive graphs showing trip patterns
- **Mode Distribution**: See breakdown of transportation methods
- **Time Analysis**: Understand trip timing patterns

### 📱 Trip Recording
- **Multi-step Form**: Intuitive trip data collection
- **Companion Tracking**: Record details about traveling companions (age, gender)
- **Transport Modes**: Support for 11+ different travel modes
  - Walking, Bicycle, Motorcycle/Scooter
  - Personal Car, Shared Car
  - Auto-rickshaw, Public/Private Bus
  - Train/Metro, Taxi/Cab, and more
- **Consent Management**: GDPR-compliant data sharing consent
- **Pre-filled Data**: Automatically use route planning data

## 🛠️ Tech Stack

- **Frontend Framework**: React 18+ with TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: Custom component library with shadcn/ui
- **Backend**: Supabase (Authentication, Edge Functions, KV Storage)
- **Icons**: Lucide React
- **State Management**: React Hooks
- **Build Tool**: Vite

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn
- A Supabase account (for full authentication features)
- Modern web browser

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/tripsnap.git
   cd tripsnap
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Supabase** (Optional - for full features)
   
   Update `/utils/supabase/info.tsx` with your Supabase credentials:
   ```typescript
   export const projectId = "your-project-id"
   export const publicAnonKey = "your-anon-key"
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:5173`

## 🔧 Configuration

### Supabase Setup (Optional)

To enable full authentication and data persistence:

1. **Create a Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Create a new project

2. **Enable Email Authentication**
   - Navigate to Authentication > Providers
   - Enable Email provider
   - Configure email templates or disable email confirmation for testing

3. **Deploy Edge Functions**
   - Install Supabase CLI
   - Deploy the functions in `/supabase/functions/server/`
   ```bash
   supabase functions deploy make-server-ad49148c
   ```

4. **Update Credentials**
   - Copy your project URL and anon key
   - Update `/utils/supabase/info.tsx`

### Demo Mode

If you don't want to set up Supabase, you can use **Demo Mode**:
- Click "Sign In" on the home screen
- When authentication service is unavailable, click "Try Demo Mode"
- Explore all features with a demo account

## 📱 Usage

### Recording a Trip

1. **Sign in** (or use Demo Mode)
2. Select **Quick Trip** from the home screen
3. Fill in trip details:
   - Origin and destination
   - Transportation mode
   - Start time
   - Consent checkbox
4. Add **companion details** (optional)
5. Review and **submit**

### Planning a Route

1. Click **Plan Your Trip** on home screen
2. Choose **starting point** and **destination**
3. Click **Plan Route & Start Trip**
4. View route on interactive map
5. Click **Start Trip Recording** to log the journey

### Viewing Analytics

1. Click **Analytics** from home screen
2. Explore trip statistics:
   - Total trips recorded
   - Mode distribution chart
   - Companion statistics
   - Time distribution patterns
3. Apply **filters** for specific analysis
4. **Export data** to CSV for further research

## 📁 Project Structure

```
tripsnap/
├── components/
│   ├── AuthScreen.tsx          # Authentication UI
│   ├── TripForm.tsx             # Trip recording form
│   ├── MapScreen.tsx            # Interactive map interface
│   ├── SearchScreen.tsx         # Location search
│   ├── DataDashboard.tsx        # Analytics dashboard
│   └── ui/                      # Reusable UI components
├── utils/
│   └── supabase/
│       ├── client.tsx           # Supabase client instance
│       ├── info.tsx             # Supabase configuration
│       └── health.tsx           # Service health check
├── supabase/
│   └── functions/
│       └── server/              # Edge functions for API
├── styles/
│   └── globals.css              # Global styles
├── App.tsx                      # Main application component
└── README.md                    # This file
```

## 🔒 Privacy & Data Security

TripSnap takes data privacy seriously:

- ✅ **User Consent Required**: All trip data collection requires explicit consent
- ✅ **Anonymous Data Usage**: Data is anonymized for research purposes
- ✅ **Secure Storage**: All data stored securely via Supabase
- ✅ **Optional Authentication**: Browse without sharing personal information
- ✅ **GDPR Compliant**: Follows data protection regulations
- ⚠️ **Not for PII**: This app is for research data, not sensitive personal information

## 🤝 Contributing

We welcome contributions! Here's how you can help:

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Commit your changes**
   ```bash
   git commit -m 'Add amazing feature'
   ```
4. **Push to the branch**
   ```bash
   git push origin feature/amazing-feature
   ```
5. **Open a Pull Request**

### Development Guidelines

- Follow existing code style
- Write meaningful commit messages
- Test your changes thoroughly
- Update documentation as needed

## 🐛 Known Issues

- Google OAuth requires additional Supabase configuration
- Email authentication needs email service setup
- Some features require active internet connection

## 🗺️ Roadmap

- [ ] Offline trip recording with sync
- [ ] Real-time GPS tracking
- [ ] Multi-language support
- [ ] Advanced route analytics
- [ ] Integration with public transit APIs
- [ ] Carbon footprint calculation
- [ ] Social features for carpooling

## 📄 License

This project is developed for NATPAC (National Transportation Planning and Research Centre) for transportation research purposes.

## 🙏 Acknowledgments

- **NATPAC**: For the vision and requirements
- **Supabase**: For the backend infrastructure
- **Unsplash**: For beautiful imagery
- **shadcn/ui**: For excellent UI components
- **Lucide**: For comprehensive icon set

## 📞 Support

For questions or issues:
- Open an issue on GitHub
- Contact: demo@tripsnap.app
- Documentation: [Link to docs]

## 🌟 Show Your Support

If you find TripSnap useful for your transportation research, please give it a ⭐ on GitHub!

---

**Built with ❤️ for better transportation planning**
