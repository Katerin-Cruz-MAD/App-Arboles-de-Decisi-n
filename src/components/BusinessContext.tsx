import { motion } from 'motion/react';
import { Target, Flag, Briefcase, TrendingUp, Info, Save, Edit3 } from 'lucide-react';
import { useState } from 'react';
import { BusinessData } from '../App';

interface BusinessContextProps {
  data: BusinessData;
  onUpdate: (data: BusinessData) => void;
  onNext?: () => void;
}

export default function BusinessContext({ data, onUpdate, onNext }: BusinessContextProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempData, setTempData] = useState(data);

  const handleSave = () => {
    onUpdate(tempData);
    setIsEditing(false);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-10 space-y-12 pb-32"
    >
      <div className="max-w-5xl mx-auto space-y-12">
        <div className="bg-white p-12 rounded-[3.5rem] shadow-sm border border-gray-50 flex flex-col gap-12 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-brand-soft/20 rounded-full text-brand-primary font-bold text-xs uppercase tracking-widest border border-brand-soft/30">
              <Info className="w-3.5 h-3.5" />
              Paso 1: Define tu Negocio
            </div>
            <div className="flex gap-4">
              <button 
                onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                className={`flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-lg shadow-xl transition-all ${
                  isEditing 
                    ? 'bg-success text-white shadow-success/20' 
                    : 'bg-brand-neutral text-brand-primary shadow-brand-primary/5 hover:scale-105'
                }`}
              >
                {isEditing ? <Save className="w-6 h-6" /> : <Edit3 className="w-6 h-6" />}
                {isEditing ? 'Guardar Cambios' : 'Editar'}
              </button>
              {!isEditing && onNext && (
                <button 
                  onClick={onNext}
                  className="flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-lg bg-brand-primary text-white shadow-xl shadow-brand-primary/20 hover:scale-105 transition-all"
                >
                  Confirmar y Cargar Datos
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-12 items-center">
            <div className="flex-1 space-y-6">
              <h2 className="text-5xl font-display font-bold text-brand-primary tracking-tighter">Tu Contexto Estratégico</h2>
              
              {isEditing ? (
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-brand-primary uppercase tracking-widest ml-4">Descripción del Negocio</label>
                  <textarea 
                    value={tempData.description}
                    onChange={(e) => setTempData({ ...tempData, description: e.target.value })}
                    placeholder="Escribe aquí de qué trata tu negocio..."
                    className="w-full h-48 bg-brand-neutral/50 p-8 rounded-[2rem] border-2 border-brand-primary/20 outline-none text-text-main text-xl leading-relaxed focus:border-brand-primary transition-all font-sans shadow-inner"
                  />
                </div>
              ) : (
                <p className="text-text-main text-2xl leading-relaxed font-medium">
                  "{data.description}"
                </p>
              )}
            </div>
            <div className="w-full md:w-80 h-80 bg-brand-neutral rounded-[3.5rem] flex items-center justify-center p-8 relative overflow-hidden shrink-0 shadow-inner">
               <Briefcase className="w-48 h-48 text-brand-soft/10 absolute -bottom-10 -right-10 rotate-12" />
               <div className="relative z-10 text-center">
                  <p className="text-6xl font-display font-bold text-brand-primary">2026</p>
                  <p className="text-xs font-mono font-bold text-brand-primary uppercase tracking-widest mt-2">Personalización Activa</p>
               </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
           {tempData.objectives.map((obj, index) => (
             <div key={index} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-50 flex flex-col gap-4 group hover:shadow-lg transition-all relative">
                <div className="w-12 h-12 bg-brand-neutral rounded-xl flex items-center justify-center text-brand-primary">
                  {index === 0 ? <Target className="w-6 h-6" /> : index === 1 ? <Flag className="w-6 h-6" /> : <TrendingUp className="w-6 h-6" />}
                </div>
                
                {isEditing ? (
                  <div className="space-y-4">
                    <input 
                      value={obj.title}
                      onChange={(e) => {
                        const newObjs = [...tempData.objectives];
                        newObjs[index].title = e.target.value;
                        setTempData({ ...tempData, objectives: newObjs });
                      }}
                      className="w-full font-display font-bold text-brand-primary text-xl border-b border-brand-soft outline-none pb-1 bg-transparent"
                    />
                    <textarea 
                      value={obj.desc}
                      onChange={(e) => {
                        const newObjs = [...tempData.objectives];
                        newObjs[index].desc = e.target.value;
                        setTempData({ ...tempData, objectives: newObjs });
                      }}
                      className="w-full text-sm text-text-muted bg-brand-neutral/30 p-2 rounded-lg outline-none min-h-[80px]"
                    />
                  </div>
                ) : (
                  <>
                    <h4 className="text-xl font-display font-bold text-brand-primary leading-tight">{obj.title}</h4>
                    <p className="text-text-muted text-sm leading-relaxed flex-1">{obj.desc}</p>
                  </>
                )}
                
                <div className="pt-4 border-t border-gray-100 mt-2">
                  {isEditing ? (
                    <input 
                      value={obj.metric}
                      onChange={(e) => {
                        const newObjs = [...tempData.objectives];
                        newObjs[index].metric = e.target.value;
                        setTempData({ ...tempData, objectives: newObjs });
                      }}
                      className="w-full text-[10px] font-mono font-bold text-brand-secondary outline-none bg-transparent"
                    />
                  ) : (
                    <span className="text-[10px] font-mono font-bold text-brand-secondary uppercase tracking-widest">{obj.metric}</span>
                  )}
                </div>
             </div>
           ))}
        </div>

        <div className="bg-brand-primary p-12 rounded-[3.5rem] text-white space-y-6 shadow-2xl shadow-brand-primary/20 relative">
           <h3 className="text-3xl font-display font-bold tracking-tight">Métricas Críticas de Éxito (KPIs)</h3>
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pt-6">
              {tempData.kpis.map((kpi, index) => (
                <div key={index}>
                  {isEditing ? (
                    <input 
                      value={kpi.label}
                      onChange={(e) => {
                        const newKPIs = [...tempData.kpis];
                        newKPIs[index].label = e.target.value;
                        setTempData({ ...tempData, kpis: newKPIs });
                      }}
                      className="w-full bg-white/10 text-brand-soft text-[10px] uppercase font-bold tracking-widest mb-2 p-1 rounded outline-none"
                    />
                  ) : (
                    <p className="text-brand-soft text-[10px] uppercase font-bold tracking-widest mb-2">{kpi.label}</p>
                  )}
                  
                  {isEditing ? (
                    <input 
                      value={kpi.value}
                      onChange={(e) => {
                        const newKPIs = [...tempData.kpis];
                        newKPIs[index].value = e.target.value;
                        setTempData({ ...tempData, kpis: newKPIs });
                      }}
                      className="w-full bg-white/10 text-4xl font-display font-bold p-1 rounded outline-none"
                    />
                  ) : (
                    <p className="text-4xl font-display font-bold">{kpi.value}</p>
                  )}
                </div>
              ))}
           </div>
        </div>
      </div>
    </motion.div>
  );
}
