# Smart Farming Frontend

A modern, responsive React frontend for the Smart Farming and Crop Management System.

## Features

- 🌾 **Dashboard** - Overview with key metrics and charts
- 👥 **Farmers Management** - Add and manage farmer profiles
- 🚜 **Farms Management** - Track farm locations and details
- 🌱 **Crops Management** - Manage crop information
- 💧 **Fertilizer Management** - Record fertilizer applications
- 💰 **Sales Management** - Track sales and revenue
- 📊 **Analytics** - Comprehensive reports and visualizations

## Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **React Router DOM** - Routing
- **Axios** - API communication
- **Recharts** - Data visualization
- **React Hot Toast** - Notifications
- **Lucide React** - Icons

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Backend server running on `http://localhost:5000`

### Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (already created) with:
```
VITE_API_URL=http://localhost:5000
```

4. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   └── Layout.jsx          # Main layout with sidebar
│   ├── pages/
│   │   ├── Landing.jsx         # Landing page
│   │   ├── Dashboard.jsx      # Dashboard with stats
│   │   ├── Farmers.jsx         # Farmers management
│   │   ├── Farms.jsx           # Farms management
│   │   ├── Crops.jsx           # Crops management
│   │   ├── Fertilizers.jsx     # Fertilizer management
│   │   ├── Sales.jsx           # Sales management
│   │   └── Analytics.jsx       # Analytics and reports
│   ├── services/
│   │   └── api.js              # API service layer
│   ├── context/
│   │   └── AppContext.jsx      # Global state management
│   ├── App.jsx                 # Main app component
│   ├── main.jsx                # Entry point
│   └── index.css               # Global styles
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## Features Details

### Dashboard
- Real-time statistics (Farmers, Farms, Revenue)
- Interactive charts (Pie chart, Bar chart)
- Quick action cards

### Farmers Management
- View all farmers in a table
- Add new farmers with form validation
- Search functionality

### Farms Management
- View farms with farmer details
- Add new farms with farmer selection
- Filter by location, farmer, or soil type

### Crops Management
- View all crops
- Add new crops with season selection
- Search by name or season

### Fertilizer Management
- View available fertilizers
- Apply fertilizers to farm crops
- Track applications

### Sales Management
- View all sales records
- Record new sales
- Total revenue display
- Search functionality

### Analytics
- Sales trends over time
- Revenue by crop
- Revenue by buyer
- Quantity sold by crop
- Date range filtering

## API Endpoints

The frontend connects to the following backend endpoints:

- `GET /api/farmers` - Get all farmers
- `POST /api/farmers` - Add farmer
- `GET /api/farms` - Get all farms
- `POST /api/farms` - Add farm
- `GET /api/crops` - Get all crops
- `POST /api/crops` - Add crop
- `GET /api/fertilizers` - Get all fertilizers
- `POST /api/fertilizers/apply` - Apply fertilizer
- `GET /api/sales` - Get all sales
- `POST /api/sales` - Add sale
- `GET /api/dashboard` - Get dashboard statistics

## Styling

The app uses a green and white theme:
- Primary color: `#3CB371` (Medium Sea Green)
- Clean, minimal design
- Responsive layout for mobile, tablet, and desktop
- Modern UI with smooth transitions

## Build for Production

```bash
npm run build
```

The build output will be in the `dist` directory.

## Development

The app uses:
- Hot Module Replacement (HMR) for fast development
- ESLint for code quality (if configured)
- Tailwind CSS for utility-first styling

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

This project is part of the Smart Farming Management System.

