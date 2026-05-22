import { motion } from 'motion/react';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine
} from 'recharts';
import { TrendingDown, Users, Percent, Trees, ArrowLeft, ArrowRight, Info, HelpCircle } from 'lucide-react';

const cpPruningData = [
  { cpName: 'CP 0.284', error: 1.000, splits: 0, text: 'Raíz (Sin división)' },
  { cpName: 'CP 0.112', error: 0.716, splits: 1, text: 'Edad > 45 años' },
  { cpName: 'CP 0.045', error: 0.604, splits: 2, text: 'Estado Civil' },
  { cpName: 'CP 0.010', error: 0.583, splits: 3, text: 'Actividad Física (Óptimo)' },
];

const ageSplitDistribution = [
  {
    segmento: '18 a 30 años',
    Avena: 12,
    Barritas: 58,
    Cereales: 30
  },
  {
    segmento: '31 a 45 años',
    Avena: 15,
    Barritas: 28,
    Cereales: 57
  },
  {
    segmento: '46 a 60 años',
    Avena: 85,
    Barritas: 5,
    Cereales: 10
  },
  {
    segmento: 'Más de 60 años',
    Avena: 92,
    Barritas: 2,
    Cereales: 6
  }
];

export default function Dashboard({ dataset, onNext, onBack }: { dataset?: any[], onNext?: () => void, onBack?: () => void }) {
  const datasetSize = dataset?.length || 880;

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
            <Trees className="w-3.5 h-3.5" />
            Evaluación diagnóstica del modelo
          </div>
          <h2 className="text-4xl font-display font-bold text-brand-primary tracking-tighter">Vista de Entrenamiento y Podado</h2>
          <p className="text-sm text-text-muted">
            Estudie la evolución de la tasa de error a medida que el árbol rpart se simplifica para evitar el sobreajuste.
          </p>
        </div>
      </div>

      {/* KPI Stats Widgets */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <StatCard 
          label="Precisión Global (Accuracy)" 
          value="78.4%" 
          subtitle="Tasa de acierto predictivo"
          icon={<Percent className="w-5 h-5" />}
          color="bg-[#8B1E4F]"
        />
        <StatCard 
          label="Error Relativo Óptimo" 
          value="0.583" 
          subtitle="Error residual cruzado"
          icon={<TrendingDown className="w-5 h-5" />}
          color="bg-[#C14E72]"
        />
        <StatCard 
          label="Muestra del Modelo" 
          value={datasetSize.toString()} 
          subtitle="Sujetos registrados para entreno"
          icon={<Users className="w-5 h-5" />}
          color="bg-[#A72C5F]"
        />
        <StatCard 
          label="Divisiones Activas (splits)" 
          value="3 Splits" 
          subtitle="Complejidad de árbol equilibrada"
          icon={<Trees className="w-5 h-5" />}
          color="bg-[#4CAF50]"
        />
      </section>

      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Pruning and CP curve (Line Chart) */}
        <div className="lg:col-span-7 bg-white p-10 rounded-[3.5rem] shadow-sm border border-gray-55 flex flex-col justify-between min-h-[500px]">
          <div>
            <h3 className="text-2xl font-display font-bold text-brand-primary tracking-tight">Curva de Poda y Complejidad (CP)</h3>
            <p className="text-xs text-text-muted font-mono uppercase tracking-wider mt-1">
              Validación Cruzada vs Parámetro de Complejidad rpart
            </p>
          </div>

          <div className="h-[320px] w-full my-6">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={cpPruningData} margin={{ top: 20, right: 30, left: 10, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f3f5" />
                <XAxis 
                  dataKey="cpName" 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 10, fontWeight: 600, fontFamily: 'JetBrains Mono' }}
                />
                <YAxis 
                  axisLine={false}
                  tickLine={false}
                  domain={[0.4, 1.1]}
                  tick={{ fill: '#64748B', fontSize: 10, fontWeight: 700 }}
                />
                <Tooltip 
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white p-4 rounded-2xl shadow-xl border border-gray-100 text-xs space-y-1">
                          <p className="font-bold text-brand-primary">{data.cpName}</p>
                          <p className="font-semibold text-text-main">Error Cruzado: {data.error}</p>
                          <p className="text-text-muted font-mono">Partición: {data.text}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <ReferenceLine y={0.583} stroke="#4CAF50" strokeDasharray="5 5" label={{ value: 'Error Mínimo', fill: '#4CAF50', fontSize: 10, position: 'top', fontWeight: 'bold' }} />
                <Line 
                  type="monotone" 
                  dataKey="error" 
                  stroke="#8B1E4F" 
                  strokeWidth={4}
                  activeDot={{ r: 8 }}
                  dot={{ r: 5, strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-start gap-4 p-5 bg-[#FFF5F7] rounded-3xl border border-brand-soft/15 text-xs text-text-muted">
            <Info className="w-5 h-5 text-brand-primary shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-brand-primary uppercase block mb-0.5">¿Qué es esta curva?</span>
              El algoritmo mide el error devuelto en cada ajuste. Al podar el árbol en <span className="font-mono font-bold text-brand-primary">CP = 0.010</span>, nos quedamos con <span className="font-bold text-text-main">3 divisiones</span>, eliminando ramas redundantes que restan claridad e inducen a sobreajuste.
            </div>
          </div>
        </div>

        {/* Segment breakdown justification (Grouped Bar Chart) */}
        <div className="lg:col-span-5 bg-white p-10 rounded-[3.5rem] shadow-sm border border-gray-55 flex flex-col justify-between min-h-[500px]">
          <div>
            <h3 className="text-2xl font-display font-bold text-brand-primary tracking-tight">Preferencias por Grupo de Edad</h3>
            <p className="text-xs text-text-muted font-mono uppercase tracking-wider mt-1">
              Justificante estadístico del primer corte (edadcat)
            </p>
          </div>

          <div className="h-[300px] w-full my-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ageSplitDistribution} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f3f5" />
                <XAxis 
                  dataKey="segmento" 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 9, fontWeight: 700 }}
                />
                <YAxis 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 9, fontWeight: 'bold' }}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '20px', border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.06)' }}
                  itemStyle={{ fontSize: 11, fontWeight: 'bold' }}
                />
                <Legend wrapperStyle={{ fontSize: 10, fontWeight: 'bold', paddingTop: 10 }} />
                <Bar dataKey="Avena" fill="#8B1E4F" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Barritas" fill="#41C363" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Cereales" fill="#F59E0B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="p-5 bg-brand-neutral/50 border border-brand-soft/20 rounded-3xl text-xs text-text-muted">
            <span className="font-bold text-brand-primary block mb-1">Evidencia del Árbol de Decisión:</span>
            Observe cómo los adultos mayores (46-60 y &gt;60) consumen masivamente <strong>Avena</strong> (Franjas guindas), mientras que en los jóvenes predomina la <strong>Barrita</strong> o los <strong>Cereales</strong>. Esto causa el particionamiento inicial de rpart.
          </div>
        </div>

      </div>

      {/* Navigation Footer */}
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
           Siguiente: Analítica de Variables
           <ArrowRight className="w-5 h-5" />
         </button>
      </div>
    </motion.div>
  );
}

function StatCard({ label, value, subtitle, icon, color }: { label: string; value: string; subtitle: string; icon: React.ReactNode; color: string }) {
  return (
    <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-50 flex items-center gap-6 relative overflow-hidden group hover:shadow-xl hover:shadow-brand-primary/5 hover:-translate-y-1 transition-all">
      <div className={`w-12 h-12 ${color} text-white rounded-2xl flex items-center justify-center shadow-lg shadow-black/5`}>
        {icon}
      </div>
      <div className="space-y-1">
        <p className="text-[10px] font-mono font-bold text-text-muted/60 uppercase tracking-wider">{label}</p>
        <p className="text-3xl font-display font-medium text-text-main font-bold tracking-tight">{value}</p>
        <p className="text-xs text-text-muted font-medium">{subtitle}</p>
      </div>
    </div>
  );
}
