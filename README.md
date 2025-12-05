# 💰 Pocket Planner - Smart Expense Management

A financial planning application with organization management and role-based access control.

## 🏗️ Project Structure

The project follows a clean separation between frontend and backend:

- `/client`: Frontend React application
  - Built with React, TypeScript, and Tailwind CSS
  - Runs on port 3000

- `/server`: Backend Express.js API
  - Built with Node.js, Express, TypeScript, and MongoDB
  - Runs on port 3001

- `/public`: Static assets

## ✨ Features

### 🔐 User Authentication
- Secure login system with JWT
- Role-based access control (SuperAdmin, Admin, Member)
- Organization management
- User management
- Registration request workflow

## 📋 Setup and Run Instructions

### 1. Configure Environment
1. Navigate to the `server` directory
2. Edit `.env` file if necessary (MongoDB connection string, JWT secret)

### 2. Install Dependencies
Run these commands from the project root directory:

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 3. Seed the Database
From the `server` directory:

```bash
npm run seed
```

This will create:
- 2 Organizations: TechCorp Inc. and EcoSolutions
- 5 Users with different roles across these organizations
- All users have the password: `password123`

### 📊 Planners Management
- Create multiple planners for different income sources (salary, projects, etc.)
- Set frequency (weekly, monthly, quarterly, annually)
- Define start and end dates
- Support for initial amounts and descriptions

### 💸 Expense Tracking
- Add, edit, and delete expenses
- Custom categories with color coding
- Calendar integration for date selection
- Associate expenses with specific planners
- **🆕 CSV Import/Export functionality**
  - Export filtered expenses to CSV format
  - Import expenses from CSV files
  - Download sample CSV template
  - Automatic category creation during import
  - Support for multiple date formats
  - Comprehensive error handling and validation

### 📈 Interactive Dashboard
- Real-time financial overview
- Beautiful pie charts showing expense distribution
- Recent expenses list
- Income vs expense tracking
- Quick action buttons

### 💱 Multi-Currency Support
- Support for 7 major currencies:
  - USD (US Dollar) 💵
  - EUR (Euro) 💶
  - GBP (British Pound) 💷
  - CHF (Swiss Franc)
  - AED (UAE Dirham)
  - QAR (Qatari Riyal)
  - INR (Indian Rupee) 💴

### 🔔 Smart Reminders
- Salary credit reminders
- Bill due date alerts
- Over-budget warnings
- Custom recurring reminders

### 📱 Responsive Design
- Modern, clean UI with Tailwind CSS
- Mobile-first responsive design
- Intuitive navigation with sidebar
- Beautiful charts and visualizations

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn package manager

### Installation

1. Clone the repository:
```bash
git clone https://github.com/your-username/pocket-planner.git
cd pocket-planner
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:3000`

5. Login with demo credentials:
   - Username: `demo` | Password: `demo123`
   - Username: `admin` | Password: `admin123`

## 📊 CSV Import/Export Guide

### 📥 **Importing Expenses**

1. **Download Sample Template**
   - Click "Sample CSV" button in the Expenses section
   - Use this as a template for your own data

2. **CSV Format Requirements**
   - **Required columns:** Date, Description, Amount, Category
   - **Optional columns:** Currency, Planner, Tags, Notes
   - **Date format:** YYYY-MM-DD (e.g., 2024-01-15)
   - Alternative date formats supported: MM/DD/YYYY, DD/MM/YYYY

3. **Sample CSV Structure:**
```csv
Date,Description,Amount,Currency,Category,Planner,Tags,Notes
2024-01-15,"Coffee at Starbucks",4.50,USD,Food & Dining,"Salary","coffee;morning",""
2024-01-16,"Grocery shopping",85.30,USD,Groceries,"Salary","weekly;essentials",""
```

4. **Import Process**
   - Click "Import CSV" button
   - Select your CSV file
   - Review any import warnings
   - New categories are created automatically
   - Expenses are added to your account

### 📤 **Exporting Expenses**

1. **Filter Data (Optional)**
   - Use search, category, planner, or date filters
   - Only filtered data will be exported

2. **Export Process**
   - Click "Export CSV" button
   - File downloads automatically
   - Filename includes current date

3. **Use Cases**
   - **Backup:** Regular data backups
   - **Analysis:** Import into Excel/Google Sheets
   - **Migration:** Move data between accounts
   - **Reporting:** Generate expense reports

### 🔧 **CSV Features**

- **Smart Parsing:** Handles quoted fields and special characters
- **Error Handling:** Detailed error messages for invalid data
- **Category Creation:** Automatically creates missing categories
- **Multi-Currency:** Supports all available currencies
- **Tag Support:** Import/export expense tags
- **Date Flexibility:** Multiple date format support

## 🛠️ Tech Stack

- **Frontend Framework:** React 18 with TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **Charts:** Chart.js with react-chartjs-2
- **Icons:** Lucide React
- **Date Handling:** date-fns
- **Routing:** React Router DOM
- **State Management:** React Context API with useReducer

## 📁 Project Structure

```
src/
├── components/
│   ├── auth/
│   │   └── Login.tsx
│   ├── dashboard/
│   │   └── Dashboard.tsx
│   ├── expenses/
│   │   └── Expenses.tsx
│   ├── layout/
│   │   └── Layout.tsx
│   ├── pages/
│   │   ├── About.tsx
│   │   └── Contact.tsx
│   ├── planners/
│   │   └── Planners.tsx
│   ├── reminders/
│   │   └── Reminders.tsx
│   └── settings/
│       └── Settings.tsx
├── context/
│   └── AppContext.tsx
├── types/
│   └── index.ts
├── App.tsx
├── main.tsx
└── index.css
```

## 🎯 Key Features Implementation

### 1. Planner Management
- Create planners with initial amounts and frequencies
- Support for different income sources
- Date range selection
- Currency selection

### 2. Expense Tracking
- CRUD operations for expenses
- Category-based organization
- Calendar widget integration
- Real-time updates

### 3. Data Visualization
- Interactive pie charts for expense categories
- Heat maps for expense trends
- Dashboard with key financial metrics
- Chart.js integration

### 4. Multi-Currency System
- Real-time currency conversion
- Support for major global currencies
- User preference settings
- Automatic rate calculations

### 5. Reminder System
- Flexible reminder types
- Recurring reminder support
- Due date tracking
- Budget alert system

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🎨 UI/UX Features

- **Modern Design:** Clean, professional interface
- **Responsive Layout:** Works on desktop, tablet, and mobile
- **Interactive Elements:** Hover effects, animations, and transitions
- **Accessibility:** Keyboard navigation and screen reader support
- **Color Coding:** Visual categorization for better UX

## 🚧 Future Enhancements

- [ ] Real backend integration
- [ ] Export data functionality
- [ ] Advanced reporting
- [ ] Mobile app version
- [ ] Bank account integration
- [ ] AI-powered insights
- [ ] Social sharing features
- [ ] Advanced budget planning

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Team

- **Developer:** Ankit Mishra
- **Email:** contact@pocketplanner.com
- **GitHub:** [@ankitmishra-edu](https://github.com/ankitmishra-edu)

## 🙏 Acknowledgments

- Chart.js for beautiful charts
- Tailwind CSS for styling
- Lucide React for icons
- React team for the amazing framework
- The open-source community

---

**Built with ❤️ for smart financial management**