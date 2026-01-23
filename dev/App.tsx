
import React, { useState, useCallback, useRef } from 'react';
import { TranscriptionStatus, FileInfo } from './types';
import { transcribeAudio } from './transcriptionService';

const App: React.FC = () => {
  const [status, setStatus] = useState<TranscriptionStatus>(TranscriptionStatus.IDLE);
  const [fileInfo, setFileInfo] = useState<FileInfo | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [resultText, setResultText] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve(base64);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileUpload = async (file: File) => {
    if (!file.type.includes('audio') && !file.name.endsWith('.mp3')) {
      alert('请上传有效的音频文件 (MP3)');
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      alert('文件大小不能超过 100MB');
      return;
    }

    setFileInfo({ name: file.name, size: file.size });
    setStatus(TranscriptionStatus.UPLOADING);
    
    // Simulate upload progress
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 30;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        startTranscription(file);
      }
      setUploadProgress(Math.floor(progress));
    }, 400);
  };

  const startTranscription = async (file: File) => {
    setStatus(TranscriptionStatus.PARSING);
    try {
      const base64 = await fileToBase64(file);
      setStatus(TranscriptionStatus.TRANSCRIBING);
      
      const text = await transcribeAudio(base64, file.type || 'audio/mp3');
      setResultText(text);
      setStatus(TranscriptionStatus.COMPLETED);
    } catch (err: any) {
      setErrorMessage(err.message || '转写失败');
      setStatus(TranscriptionStatus.ERROR);
    }
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  }, []);

  const reset = () => {
    setStatus(TranscriptionStatus.IDLE);
    setFileInfo(null);
    setUploadProgress(0);
    setResultText('');
    setErrorMessage('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(resultText).then(() => {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    });
  };

  return (
    <div className="min-h-screen flex flex-col items-center px-6 py-12 md:px-12 md:py-16">
      {/* Header */}
      <header className="text-center mb-10">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800 mb-2">语音转文字工具</h1>
        <p className="text-sm text-slate-500">高效、精准的 MP3 音频转写神器</p>
      </header>

      <main className="w-full max-w-2xl">
        {status === TranscriptionStatus.IDLE && (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            onClick={() => fileInputRef.current?.click()}
            className="custom-dashed h-64 flex flex-col items-center justify-center cursor-pointer transition-all bg-[#F0F7FF] hover:bg-[#E0EEFF] group"
          >
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept=".mp3,audio/*"
              onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
            />
            <div className="bg-white p-4 rounded-full shadow-sm mb-4 group-hover:scale-110 transition-transform">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-[#4A90E2]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <p className="text-[#4A90E2] font-medium mb-1">拖拽MP3文件到此处或点击上传</p>
            <p className="text-xs text-slate-400">支持 MP3，≤100MB</p>
          </div>
        )}

        {(status === TranscriptionStatus.UPLOADING || status === TranscriptionStatus.PARSING || status === TranscriptionStatus.TRANSCRIBING || status === TranscriptionStatus.ERROR) && (
          <div className="bg-white p-6 rounded-lg shadow-sm border border-[#E5E7EB] w-full">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-3 truncate max-w-[70%]">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                </svg>
                <span className="text-sm font-medium text-slate-700 truncate">{fileInfo?.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${status === TranscriptionStatus.ERROR ? 'bg-[#EF4444]' : 'bg-[#10B981] animate-pulse'}`}></span>
                <span className="text-xs text-slate-500">
                  {status === TranscriptionStatus.UPLOADING && '上传中'}
                  {status === TranscriptionStatus.PARSING && '解析中'}
                  {status === TranscriptionStatus.TRANSCRIBING && '转写中'}
                  {status === TranscriptionStatus.ERROR && '失败'}
                </span>
                {status === TranscriptionStatus.UPLOADING && (
                  <span className="text-xs font-bold text-[#4A90E2] ml-2">{uploadProgress}%</span>
                )}
              </div>
            </div>

            {status === TranscriptionStatus.UPLOADING && (
              <div className="w-full bg-[#E5E7EB] h-[6px] rounded-full overflow-hidden">
                <div 
                  className="bg-[#4A90E2] h-full transition-all duration-300" 
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
            )}

            {(status === TranscriptionStatus.PARSING || status === TranscriptionStatus.TRANSCRIBING) && (
               <div className="mt-2 text-xs text-slate-400 italic">
                预计剩余时间：{status === TranscriptionStatus.PARSING ? '1' : '< 1'} 分钟
               </div>
            )}

            {status === TranscriptionStatus.ERROR && (
              <div className="mt-2 text-sm text-[#EF4444] font-medium">
                {errorMessage}
                <button 
                  onClick={reset}
                  className="ml-4 text-[#4A90E2] hover:underline"
                >
                  重试
                </button>
              </div>
            )}
          </div>
        )}

        {status === TranscriptionStatus.COMPLETED && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="flex justify-between items-center px-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">转写完成</span>
                  <div className="bg-[#10B981] h-1 w-1 rounded-full"></div>
                </div>
                <button 
                  onClick={reset}
                  className="text-xs text-[#4A90E2] border border-[#4A90E2] px-3 py-1 rounded-md hover:bg-[#F0F7FF] transition-colors"
                >
                  重新上传
                </button>
             </div>

             <div className="bg-white rounded-lg border border-[#E5E7EB] shadow-sm relative overflow-hidden">
                <textarea
                  className="w-full h-[300px] md:h-[400px] p-6 text-sm leading-7 text-slate-700 focus:outline-none resize-none"
                  value={resultText}
                  onChange={(e) => setResultText(e.target.value)}
                  placeholder="转写结果将显示在这里..."
                ></textarea>
             </div>

             <div className="flex flex-col items-center gap-2">
               <button
                 onClick={copyToClipboard}
                 className="w-full md:w-[120px] h-10 bg-[#4A90E2] text-white rounded-lg font-medium transition-all hover:bg-[#357ABD] active:scale-95 flex items-center justify-center gap-2"
               >
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                 </svg>
                 复制全文
               </button>
               {copySuccess && (
                 <span className="text-[#10B981] text-xs font-medium animate-bounce">已复制到剪贴板</span>
               )}
             </div>
          </div>
        )}
      </main>

      <footer className="mt-auto pt-10 text-slate-400 text-xs text-center">
        © {new Date().getFullYear()} MP3语音转文字工具 · 隐私安全保障
      </footer>
    </div>
  );
};

export default App;
