import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { 
  Sparkles, Send, BrainCircuit, Loader2, BarChart3, ArrowLeft, Users, Target, Rocket, Activity, Heart, ShoppingBag, BadgeHelp, ClipboardList, ChevronRight
} from 'lucide-react';

interface ConsumerProfile {
  id: string;
  name: string;
  product: 'Avena' | 'Barritas' | 'Cereales';
  demographics: {
    age: string;
    civil: string;
    activity: string;
  };
  sampleSize: string;
  percentage: string;
  conversionRate: string;
  description: string;
  avatarUrl: string;
  marketingAction: string;
}

const staticProfiles: ConsumerProfile[] = [
  {
    id: 'p1',
    name: 'El Adulto Mayor Concluyente',
    product: 'Avena',
    demographics: {
      age: '46 a 60 y >60 años',
      civil: 'Mayoritariamente Casado/Divorciado',
      activity: 'Sedentaria o Moderada'
    },
    sampleSize: '412 de 880',
    percentage: '46.8%',
    conversionRate: '88% de Afinidad',
    description: 'Este grupo busca principalmente salud cardiaca, digestión duradera y estabilidad nutricional. Valoran la tradición culinaria y las marcas tradicionales.',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
    marketingAction: 'Campañas orientadas a beneficios médicos directos, empaques ecológicos y mensajes de bienestar a largo plazo.'
  },
  {
    id: 'p2',
    name: 'El Joven Soltero Dinámico',
    product: 'Barritas',
    demographics: {
      age: '18 a 30 y 31-45 años',
      civil: 'Soltero',
      activity: 'Activo o Muy Activo'
    },
    sampleSize: '156 de 880',
    percentage: '17.7%',
    conversionRate: '85% de Afinidad',
    description: 'Profesionales y jóvenes en movimiento que prefieren portabilidad y rapidez. Cuentan con un consumo dinámico que se asocia fuertemente con la actividad física.',
    avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150',
    marketingAction: 'Lanzar empaques individuales portables, patrocinar gimnasios locales y pautar en redes digitales como Instagram y TikTok.'
  },
  {
    id: 'p3',
    name: 'El Joven Urbano Clásico',
    product: 'Cereales',
    demographics: {
      age: '18 a 30 y 31-45 años',
      civil: 'Casado, Soltero o Divorciado',
      activity: 'Baja o Moderada'
    },
    sampleSize: '312 de 880',
    percentage: '35.5%',
    conversionRate: '72% de Afinidad',
    description: 'Consumidores de desayuno clásico en familia o por rutina matutina. Valoran la dulzura, el tamaño del paquete familiar e instantaneidad en la alacena.',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
    marketingAction: 'Promociones familiares "paga 2 lleva 3" en supermercados mayoristas, e introducir variedades bajas en azúcares.'
  }
];

