
import React from 'react';
import { Upload, FileText, X, Plus } from 'lucide-react';

interface FileUploadProps {
  onFilesAdded: (files: File[]) => void;
  currentFiles: File[];
  onRemoveFile: (index: number) => void;
  disabled?: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ 
  onFilesAdded, 
  currentFiles, 
  onRemoveFile, 
  disabled = false 
}) => {
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      onFilesAdded(filesArray);
      e.target.value = '';
    }
  };

  return (
    <div className={`space-y-4 ${disabled ? 'opacity-60 pointer-events-none' : ''}`}>
      <div className="relative group">
        <label className="flex flex-col items-center justify-center w-full min-h-[120px] border-2 border-dashed border-slate-200 rounded-2xl cursor-pointer bg-slate-50/50 group-hover:bg-indigo-50/30 group-hover:border-indigo-300 transition-all duration-300">
          <div className="flex flex-col items-center justify-center py-6 px-4">
            <div className="w-10 h-10 bg-white rounded-full shadow-sm flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Plus className="w-5 h-5 text-indigo-500" />
            </div>
            <p className="text-xs font-bold text-slate-700 group-hover:text-indigo-600 transition-colors">
              Add Statement Files
            </p>
            <p className="text-[10px] text-slate-400 mt-1 font-medium">Multiple selection supported</p>
          </div>
          <input 
            type="file" 
            className="hidden" 
            multiple 
            accept=".pdf,image/*" 
            onChange={handleInputChange}
            disabled={disabled}
          />
        </label>
      </div>

      {currentFiles.length > 0 && (
        <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
          {currentFiles.map((file, idx) => (
            <div key={`${file.name}-${idx}`} className="group flex items-center justify-between p-2.5 bg-white border border-slate-100 rounded-xl text-[11px] shadow-sm animate-in fade-in slide-in-from-left-2 duration-200">
              <div className="flex items-center space-x-3 truncate">
                <div className="p-1.5 bg-indigo-50 rounded-lg">
                  <FileText className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
                </div>
                <div className="flex flex-col truncate">
                  <span className="text-slate-700 font-bold truncate">{file.name}</span>
                  <span className="text-[9px] text-slate-400">{(file.size / 1024).toFixed(0)} KB</span>
                </div>
              </div>
              {!disabled && (
                <button 
                  onClick={() => onRemoveFile(idx)}
                  className="p-1.5 hover:bg-red-50 hover:text-red-500 text-slate-300 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                  title="Remove file"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
