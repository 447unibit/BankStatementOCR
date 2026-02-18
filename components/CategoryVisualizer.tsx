
import React, { useMemo } from 'react';
import { Transaction } from '../types';
import { PieChart, ListFilter } from 'lucide-react';

interface CategoryVisualizerProps {
  transactions: Transaction[];
}

const CATEGORY_COLORS: Record<string, string> = {
  'Groceries': '#f59e0b', // Amber
  'Dining': '#ef4444',    // Red
  'Transport': '#3b82f6', // Blue
  'Salary': '#10b981',    // Emerald
  'Bills': '#8b5cf6',      // Violet
  'Rent': '#6366f1',       // Indigo
  'Entertainment': '#ec4899', // Pink
  'Shopping': '#f97316',   // Orange
  'Health': '#06b6d4',     // Cyan
  'Insurance': '#14b8a6',  // Teal
  'Subscription': '#a855f7', // Purple
  'Transfer': '#64748b',   // Slate
  'Others': '#94a3b8',     // Slate-Light
};

export const CategoryVisualizer: React.FC<CategoryVisualizerProps> = ({ transactions }) => {
  const data = useMemo(() => {
    const spendingOnly = transactions.filter((t) => t.amount < 0);
    
    // Fix: Explicitly treat acc and t.amount as numbers to resolve arithmetic operation type errors
    const totalSpending = Math.abs(
      spendingOnly.reduce((acc: number, t: Transaction): number => {
        const amt = typeof t.amount === 'number' ? t.amount : Number(t.amount);
        return acc + amt;
      }, 0)
    );

    if (totalSpending === 0) return [];

    // Fix: Ensure category map values are treated as numbers during accumulation
    const categoriesMap = spendingOnly.reduce((acc: Record<string, number>, t: Transaction) => {
      const amt = typeof t.amount === 'number' ? t.amount : Number(t.amount);
      const absAmount = Math.abs(amt);
      const category = t.category || 'Others';
      const currentAmount = Number(acc[category] || 0);
      acc[category] = currentAmount + absAmount;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(categoriesMap)
      .map(([name, value]) => ({
        name,
        value,
        percentage: (value / totalSpending) * 100,
        color: CATEGORY_COLORS[name] || CATEGORY_COLORS['Others'],
      }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  // SVG Pie Chart logic
  let cumulativePercent = 0;
  const getCoordinatesForPercent = (percent: number) => {
    const x = Math.cos(2 * Math.PI * percent);
    const y = Math.sin(2 * Math.PI * percent);
    return [x, y];
  };

  if (data.length === 0) return null;

  // Fix: Ensure result of reduce is explicitly handled as a number for total spent display
  const totalSpentVal = Math.abs(
    transactions
      .filter(t => t.amount < 0)
      .reduce((acc: number, t: Transaction): number => {
        const amt = typeof t.amount === 'number' ? t.amount : Number(t.amount);
        return acc + amt;
      }, 0)
  );

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 bg-indigo-50 rounded-lg">
            <PieChart className="w-4 h-4 text-indigo-600" />
          </div>
          <h3 className="font-bold text-slate-800">Spending Breakdown</h3>
        </div>
        <div className="flex items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          <ListFilter className="w-3 h-3 mr-1" />
          By Category
        </div>
      </div>

      <div className="flex flex-col md:flex-row items-center gap-8">
        {/* Simple SVG Pie Chart */}
        <div className="relative w-48 h-48 flex-shrink-0">
          <svg viewBox="-1 -1 2 2" className="transform -rotate-90 w-full h-full">
            {data.map((slice, index) => {
              const [startX, startY] = getCoordinatesForPercent(cumulativePercent);
              cumulativePercent += slice.percentage / 100;
              const [endX, endY] = getCoordinatesForPercent(cumulativePercent);
              const largeArcFlag = slice.percentage / 100 > 0.5 ? 1 : 0;
              const pathData = [
                `M ${startX} ${startY}`,
                `A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY}`,
                `L 0 0`,
              ].join(' ');

              return (
                <path
                  key={index}
                  d={pathData}
                  fill={slice.color}
                  className="transition-all duration-300 hover:opacity-80 cursor-default"
                >
                  <title>{`${slice.name}: ${slice.percentage.toFixed(1)}%`}</title>
                </path>
              );
            })}
            {/* Center hole for donut look */}
            <circle cx="0" cy="0" r="0.6" fill="white" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Total Spent</span>
            <span className="text-sm font-black text-slate-700">
              ${totalSpentVal.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </span>
          </div>
        </div>

        {/* Legend / List */}
        <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
          {data.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between group">
              <div className="flex items-center space-x-3">
                <div 
                  className="w-2.5 h-2.5 rounded-full" 
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-xs font-semibold text-slate-600 group-hover:text-slate-900 transition-colors">
                  {item.name}
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-[10px] font-bold text-slate-400">
                  {item.percentage.toFixed(1)}%
                </span>
                <span className="text-xs font-bold text-slate-700 w-20 text-right">
                  ${item.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
