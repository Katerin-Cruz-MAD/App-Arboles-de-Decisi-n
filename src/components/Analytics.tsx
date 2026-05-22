import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { ArrowLeft, ArrowRight, BarChart3, HelpCircle, Check, AlertTriangle, ShieldCheck, HeartPulse } from 'lucide-react';

const variableImportanceData = [
  { variable: 'Edad (edadcat)', importance: 100, color: '#8B1E4F', description: 'Primer punto de corte. Divide de forma tajante entre adultos mayores y jóvenes.' },
  { variable: 'Actividad Física', importance: 74, color: '#A72C5F', description: 'Clave para discriminar el consumo de Barritas Energéticas en menores de 45 años.' },
  { variable: 'Estado Civil', importance: 56, color: '#C14E72', description: 'Define la propensión al consumo familiar de Cereales vs opciones individuales.' },
  { variable: 'Género (genero)', importance: 11, color: '#E4A5B7', description: 'Muy baja incidencia. El algoritmo rpart la ignora para evitar ruido.' },
  { variable: 'Ingreso Familiar', importance: 6, color: '#CBD5E1', description: 'Mínimo impacto explicativo en las preferencias de alacena de este estudio.' },
];

// Confusion Matrix data
const confusionMatrix = [
  { predicted: 'Avena', actualAvena: 88, actualBarrita: 4, actualCereales: 8, total: 100 },
  { predicted: 'Barritas', actualAvena: 6, actualBarrita: 85, actualCereales: 9, total: 100 },
  { predicted: 'Cereales', actualAvena: 14, actualBarrita: 10, actualCereales: 76, total: 100 },
];

