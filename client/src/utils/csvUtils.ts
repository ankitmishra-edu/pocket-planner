import { format, parse } from 'date-fns';
import { Expense, Currency } from '../types';

// Define ExpenseInput type for CSV imports
type ExpenseInput = {
  amount: number;
  description: string;
  category: string;
  date: Date;
  currency: Currency;
  tags?: string[];
};

// CSV headers for expense export
export const EXPENSE_CSV_HEADERS = [
  'Date',
  'Description', 
  'Amount',
  'Currency',
  'Category',
  'Planner',
  'Tags',
  'Notes'
];

/**
 * Convert expenses array to CSV string
 */
export function expensesToCSV(
  expenses: Expense[], 
  getPlannerName: (id: string) => string
): string {
  const headers = EXPENSE_CSV_HEADERS.join(',');
  
  const rows = expenses.map(expense => {
    const row = [
      format(expense.date, 'yyyy-MM-dd'),
      `"${expense.description.replace(/"/g, '""')}"`, // Escape quotes
      expense.amount.toString(),
      expense.currency.code,
      `"${expense.category.replace(/"/g, '""')}"`,
      `"${getPlannerName(expense.plannerId).replace(/"/g, '""')}"`,
      expense.tags ? `"${expense.tags.join(';').replace(/"/g, '""')}"` : '""',
      '""' // Notes field for future use
    ];
    return row.join(',');
  });

  return [headers, ...rows].join('\n');
}

/**
 * Parse CSV string to expenses array
 */
export function csvToExpenses(
  csvContent: string,
  currencies: Currency[],
  defaultCurrency: Currency,
  getPlannerByName: (name: string) => string | null,
  getOrCreateCategory: (name: string) => string
): { expenses: Omit<ExpenseInput, 'plannerId'>[], errors: string[] } {
  const lines = csvContent.trim().split('\n');
  const errors: string[] = [];
  const expenses: Omit<ExpenseInput, 'plannerId'>[] = [];

  if (lines.length < 2) {
    errors.push('CSV file must contain at least a header row and one data row');
    return { expenses: [], errors };
  }

  // Parse header to determine column positions
  const headers = parseCSVRow(lines[0]);
  const columnMap = createColumnMap(headers);

  // Validate required columns
  const requiredColumns = ['date', 'description', 'amount', 'category'];
  const missingColumns = requiredColumns.filter(col => columnMap[col] === -1);
  
  if (missingColumns.length > 0) {
    errors.push(`Missing required columns: ${missingColumns.join(', ')}`);
    return { expenses: [], errors };
  }

  // Process data rows
  for (let i = 1; i < lines.length; i++) {
    try {
      const row = parseCSVRow(lines[i]);
      
      if (row.length === 0 || (row.length === 1 && row[0].trim() === '')) {
        continue; // Skip empty rows
      }

      const expense = parseExpenseRow(
        row,
        columnMap,
        currencies,
        defaultCurrency,
        getPlannerByName,
        getOrCreateCategory,
        i + 1
      );

      if (expense.error) {
        errors.push(`Row ${i + 1}: ${expense.error}`);
      } else if (expense.data) {
        expenses.push(expense.data);
      }
    } catch (error) {
      errors.push(`Row ${i + 1}: Failed to parse row - ${error}`);
    }
  }

  return { expenses, errors };
}

/**
 * Parse a single CSV row handling quoted fields
 */
