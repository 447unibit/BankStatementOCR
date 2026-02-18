
import React, { useState } from 'react';
import { Transaction } from './types';
import { extractTransactions } from './services/geminiService';
import { TransactionTable } from './components/TransactionTable';
import { SummaryCards } from './components/SummaryCards';
import { CategoryVisualizer } from './components/CategoryVisualizer';
import { FileUpload } from './components/FileUpload';
import { Download, CreditCard, Loader2, AlertCircle, Trash2, Layers, CheckCircle2, Clock, FileCheck, Shield, ShieldOff, FileSpreadsheet, FileText } from 'lucide-react';
import * as XLSX from 'xlsx';

type FileStatus = 'pending' | 'processing' | 'completed' | 'error';

const App: React.FC = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [maskPII, setMaskPII] = useState(false);
  
  // Progress tracking states
  const [processedCount, setProcessedCount] = useState(0);
  const [fileStatuses, setFileStatuses] = useState<Record<string, FileStatus>>({});

  const handleFilesAdded = (newFiles: File[]) => {
    setFiles(prev => {
      const existingNames = new Set(prev.map(f => `${f.name}-${f.size}`));
      const uniqueNewFiles = newFiles.filter(f => !existingNames.has(`${f.name}-${f.size}`));
      return [...prev, ...uniqueNewFiles];
    });
    setError(null);
  };

  const handleRemoveFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const clearAll = () => {
    setFiles([]);
    setTransactions([]);
    setError(null);
    setProcessedCount(0);
    setFileStatuses({});
  };

  const updateTransaction = (index: number, updatedTx: Transaction) => {
    setTransactions(prev => {
      const next = [...prev];
      next[index] = updatedTx;
      return next;
    });
  };

  const processFiles = async () => {
    if (files.length === 0) return;

    setIsProcessing(true);
    setError(null);
    setProcessedCount(0);
    setTransactions([]);
    
    const initialStatuses: Record<string, FileStatus> = {};
    files.forEach(f => { initialStatuses[`${f.name}-${f.size}`] = 'pending'; });
    setFileStatuses(initialStatuses);

    let allExtracted: Transaction[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const fileKey = `${file.name}-${file.size}`;
        setFileStatuses(prev => ({ ...prev, [fileKey]: 'processing' }));
        const results = await extractTransactions([file]);
        allExtracted = [...allExtracted, ...results];
        setFileStatuses(prev => ({ ...prev, [fileKey]: 'completed' }));
        setProcessedCount(i + 1);
      }
      setTransactions(allExtracted.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    } catch (err: any) {
      setError(err.message || 'An error occurred during extraction.');
    } finally {
      setIsProcessing(false);
    }
  };

  const calculateSummary = () => {
    const income = transactions.filter(t => t.amount > 0).reduce((a, b) => a + b.amount, 0);
    const spending = transactions.filter(t => t.amount < 0).reduce((a, b) => a + b.amount, 0);
    return { income, spending, count: transactions.length };
  };

  const downloadCSV = () => {
    if (transactions.length === 0) return;
    const summary = calculateSummary();
    
    // Add summary to top of CSV
    const csvRows = [
      ['SUMMARY DATA'],
      ['Total Records', summary.count],
      ['Total Income', summary.income.toFixed(2)],
      ['Total Spending', summary.spending.toFixed(2)],
      [],
      ['Date', 'Description', 'Amount', 'Category', 'Notes']
    ];

    transactions.forEach(t => {
      csvRows.push([
        t.date,
        t.description.replace(/"/g, '""'),
        t.amount.toString(),
        t.category,
        (t.notes || '').replace(/"/g, '""')
      ]);
    });

    const csvContent = csvRows.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `reviewed_statement_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const downloadExcel = () => {
    if (transactions.length === 0) return;
    const summary = calculateSummary();
    
    // Create Summary Data
    const summaryData = [
      { Metric: 'Total Records', Value: summary.count },
      { Metric: 'Total Income', Value: summary.income.toFixed(2) },
      { Metric: 'Total Spending', Value: summary.spending.toFixed(2) }
    ];

    // Create Worksheets
    const wb = XLSX.utils.book_new();
    const wsTransactions = XLSX.utils.json_to_sheet(transactions);
    const wsSummary = XLSX.utils.json_to_sheet(summaryData);

    XLSX.utils.book_append_sheet(wb, wsTransactions, "Transactions");
    XLSX.utils.book_append_sheet(wb, wsSummary, "Summary");

    XLSX.writeFile(wb, `statement_review_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const progressPercentage = files.length > 0 ? (processedCount / files.length) * 100 : 0;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-100">
              <CreditCard className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight leading-none">Statement<span className="text-indigo-600">OCR</span></h1>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Review & Privacy Ready</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {transactions.length > 0 && !isProcessing && (
              <>
                <button
                  onClick={downloadExcel}
                  className="inline-flex items-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-all shadow-md active:scale-95"
                >
                  <FileSpreadsheet className="w-4 h-4 mr-2" />
                  Excel (.xlsx)
                </button>
                <button
                  onClick={downloadCSV}
                  className="inline-flex items-center px-4 py-2 border-2 border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold rounded-lg transition-all active:scale-95"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  CSV
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Batch Upload</h2>
              <FileUpload 
                onFilesAdded={handleFilesAdded} 
                currentFiles={files} 
                onRemoveFile={handleRemoveFile} 
                disabled={isProcessing}
              />
              <div className="mt-6 space-y-3">
                <button
                  onClick={processFiles}
                  disabled={files.length === 0 || isProcessing}
                  className={`w-full flex items-center justify-center px-4 py-3 rounded-xl font-bold transition-all shadow-sm ${
                    files.length === 0 || isProcessing
                      ? 'bg-slate-100 text-slate-400'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-100'
                  }`}
                >
                  {isProcessing ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Layers className="w-5 h-5 mr-2" />}
                  {isProcessing ? 'Analyzing...' : 'Run Extraction'}
                </button>
                <button onClick={clearAll} className="w-full flex items-center justify-center py-2 text-slate-400 hover:text-red-500 text-xs font-bold transition-colors">
                  <Trash2 className="w-3.5 h-3.5 mr-2" /> Reset Session
                </button>
              </div>
            </div>

            {/* Privacy Controls */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center">
                <Shield className="w-4 h-4 mr-2 text-indigo-600" /> Privacy Layer
              </h3>
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-slate-700">Mask PII</span>
                  <span className="text-[10px] text-slate-400">Redacts IDs/Names</span>
                </div>
                <button 
                  onClick={() => setMaskPII(!maskPII)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${maskPII ? 'bg-indigo-600' : 'bg-slate-300'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${maskPII ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
              <p className="mt-3 text-[10px] text-slate-400 leading-relaxed italic">
                * Masking is visual-only for review. Data remains editable in raw format when masking is disabled.
              </p>
            </div>
          </div>

          <div className="lg:col-span-3">
            {isProcessing ? (
              <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-12 text-center">
                <div className="mb-8">
                  <div className="flex justify-between text-sm font-bold text-slate-600 mb-2">
                    <span>Extracting Data...</span>
                    <span>{Math.round(progressPercentage)}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                    <div className="bg-indigo-600 h-full transition-all duration-500" style={{ width: `${progressPercentage}%` }} />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-slate-50 p-4 rounded-xl">
                    <p className="text-[10px] uppercase font-bold text-slate-400">Total</p>
                    <p className="text-2xl font-black text-slate-700">{files.length}</p>
                  </div>
                  <div className="bg-emerald-50 p-4 rounded-xl">
                    <p className="text-[10px] uppercase font-bold text-emerald-600">Done</p>
                    <p className="text-2xl font-black text-emerald-700">{processedCount}</p>
                  </div>
                  <div className="bg-amber-50 p-4 rounded-xl">
                    <p className="text-[10px] uppercase font-bold text-amber-600">Pending</p>
                    <p className="text-2xl font-black text-amber-700">{files.length - processedCount}</p>
                  </div>
                </div>
              </div>
            ) : transactions.length > 0 ? (
              <div className="space-y-6 animate-in fade-in duration-500">
                <SummaryCards transactions={transactions} />
                <CategoryVisualizer transactions={transactions} />

                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
                    <div className="flex items-center space-x-2">
                      <FileCheck className="w-5 h-5 text-indigo-600" />
                      <h3 className="font-bold text-slate-800">Review & Edit Data</h3>
                      {maskPII && <span className="flex items-center text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded font-bold uppercase tracking-tighter ml-2"><Shield className="w-3 h-3 mr-1" /> Masking Active</span>}
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 italic">Click any cell to edit</span>
                  </div>
                  <TransactionTable 
                    transactions={transactions} 
                    onUpdate={updateTransaction} 
                    maskPII={maskPII}
                  />
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-20 text-center flex flex-col items-center">
                <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mb-6">
                  <Layers className="w-10 h-10 text-slate-200" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Start OCR Processing</h3>
                <p className="text-slate-500 max-w-sm mt-3 text-sm">
                  Upload multiple statements. We'll extract the data into an editable grid for your final review and export.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">
            Data Review & Privacy Mode Active &bull; No data stored on server
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