export default function Analytics({ dataset, onNext, onBack }: { dataset?: any[], onNext?: () => void, onBack?: () => void }) {
  const [hoveredCell, setHoveredCell] = useState<{ pred: string; act: string; val: number; type: 'success' | 'warn' } | null>(null);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-10 space-y-12 pb-32"
    >
      {/* Header section */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-soft/20 rounded-full text-brand-primary font-bold text-xs uppercase tracking-wide border border-brand-soft/30">
            <BarChart3 className="w-3.5 h-3.5" />
            Puntos explicativos del negocio
          </div>
          <h2 className="text-4xl font-display font-bold text-brand-primary tracking-tighter">Analítica de Variables e Impacto</h2>
          <p className="text-sm text-text-muted">
            Entienda qué características definen la decisión del cliente y evalúe la precisión final de la clasificación rpart.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Variable Importance (Horizontal bar chart) */}
        <div className="lg:col-span-6 bg-white p-10 rounded-[3.5rem] shadow-sm border border-gray-55 flex flex-col justify-between min-h-[520px]">
          <div>
            <h3 className="text-2xl font-display font-bold text-brand-primary tracking-tight">Importancia de los Predictores</h3>
            <p className="text-xs text-text-muted font-mono uppercase tracking-wider mt-1">
              Capacidad explicativa relativa (Criterio de pureza de Gini)
            </p>
          </div>

          <div className="h-[280px] w-full my-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={variableImportanceData}
                layout="vertical"
                margin={{ top: 10, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f3f5" />
                <XAxis 
                  type="number" 
                  domain={[0, 100]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 10, fontWeight: 700 }}
                />
                <YAxis 
                  dataKey="variable" 
                  type="category" 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#1E293B', fontSize: 11, fontWeight: 'bold' }}
                  width={110}
                />
                <Tooltip 
                  formatter={(value) => [`${value}% de relevancia`, 'Importancia']}
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '16px', border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.06)' }}
                />
                <Bar dataKey="importance" radius={[0, 8, 8, 0]} barSize={18}>
                  {variableImportanceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Quick explanations */}
          <div className="space-y-3">
             <h4 className="text-xs font-mono font-bold text-brand-primary uppercase tracking-wider">Interpretación Gini:</h4>
             <div className="grid grid-cols-3 gap-3">
                {variableImportanceData.slice(0, 3).map((v) => (
                  <div key={v.variable} className="p-3 bg-brand-neutral/40 rounded-2xl border border-brand-soft/10 text-center space-y-1">
                    <p className="text-[10px] font-bold text-brand-primary leading-tight line-clamp-1">{v.variable.split(' ')[0]}</p>
                    <p className="text-lg font-display font-bold text-brand-primary">{v.importance}%</p>
                  </div>
                ))}
             </div>
          </div>
        </div>

        {/* Confusion Matrix (Interactive grid layout) */}
        <div className="lg:col-span-6 bg-white p-10 rounded-[3.5rem] shadow-sm border border-gray-55 flex flex-col justify-between min-h-[520px]">
          <div>
            <h3 className="text-2xl font-display font-bold text-brand-primary tracking-tight">Matriz de Confusión Práctica</h3>
            <p className="text-xs text-text-muted font-mono uppercase tracking-wider mt-1">
              Coincidencia entre la predicción y el consumo real (%)
            </p>
          </div>

          {/* Grid of classification matrix */}
          <div className="my-6 space-y-4">
            <div className="grid grid-cols-4 gap-3 text-center">
              <div></div>
              <div className="text-[10px] uppercase font-mono font-bold text-[#8B1E4F]">Real: Avena</div>
              <div className="text-[10px] uppercase font-mono font-bold text-[#41C363]">Real: Barritas</div>
              <div className="text-[10px] uppercase font-mono font-bold text-[#F59E0B]">Real: Cereales</div>
            </div>

            {confusionMatrix.map((row) => (
              <div key={row.predicted} className="grid grid-cols-4 gap-3 items-center text-center">
                <div className="text-left font-sans font-bold text-xs text-text-main pl-2">
                  Predicho: <span className="text-brand-primary">{row.predicted}</span>
                </div>
                
                {/* Cell Avena */}
                <div 
                  onMouseEnter={() => setHoveredCell({ pred: row.predicted, act: 'Avena', val: row.actualAvena, type: row.predicted === 'Avena' ? 'success' : 'warn' })}
                  onMouseLeave={() => setHoveredCell(null)}
                  className={`py-5 rounded-2xl font-mono text-sm font-bold border transition-all cursor-pointer ${
                    row.predicted === 'Avena' 
                      ? 'bg-[#8B1E4F]/10 border-[#8B1E4F]/25 text-[#8B1E4F] hover:bg-[#8B1E4F]/20' 
                      : 'bg-brand-neutral border-transparent text-text-muted hover:border-gray-200'
                  }`}
                >
                  {row.actualAvena}%
                </div>

                {/* Cell Barrita */}
                <div 
                  onMouseEnter={() => setHoveredCell({ pred: row.predicted, act: 'Barritas', val: row.actualBarrita, type: row.predicted === 'Barritas' ? 'success' : 'warn' })}
                  onMouseLeave={() => setHoveredCell(null)}
                  className={`py-5 rounded-2xl font-mono text-sm font-bold border transition-all cursor-pointer ${
                    row.predicted === 'Barritas' 
                      ? 'bg-[#41C363]/10 border-[#41C363]/25 text-[#41C363] hover:bg-[#41C363]/20' 
                      : 'bg-brand-neutral border-transparent text-text-muted hover:border-gray-200'
                  }`}
                >
                  {row.actualBarrita}%
                </div>

                {/* Cell Cereales */}
                <div 
                  onMouseEnter={() => setHoveredCell({ pred: row.predicted, act: 'Cereales', val: row.actualCereales, type: row.predicted === 'Cereales' ? 'success' : 'warn' })}
                  onMouseLeave={() => setHoveredCell(null)}
                  className={`py-5 rounded-2xl font-mono text-sm font-bold border transition-all cursor-pointer ${
                    row.predicted === 'Cereales' 
                      ? 'bg-[#F59E0B]/10 border-[#F59E0B]/25 text-[#F59E0B] hover:bg-[#F59E0B]/20' 
                      : 'bg-brand-neutral border-transparent text-text-muted hover:border-gray-200'
                  }`}
                >
                  {row.actualCereales}%
                </div>
              </div>
            ))}
          </div>

          {/* Bottom helper explanation */}
          <div className="h-16 relative">
            <AnimatePresence mode="wait">
              {hoveredCell ? (
                <motion.div 
                  key="hover"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className={`p-4 rounded-2xl border flex items-center gap-3 text-xs leading-snug font-medium ${
                    hoveredCell.type === 'success'
                      ? 'bg-[#41C363]/5 border-[#41C363]/20 text-success'
                      : 'bg-yellow-50 border-yellow-100 text-yellow-800'
                  }`}
                >
                  {hoveredCell.type === 'success' ? (
                    <ShieldCheck className="w-5 h-5 text-success shrink-0" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-yellow-600 shrink-0" />
                  )}
                  <div>
                    {hoveredCell.type === 'success' ? (
                      <p><strong>Acierto predictivo:</strong> El {hoveredCell.val}% de las veces que el modelo estimó "{hoveredCell.pred}", el cliente verdaderamente desayunaba {hoveredCell.act}.</p>
                    ) : (
                      <p><strong>Error de atribución:</strong> En un {hoveredCell.val}%, se predijo "{hoveredCell.pred}" pero el consumidor real prefería {hoveredCell.act}.</p>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="default"
                  className="p-4 bg-brand-neutral/40 rounded-2xl border border-brand-soft/10 text-xs text-text-muted flex items-center gap-3 h-full"
                >
                  <HelpCircle className="w-5 h-5 text-brand-primary shrink-0" />
                  <span>Pase el cursor sobre las celdas para interpretar los aciertos de la clasificación. La diagonal representa el porcentaje de éxito.</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

      </div>

      {/* Floating Footer Navigation */}
      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 flex gap-4 bg-white/80 backdrop-blur-md p-4 rounded-[2rem] border border-gray-100 shadow-2xl">
         <button 
           onClick={onBack}
           className="flex items-center gap-2 px-8 py-4 rounded-2xl font-bold bg-brand-neutral text-brand-primary hover:bg-brand-soft/20 transition-all shadow-md"
         >
           <ArrowLeft className="w-5 h-5" />
           Anterior
         </button>
         <button 
           onClick={onNext}
           className="flex items-center gap-2 px-10 py-4 rounded-2xl font-bold bg-brand-primary text-white hover:bg-[#72153F] shadow-xl shadow-brand-primary/20 transition-all hover:scale-105"
         >
           Siguiente: Generar Perfiles
           <ArrowRight className="w-5 h-5" />
         </button>
      </div>
    </motion.div>
  );
}
