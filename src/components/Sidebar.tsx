import { LayoutDashboard, TreePine, Lightbulb, BarChart3, Settings, LogOut, Sparkles, Edit3, Upload, BrainCircuit } from 'lucide-react';
import { motion } from 'motion/react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const menuItems = [
    { id: 'context', label: '1. Definir Contexto', icon: Edit3 },
    { id: 'exports', label: '2. Cargar Datos', icon: Upload },
    { id: 'tree', label: '3. Árboles de Decisión', icon: TreePine },
    { id: 'dashboard', label: '4. Vista de Modelo', icon: LayoutDashboard },
    { id: 'analytics', label: '5. Analítica', icon: BarChart3 },
    { id: 'insights', label: '6. Generar Perfiles', icon: Sparkles },
  ];

  return (
    <div id="sidebar" className="w-64 h-screen bg-brand-primary shadow-2xl flex flex-col justify-between py-8 px-6 text-white shrink-0 fixed left-0 top-0 z-50">
      <div className="space-y-10">
        <div>
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-brand-secondary rounded-lg flex items-center justify-center font-bold text-xl shadow-lg">
              A
            </div>
            <h1 className="text-lg font-bold tracking-tight font-display">ANALYTICA ML</h1>
          </div>
          
          <nav className="space-y-4">
            {menuItems.map((item) => (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-white/10 shadow-inner'
                    : 'opacity-60 hover:bg-white/5 hover:opacity-100'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium text-sm">{item.label}</span>
                {activeTab === item.id && (
                  <motion.div
                    layoutId="active-dot"
                    className="ml-auto w-1.5 h-1.5 bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,0.8)]"
                  />
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="bg-brand-secondary p-5 rounded-2xl shadow-lg border border-brand-complementary/30">
          <p className="text-[10px] uppercase tracking-widest opacity-80 mb-2 font-bold font-mono">Precisión Actual</p>
          <p className="text-3xl font-display font-bold">98.4%</p>
          <div className="w-full bg-white/20 h-1.5 rounded-full mt-3 overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: '98.4%' }}
              className="bg-success h-full"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 opacity-90 border-t border-white/10 pt-6 group cursor-pointer hover:opacity-100 transition-opacity">
        <div className="w-10 h-10 rounded-xl bg-brand-soft border border-white/20 overflow-hidden shadow-sm">
          <img 
             src="https://picsum.photos/seed/doc/100/100" 
             alt="User" 
             className="w-full h-full object-cover"
             referrerPolicy="no-referrer"
          />
        </div>
        <div>
          <p className="text-sm font-bold leading-none mb-1">Dr. Julian Rossi</p>
          <p className="text-[10px] opacity-70 font-mono">Científico de Datos Principal</p>
        </div>
      </div>
    </div>
  );
}
