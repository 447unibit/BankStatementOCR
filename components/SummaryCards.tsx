
import React from 'react';
import { Transaction } from '../types';
import { CreditCard, TrendingDown, TrendingUp, BarChart3 } from 'lucide-react';

interface SummaryCardsProps {
  transactions: Transaction[];
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({ transactions }) => {
  const totalIncome = transactions
    .filter((t) => t.amount > 0)
    .reduce((acc, t) => acc + t.amount, 0);
  
  const totalSpending = transactions
    .filter((t) => t.amount < 0)
    .reduce((acc, t) => acc + t.amount, 0);

  const formatCurrency = (amount: number) => {
    return Math.abs(amount).toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      {/* Total Transactions */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center space-x-4">
        <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
          <BarChart3 className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">Total Transactions</p>
          <p className="text-2xl font-bold text-slate-900">{transactions.length}</p>
        </div>
      </div>

      {/* Total Spending */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center space-x-4">
        <div className="p-3 bg-red-50 rounded-lg text-red-600">
          <TrendingDown className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">Total Spending</p>
          <p className="text-2xl font-bold text-red-600">{formatCurrency(totalSpending)}</p>
        </div>
      </div>

      {/* Total Income */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center space-x-4">
        <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
          <TrendingUp className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">Total Income</p>
          <p className="text-2xl font-bold text-emerald-600">{formatCurrency(totalIncome)}</p>
        </div>
      </div>
    </div>
  );
};
