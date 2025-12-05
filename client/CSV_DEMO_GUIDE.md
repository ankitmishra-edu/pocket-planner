# 📊 CSV Import/Export Feature Demo

Welcome to the enhanced **Pocket Planner** with powerful CSV import/export capabilities! 🎉

## 🚀 What's New

### ✨ **CSV Import/Export Features**
- **📥 Import expenses** from CSV files
- **📤 Export filtered expenses** to CSV format
- **📋 Download sample CSV** template
- **🔧 Smart parsing** with error handling
- **🏷️ Automatic category creation** during import
- **💱 Multi-currency support** in CSV files
- **📅 Flexible date formats** (YYYY-MM-DD, MM/DD/YYYY, DD/MM/YYYY)

## 🎯 **How to Use**

### 1. **Access the Features**
- Navigate to the **Expenses** section
- Look for the new buttons in the header:
  - 📄 **"Sample CSV"** - Download template
  - 📤 **"Export CSV"** - Export current expenses
  - 📥 **"Import CSV"** - Upload your CSV file

### 2. **Download Sample CSV**
```bash
Click "Sample CSV" button → Downloads: sample_expenses.csv
```
This gives you a perfect template with:
- Proper column headers
- Example data entries
- Multiple categories and currencies
- Various expense types

### 3. **Export Your Data**
```bash
1. Apply filters (optional) → Only filtered data exports
2. Click "Export CSV" → Downloads: expenses_YYYY-MM-DD.csv
3. Open in Excel, Google Sheets, or any CSV editor
```

### 4. **Import New Data**
```bash
1. Prepare your CSV file (use sample as template)
2. Click "Import CSV" → Select your file
3. Review any warnings → Data imports automatically
4. New categories created automatically
```

## 📋 **CSV Format Guide**

### **Required Columns:**
- `Date` - YYYY-MM-DD format (e.g., 2024-01-15)
- `Description` - What the expense was for
- `Amount` - Numeric value (e.g., 25.99)
- `Category` - Expense category name

### **Optional Columns:**
- `Currency` - Currency code (USD, EUR, etc.)
- `Planner` - Planner name (will use first available if not found)
- `Tags` - Semicolon-separated (e.g., "food;restaurant;lunch")
- `Notes` - Additional notes (for future use)

### **Example CSV:**
```csv
Date,Description,Amount,Currency,Category,Planner,Tags,Notes
2024-01-15,"Coffee at Starbucks",4.50,USD,Food & Dining,"Salary","coffee;morning",""
2024-01-16,"Grocery shopping",85.30,USD,Groceries,"Salary","weekly;essentials",""
2024-01-17,"Dinner with friends",65.00,EUR,Food & Dining,"Freelance","restaurant;social",""
```

## 🔧 **Advanced Features**

### **Smart Parsing**
- ✅ Handles quoted fields with commas
- ✅ Escapes special characters
- ✅ Multiple date format support
- ✅ Currency auto-detection
- ✅ Tag parsing (semicolon or comma separated)

### **Error Handling**
- ⚠️ Detailed error messages for invalid data
- 🔍 Row-by-row validation
- 📝 Import warnings dialog
- 🛡️ Safe import with rollback capability

### **Category Management**
- 🆕 Auto-creates missing categories
- 🎨 Default color assignment for new categories
- 🔄 Case-insensitive category matching
- 📊 Maintains category consistency

## 🎁 **Use Cases**

### **📊 Data Migration**
- Moving from other expense apps
- Bulk data entry
- Historical data import
- Multi-source data consolidation

### **📈 Analysis & Reporting**
- Export for Excel analysis
- Create custom reports
- Generate expense summaries
- Share data with accountants

### **💾 Backup & Archive**
- Regular data backups
- Year-end archiving
- Data portability
- Cross-platform compatibility

## 🔗 **Integration Examples**

### **From Bank Statements**
1. Download bank CSV
2. Format columns to match our template
3. Add categories and planners
4. Import into Pocket Planner

### **From Other Apps**
1. Export from current expense app
2. Convert to our CSV format
3. Map categories and currencies
4. Import with full data integrity

### **To Excel/Google Sheets**
1. Export filtered data from Pocket Planner
2. Open in your preferred spreadsheet app
3. Create pivot tables and charts
4. Generate custom reports

## 📱 **Try It Now!**

1. **Login** to Pocket Planner at `http://localhost:3000`
2. **Navigate** to Expenses section
3. **Click "Sample CSV"** to download template
4. **Edit** the sample with your own data
5. **Import** your customized CSV file
6. **Export** your data anytime for analysis

## 🎉 **What's Included**

✅ Complete CSV import/export functionality
✅ Sample CSV template with realistic data
✅ Comprehensive error handling
✅ Multi-currency support
✅ Automatic category creation
✅ Tag support for better organization
✅ Date format flexibility
✅ Professional UI integration
✅ Full TypeScript type safety
✅ Production-ready build

---

**Experience the power of seamless data management with Pocket Planner!** 💰✨

*Your financial data, your way - import, export, and analyze with ease.*
