
export interface Transaction {
  date: string;
  description: string;
  amount: number;
  category: string;
  notes: string;
}

export type Category = 
  | 'Groceries' 
  | 'Dining' 
  | 'Transport' 
  | 'Salary' 
  | 'Bills' 
  | 'Rent' 
  | 'Entertainment' 
  | 'Shopping' 
  | 'Health' 
  | 'Insurance'
  | 'Subscription'
  | 'Transfer'
  | 'Others';

export interface ExtractionResponse {
  transactions: Transaction[];
}
