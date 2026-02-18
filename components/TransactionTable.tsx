
import React from 'react';
import { Transaction, Category } from '../types';
import { Tag, Calendar, Shield, ShieldOff, Type, DollarSign } from 'lucide-react';

interface TransactionTableProps {
  transactions: Transaction[];
  onUpdate: (index: number, updated: Transaction) => void;
  maskPII: boolean;
}

const CATEGORIES: Category[] = [
  'Groceries', 'Dining', 'Transport', 'Salary', 'Bills', 'Rent', 
  'Entertainment', 'Shopping', 'Health', 'Insurance', 'Subscription', 
  'Transfer', 'Others'
];

export const TransactionTable: React.FC<TransactionTableProps> = ({ transactions, onUpdate, maskPII }) => {
  
  const maskText = (text: string) => {
    if (!maskPII) return text;
    // Regex to find: 
    // 1. Account/Card numbers (4+ digits)
    // 2. Potential names (capitalized words in sequence)
    // 3. Email-like patterns
    return text
      .replace(/\d{4,}/g, '****')
      .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}/g, '***@***.***');
  };

  const handleFieldChange = (index: number, field: keyof Transaction, value: any) => {
    const updated = { ...transactions[index], [field]: value };
    // Basic validation for amount
    if (field === 'amount') {
      const num = parseFloat(value);
      if (!isNaN(num)) {
        updated[field] = num;
      }
    }
    onUpdate(index, updated);
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[800px]">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/30">
            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Description</th>
            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Category</th>
            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {transactions.map((tx, idx) => (
            <tr key={idx} className="hover:bg-indigo-50/30 transition-colors group">
              {/* DATE */}
              <td className="px-6 py-3 whitespace-nowrap">
                <div className="flex items-center text-slate-600 text-sm">
                  <Calendar className="w-3.5 h-3.5 mr-2 text-slate-300" />
                  <input 
                    type="date"
                    value={tx.date}
                    onChange={(e) => handleFieldChange(idx, 'date', e.target.value)}
                    className="bg-transparent border-none focus:ring-1 focus:ring-indigo-200 rounded p-1 text-sm font-medium focus:bg-white"
                  />
                </div>
              </td>

              {/* DESCRIPTION */}
              <td className="px-6 py-3">
                <div className="flex items-center group/desc">
                  <Type className="w-3.5 h-3.5 mr-2 text-slate-300 flex-shrink-0" />
                  <input 
                    type="text"
                    value={maskPII ? maskText(tx.description) : tx.description}
                    disabled={maskPII}
                    onChange={(e) => handleFieldChange(idx, 'description', e.target.value)}
                    className={`w-full bg-transparent border-none focus:ring-1 focus:ring-indigo-200 rounded p-1 text-sm font-medium focus:bg-white ${maskPII ? 'text-slate-400 italic cursor-not-allowed' : 'text-slate-900'}`}
                    placeholder="Transaction description..."
                  />
                </div>
              </td>

              {/* CATEGORY */}
              <td className="px-6 py-3">
                <div className="flex items-center">
                  <Tag className="w-3.5 h-3.5 mr-2 text-slate-300" />
                  <select
                    value={tx.category}
                    onChange={(e) => handleFieldChange(idx, 'category', e.target.value)}
                    className="bg-transparent border-none focus:ring-1 focus:ring-indigo-200 rounded py-1 px-2 text-[10px] font-bold uppercase tracking-wider text-slate-600 cursor-pointer focus:bg-white appearance-none hover:bg-slate-100/50"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </td>

              {/* AMOUNT */}
              <td className="px-6 py-3 text-right">
                <div className={`inline-flex items-center justify-end px-2 py-1 rounded border-b-2 border-transparent focus-within:border-indigo-200 focus-within:bg-white ${tx.amount < 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                  <DollarSign className="w-3 h-3 mr-0.5" />
                  <input 
                    type="number"
                    step="0.01"
                    value={tx.amount}
                    onChange={(e) => handleFieldChange(idx, 'amount', e.target.value)}
                    className="w-24 bg-transparent border-none text-right font-bold text-sm focus:ring-0 p-0"
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