export default function Insights({ context, onBack }: { context?: string, onBack?: () => void }) {
  const [prompt, setPrompt] = useState('');
  const [insight, setInsight] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeProfile, setActiveProfile] = useState<ConsumerProfile | null>(staticProfiles[0]);

  const generateInsight = async (customPrompt?: string) => {
    const textToQuery = customPrompt || prompt;
    if (!textToQuery.trim()) return;
    setLoading(true);
    setInsight('');

    try {
      const response = await fetch('/api/generate-insights', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: textToQuery,
          context: context,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Fallo en la comunicación con el servidor.');
      }

      const data = await response.json();
      setInsight(data.text || 'No se generó el perfil analítico.');
    } catch (error: any) {
      console.error(error);
      setInsight(error.message || 'Error al conectar con la IA de Analytica. Por favor, asegúrese de tener configurado el GEMINI_API_KEY en los secretos.');
    } finally {
      setLoading(false);
    }
  };

  const handleSuggest = (topic: string) => {
    setPrompt(topic);
    generateInsight(topic);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 15 }}
      animate={{ opacity: 1, x: 0 }}
      className="p-10 pb-32 space-y-12"
    >
      {/* Header section */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-soft/20 rounded-full text-brand-primary font-bold text-xs uppercase tracking-wide border border-brand-soft/30">
            <Sparkles className="w-3.5 h-3.5" />
            Perfilado inteligente de mercado
          </div>
          <h2 className="text-4xl font-display font-bold text-brand-primary tracking-tighter">Perfiles de Consumo Generados (rpart)</h2>
          <p className="text-sm text-text-muted">
            Revise los arquetipos biográficos y use el asistente de lenguaje avanzado para estructurar mejores campañas.
          </p>
        </div>
      </div>

      {/* Grid of buyer personas (Clustering style/Highly Visual) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {staticProfiles.map((prof) => {
          const isSelected = activeProfile?.id === prof.id;
          return (
            <motion.div
              key={prof.id}
              onClick={() => setActiveProfile(prof)}
              whileHover={{ y: -6 }}
              className={`p-8 rounded-[3rem] border shadow-sm transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                isSelected 
                  ? 'bg-white border-brand-primary ring-2 ring-brand-primary/10' 
                  : 'bg-white/80 border-gray-100 hover:border-brand-soft/50'
              }`}
            >
              {/* Product Badge background */}
              <div className="absolute top-6 right-6 font-mono text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider bg-brand-primary/10 text-brand-primary">
                {prof.product}
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl border-2 border-brand-soft/20 overflow-hidden shrink-0 shadow-sm">
                    <img 
                      src={prof.avatarUrl} 
                      alt={prof.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-brand-primary text-lg leading-tight">{prof.name}</h3>
                    <p className="text-xs font-mono text-text-muted">{prof.percentage} de la Muestra R</p>
                  </div>
                </div>

                <div className="p-4 bg-brand-neutral/40 rounded-2xl space-y-2 border border-brand-soft/5">
                  <div className="flex items-center gap-2 text-xs">
                    <Users className="w-3.5 h-3.5 text-brand-primary" />
                    <span className="text-text-muted font-mono text-[10px]">Edad:</span>
                    <span className="font-bold text-brand-primary text-[11px]">{prof.demographics.age}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <Heart className="w-3.5 h-3.5 text-brand-primary" />
                    <span className="text-text-muted font-mono text-[10px]">Est. Civil:</span>
                    <span className="font-bold text-brand-primary text-[11px]">{prof.demographics.civil}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <Activity className="w-3.5 h-3.5 text-brand-primary" />
                    <span className="text-text-muted font-mono text-[10px]">Deporte:</span>
                    <span className="font-bold text-brand-primary text-[11px]">{prof.demographics.activity}</span>
                  </div>
                </div>

                <p className="text-sm text-text-muted leading-relaxed line-clamp-3">
                  {prof.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-50 flex items-center justify-between text-xs font-bold text-brand-primary">
                <span>{prof.conversionRate}</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Selected Profile Detail Panel */}
      {activeProfile && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[3.5rem] shadow-sm border border-gray-50 overflow-hidden"
        >
          <div className="bg-brand-primary/10 px-10 py-8 border-b border-brand-soft/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-4">
              <ClipboardList className="w-6 h-6 text-brand-primary" />
              <div>
                <h3 className="text-2xl font-display font-medium text-text-main font-bold">Ficha de Arquetipo: {activeProfile.name}</h3>
                <p className="text-xs font-mono text-text-muted">Segmento Identificado por el Algoritmo rpart</p>
              </div>
            </div>
            <div className="flex gap-4">
              <span className="px-4 py-2 bg-white rounded-xl border border-brand-soft/20 text-xs font-mono font-bold text-brand-primary">
                Afinidad: {activeProfile.conversionRate}
              </span>
              <span className="px-4 py-2 bg-brand-primary text-white rounded-xl text-xs font-mono font-bold">
                Muestra: {activeProfile.sampleSize} ({activeProfile.percentage})
              </span>
            </div>
          </div>

          <div className="p-10 grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-1 space-y-6">
              <div className="aspect-square rounded-[2rem] overflow-hidden border border-brand-soft/10">
                <img 
                  src={activeProfile.avatarUrl.replace('w=150', 'w=400')} 
                  alt={activeProfile.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="p-5 bg-[#FFF5F7] rounded-3xl space-y-2 border border-brand-soft/10">
                 <p className="text-xs font-mono font-bold text-brand-primary uppercase">Diagnóstico Demográfico</p>
                 <p className="text-xs text-text-muted font-bold leading-relaxed">
                   En base a 880 muestras, representa el mayor índice diferencial para {activeProfile.product}.
                 </p>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-8 flex flex-col justify-between">
              <div className="space-y-6">
                <div className="space-y-2">
                  <h4 className="font-display font-bold text-brand-primary text-xl flex items-center gap-2">
                    <Heart className="w-5 h-5 text-brand-primary shrink-0" /> Comportamiento de Compra
                  </h4>
                  <p className="text-text-muted text-sm leading-relaxed whitespace-pre-line">
                    {activeProfile.description}
                  </p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-display font-bold text-success text-xl flex items-center gap-2">
                    <Rocket className="w-5 h-5 text-success shrink-0" /> Recomendaciones de Marketing / Copywriting
                  </h4>
                  <p className="text-text-muted text-sm leading-relaxed bg-success/5 p-6 rounded-3xl border border-success/15 font-medium">
                    {activeProfile.marketingAction}
                  </p>
                </div>
              </div>

              {/* Instant suggested query links */}
              <div className="space-y-3 pt-6 border-t border-gray-100">
                <p className="text-xs font-mono font-bold text-text-muted uppercase tracking-wider">Acciones rápidas con Inteligencia Artificial</p>
                <div className="flex flex-wrap gap-3">
                   <button 
                     onClick={() => handleSuggest(`Generar un post publicitario de Instagram llamativo dirigido al segmento "${activeProfile.name}" para aumentar las ventas de "${activeProfile.product}".`)}
                     className="px-4 py-2.5 bg-brand-neutral hover:bg-brand-soft/20 text-brand-primary font-bold text-xs rounded-xl border border-brand-soft/25 transition-all text-left"
                   >
                     ✍️ Generar Copy de Instagram
                   </button>
                   <button 
                     onClick={() => handleSuggest(`Redactar un correo electrónico de Email Marketing persuasivo enfocado en los beneficios del estilo de vida de "${activeProfile.name}" y su afinidad por "${activeProfile.product}".`)}
                     className="px-4 py-2.5 bg-brand-neutral hover:bg-brand-soft/20 text-brand-primary font-bold text-xs rounded-xl border border-brand-soft/25 transition-all text-left"
                   >
                     ✉️ Redactar Email Marketing
                   </button>
                   <button 
                     onClick={() => handleSuggest(`¿Qué argumentos de venta específicos podemos emplear basados en el estado civil: "${activeProfile.demographics.civil}" de este grupo?`)}
                     className="px-4 py-2.5 bg-brand-neutral hover:bg-brand-soft/20 text-brand-primary font-bold text-xs rounded-xl border border-brand-soft/25 transition-all text-left"
                   >
                     💡 Argumentos de Venta
                   </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* AI Chat Prompting Section */}
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="text-center space-y-2">
           <h3 className="text-2xl font-display font-bold text-brand-primary tracking-tight flex items-center justify-center gap-2">
             <BrainCircuit className="w-6 h-6" /> Consultor de Estrategia AI
           </h3>
           <p className="text-xs text-text-muted max-w-lg mx-auto">
             Interrogue a la inteligencia artificial mediante lenguaje natural para diseñar estrategias cruzadas de marketing en base a estos 3 perfiles de clientes.
           </p>
        </div>

        <div className="bg-white p-3 rounded-[2.5rem] shadow-2xl shadow-brand-primary/5 border border-gray-150 flex items-center gap-2">
           <div className="pl-6 text-brand-primary">
             <BrainCircuit className="w-7 h-7" />
           </div>
           <input 
             type="text" 
             value={prompt}
             onChange={(e) => setPrompt(e.target.value)}
             placeholder="Ej. Redactar copy convincente para el segmento Dinámico..."
             className="flex-1 bg-transparent border-none outline-none py-6 px-4 text-text-main font-bold text-base placeholder:text-text-muted/40"
             onKeyDown={(e) => e.key === 'Enter' && generateInsight()}
           />
           <button 
             onClick={() => generateInsight()}
             disabled={loading}
             className="bg-brand-primary text-white hover:bg-[#72153F] transition-all px-10 py-5 rounded-[1.8rem] font-bold flex items-center gap-3 disabled:opacity-50 shadow-lg shadow-brand-primary/20 shrink-0"
           >
             {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
             Generar Estrategia
           </button>
        </div>

        <AnimatePresence mode="wait">
          {insight && (
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-white p-12 rounded-[3.5rem] shadow-sm border border-gray-55 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-12 opacity-[0.03]">
                <BarChart3 className="w-80 h-80 text-brand-primary" />
              </div>
              
              <div className="relative z-10 markdown-body prose-headings:text-brand-primary prose-a:text-brand-secondary prose-headings:font-display prose-headings:tracking-tight prose-headings:font-bold prose-p:text-text-muted prose-p:leading-relaxed prose-li:text-text-muted">
                <ReactMarkdown>{insight}</ReactMarkdown>
              </div>
            </motion.div>
          )}

          {loading && !insight && (
            <div className="flex flex-col items-center justify-center p-20 space-y-4 bg-white/50 rounded-[3rem] border border-dashed border-gray-200">
              <Loader2 className="w-12 h-12 text-brand-primary animate-spin" />
              <p className="text-text-muted font-mono animate-pulse uppercase tracking-widest text-xs">Simulando conversiones y redactando propuesta...</p>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation Buttons */}
      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 flex gap-4 bg-white/80 backdrop-blur-md p-4 rounded-[2rem] border border-gray-100 shadow-2xl">
         <button 
           onClick={onBack}
           className="flex items-center gap-4 px-10 py-4 rounded-2xl font-bold bg-brand-neutral text-brand-primary hover:bg-brand-soft/20 transition-all shadow-xl shadow-black/5"
         >
           <ArrowLeft className="w-5 h-5" />
           Volver a Analítica
         </button>
      </div>
    </motion.div>
  );
}