function parseCSVRow(row: string): string[] {
  const result: string[] = [];
  let currentField = '';
  let inQuotes = false;
  let i = 0;

  while (i < row.length) {
    const char = row[i];
    const nextChar = row[i + 1];

    if (char === '"' && !inQuotes) {
      inQuotes = true;
    } else if (char === '"' && inQuotes) {
      if (nextChar === '"') {
        // Escaped quote
        currentField += '"';
        i++; // Skip next quote
      } else {
        inQuotes = false;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(currentField);
      currentField = '';
    } else {
      currentField += char;
    }
    i++;
  }

  result.push(currentField); // Add last field
  return result;
}

/**
 * Create column mapping from headers
 */
function createColumnMap(headers: string[]): Record<string, number> {
  const map: Record<string, number> = {
    date: -1,
    description: -1,
    amount: -1,
    currency: -1,
    category: -1,
    planner: -1,
    tags: -1,
    notes: -1
  };

  headers.forEach((header, index) => {
    const cleanHeader = header.toLowerCase().trim();
    if (cleanHeader.includes('date')) map.date = index;
    else if (cleanHeader.includes('description')) map.description = index;
    else if (cleanHeader.includes('amount')) map.amount = index;
    else if (cleanHeader.includes('currency')) map.currency = index;
    else if (cleanHeader.includes('category')) map.category = index;
    else if (cleanHeader.includes('planner')) map.planner = index;
    else if (cleanHeader.includes('tag')) map.tags = index;
    else if (cleanHeader.includes('note')) map.notes = index;
  });

  return map;
}

/**
 * Parse a single expense row
 */
function parseExpenseRow(
  row: string[],
  columnMap: Record<string, number>,
  currencies: Currency[],
  defaultCurrency: Currency,
  _getPlannerByName: (name: string) => string | null,
  getOrCreateCategory: (name: string) => string,
  _rowNumber: number
): { data?: Omit<ExpenseInput, 'plannerId'>; error?: string } {
  try {
    // Extract and validate required fields
    const dateStr = row[columnMap.date]?.trim();
    const description = row[columnMap.description]?.trim();
    const amountStr = row[columnMap.amount]?.trim();
    const categoryStr = row[columnMap.category]?.trim();

    if (!dateStr || !description || !amountStr || !categoryStr) {
      return { error: 'Missing required fields (Date, Description, Amount, Category)' };
    }

    // Parse date
    let date: Date;
    try {
      date = parse(dateStr, 'yyyy-MM-dd', new Date());
      if (isNaN(date.getTime())) {
        // Try alternative date formats
        date = parse(dateStr, 'MM/dd/yyyy', new Date());
        if (isNaN(date.getTime())) {
          date = parse(dateStr, 'dd/MM/yyyy', new Date());
          if (isNaN(date.getTime())) {
            return { error: `Invalid date format: ${dateStr}. Expected: YYYY-MM-DD, MM/DD/YYYY, or DD/MM/YYYY` };
          }
        }
      }
    } catch {
      return { error: `Invalid date: ${dateStr}` };
    }

    // Parse amount
    const amount = parseFloat(amountStr);
    if (isNaN(amount) || amount < 0) {
      return { error: `Invalid amount: ${amountStr}` };
    }

    // Parse currency
    let currency = defaultCurrency;
    const currencyStr = row[columnMap.currency]?.trim();
    if (currencyStr) {
      const foundCurrency = currencies.find(c => 
        c.code.toLowerCase() === currencyStr.toLowerCase() ||
        c.name.toLowerCase() === currencyStr.toLowerCase()
      );
      if (foundCurrency) {
        currency = foundCurrency;
      }
    }

    // Parse tags
    let tags: string[] = [];
    const tagsStr = row[columnMap.tags]?.trim();
    if (tagsStr && tagsStr !== '""') {
      tags = tagsStr.split(/[;,]/).map(tag => tag.trim()).filter(tag => tag.length > 0);
    }

    // Create category (this will be handled by the component)
    const category = getOrCreateCategory(categoryStr);

    return {
      data: {
        amount,
        description,
        category,
        date,
        currency,
        tags
      }
    };
  } catch (error) {
    return { error: `Parsing error: ${error}` };
  }
}

/**
 * Download a CSV file
 */
export function downloadCSV(csvContent: string, filename: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}

/**
 * Generate sample CSV data for demonstration
 */
export function generateSampleCSV(): string {
  const sampleData = [
    EXPENSE_CSV_HEADERS.join(','),
    '2024-01-15,"Coffee at Starbucks",4.50,USD,Food & Dining,"Salary","coffee;morning",""',
    '2024-01-16,"Grocery shopping",85.30,USD,Groceries,"Salary","weekly;essentials",""',
    '2024-01-17,"Gas station",45.00,USD,Transportation,"Salary","fuel;car",""',
    '2024-01-18,"Netflix subscription",15.99,USD,Entertainment,"Salary","streaming;monthly",""',
    '2024-01-19,"Lunch with friends",32.50,USD,Food & Dining,"Salary","restaurant;social",""',
    '2024-01-20,"Utility bill",120.00,USD,Bills,"Salary","electricity;monthly",""',
    '2024-01-21,"Book purchase",25.99,USD,Education,"Project Income","book;learning",""',
    '2024-01-22,"Movie tickets",24.00,USD,Entertainment,"Salary","cinema;weekend",""',
    '2024-01-23,"Pharmacy",18.75,USD,Healthcare,"Salary","medicine;health",""',
    '2024-01-24,"Online shopping",67.99,EUR,Shopping,"Freelance","clothes;online",""'
  ];
  
  return sampleData.join('\n');
}
