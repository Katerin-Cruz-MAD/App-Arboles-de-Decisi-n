import { motion, AnimatePresence } from 'motion/react';
import { Download, FileSpreadsheet, FileJson, FileText, CheckCircle2, ChevronRight, Share2, Upload, AlertCircle, ArrowRight } from 'lucide-react';
import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';

interface ExportsProps {
  onDataUpload: (data: any[]) => void;
  onNext?: () => void;
}

export default function Exports({ onDataUpload, onNext }: ExportsProps) {
  const [downloading, setDownloading] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDownload = (type: string) => {
    setDownloading(type);
    setTimeout(() => setDownloading(null), 2000);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadStatus(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const dataBuffer = event.target?.result;
        
        if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
          const workbook = XLSX.read(dataBuffer, { type: 'binary' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const data = XLSX.utils.sheet_to_json(worksheet);
          onDataUpload(data);
          setUploadStatus('success');
        } else if (file.name.endsWith('.json')) {
          const content = new TextDecoder().decode(dataBuffer as ArrayBuffer);
          const data = JSON.parse(content);
          onDataUpload(Array.isArray(data) ? data : [data]);
          setUploadStatus('success');
        } else if (file.name.endsWith('.csv')) {
          const content = new TextDecoder().decode(dataBuffer as ArrayBuffer);
          const rows = content.split('\n').map(row => row.split(','));
          const headers = rows[0];
          const data = rows.slice(1).map(row => {
            const obj: any = {};
            headers.forEach((h, i) => obj[h.trim()] = row[i]?.trim());
            return obj;
          }).filter(row => Object.values(row).some(x => x !== undefined && x !== ''));
          onDataUpload(data);
          setUploadStatus('success');
        } else {
          setUploadStatus('error');
        }
      } catch (err) {
        console.error(err);
        setUploadStatus('error');
      } finally {
        setUploading(false);
      }
    };
    
    if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
        reader.readAsBinaryString(file);
    } else {
        reader.readAsArrayBuffer(file);
    }
  };

  const exportItems = [
    { id: 'csv', label: 'Dataset Principal (CSV)', icon: FileText, size: '2.4 MB', format: 'CSV' },
    { id: 'excel', label: 'Reporte Trimestral (Excel)', icon: FileSpreadsheet, size: '1.8 MB', format: 'XLSX' },
    { id: 'json', label: 'Metadata de Modelo (JSON)', icon: FileJson, size: '420 KB', format: 'JSON' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="p-10 space-y-12 pb-32"
    >
      <div className="max-w-4xl mx-auto space-y-10">
        <div className="flex items-center justify-between">
           <div className="space-y-1">
             <h2 className="text-5xl font-display font-bold text-brand-primary tracking-tighter leading-none">Gestión de Datos</h2>
             <p className="text-text-muted font-mono uppercase tracking-widest text-xs">Importación y exportación de activos analíticos</p>
           </div>
        </div>

        {/* Upload Section */}
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-[3.5rem] border border-gray-100 shadow-sm flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-display font-bold text-brand-primary mb-2">Paso 2: Carga tus Datos</h3>
              <p className="text-text-muted text-sm">Carga el archivo <strong>.xlsx</strong> que contiene tus variables de segmentación.</p>
            </div>
            {uploadStatus === 'success' && onNext && (
              <button 
                onClick={onNext}
                className="flex items-center gap-2 bg-success text-white px-8 py-4 rounded-2xl font-bold hover:scale-105 transition-all shadow-xl shadow-success/20"
              >
                Siguiente Paso
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>

          <div 
            onClick={() => fileInputRef.current?.click()}
            className="bg-white border-4 border-dashed border-brand-primary/20 p-20 rounded-[4rem] flex flex-col items-center justify-center gap-6 hover:bg-brand-primary/[0.02] hover:border-brand-primary transition-all cursor-pointer group shadow-2xl shadow-brand-primary/5"
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileUpload}
              className="hidden" 
              accept=".csv,.json,.xlsx,.xls"
            />
            <div className="w-24 h-24 bg-brand-primary rounded-[2.5rem] flex items-center justify-center text-white shadow-2xl shadow-brand-primary/40 group-hover:scale-110 transition-transform">
              {uploading ? <Download className="w-12 h-12 animate-bounce" /> : <Upload className="w-12 h-12" />}
            </div>
            <div className="text-center group-hover:translate-y-1 transition-transform">
              <h3 className="text-3xl font-display font-bold text-brand-primary uppercase tracking-tight">Cargar Mis Archivos</h3>
              <p className="text-text-muted mt-3 font-medium text-lg">Haz clic aquí para seleccionar archivos <span className="text-brand-primary font-bold">.XLSX</span>, <span className="text-brand-primary font-bold">.CSV</span> o <span className="text-brand-primary font-bold">.JSON</span></p>
              <p className="text-[10px] font-mono font-bold text-text-muted/50 uppercase tracking-[0.3em] mt-6 italic">Arrastra y suelta también permitido</p>
            </div>
            
            <AnimatePresence>
              {uploadStatus === 'success' && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-6 flex items-center gap-3 text-success font-bold bg-green-50 px-10 py-4 rounded-3xl border-2 border-green-100 shadow-lg"
                >
                  <CheckCircle2 className="w-8 h-8" />
                  <div className="text-left">
                    <p className="leading-none">¡Éxito!</p>
                    <p className="text-xs opacity-70">Excel integrado al motor</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
           <h3 className="text-xl font-display font-bold text-brand-primary ml-4">Descargar Reportes</h3>
           {exportItems.map((item) => (
             <div 
               key={item.id}
               className="bg-white p-6 rounded-[2.5rem] border border-gray-100 flex items-center justify-between group hover:border-brand-primary transition-all hover:shadow-xl hover:shadow-brand-primary/5"
             >
               <div className="flex items-center gap-6">
                 <div className="w-14 h-14 bg-brand-neutral rounded-[1.2rem] flex items-center justify-center text-brand-primary shadow-sm group-hover:scale-105 transition-transform">
                   <item.icon className="w-7 h-7" />
                 </div>
                 <div>
                    <h4 className="font-display font-bold text-lg text-text-main leading-tight">{item.label}</h4>
                    <div className="flex gap-4 mt-1">
                       <span className="text-[10px] font-mono font-bold text-text-muted uppercase tracking-widest">{item.format}</span>
                       <span className="text-[10px] font-mono font-bold text-brand-secondary uppercase tracking-widest">{item.size}</span>
                    </div>
                 </div>
               </div>

               <button 
                onClick={() => handleDownload(item.id)}
                disabled={downloading === item.id}
                className={`flex items-center gap-2 px-8 py-4 rounded-2xl font-bold transition-all ${
                  downloading === item.id 
                    ? 'bg-success text-white' 
                    : 'bg-brand-primary text-white hover:bg-brand-secondary shadow-lg shadow-brand-primary/20'
                }`}
               >
                 {downloading === item.id ? (
                   <CheckCircle2 className="w-5 h-5" />
                 ) : (
                   <Download className="w-5 h-5" />
                 )}
                 {downloading === item.id ? 'Completado' : `Bajar ${item.format}`}
               </button>
             </div>
           ))}
        </div>

        <div className="bg-brand-primary p-10 rounded-[3.5rem] text-white flex flex-col md:flex-row items-center gap-10 overflow-hidden relative">
           <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
           <div className="flex-1 relative z-10 space-y-4">
              <h3 className="text-3xl font-display font-bold leading-tight tracking-tight">Automatización de Insights</h3>
              <p className="text-brand-soft leading-relaxed">Configura el envío de estadísticas semanales directamente a tu correo corporativo de manera autónoma.</p>
              <button className="flex items-center gap-2 text-white font-bold group">
                Personalizar flujos
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
           </div>
        </div>
      </div>
    </motion.div>
  );
}
