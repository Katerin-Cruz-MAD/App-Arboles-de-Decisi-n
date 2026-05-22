/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import DecisionTree from './components/DecisionTree';
import Analytics from './components/Analytics';
import Insights from './components/Insights';
import BusinessContext from './components/BusinessContext';
import Exports from './components/Exports';
import { AnimatePresence, motion } from 'motion/react';

export interface BusinessData {
  description: string;
  objectives: { title: string; desc: string; metric: string }[];
  kpis: { label: string; value: string }[];
}

export default function App() {
  const [activeTab, setActiveTab] = useState('context');
  const [businessData, setBusinessData] = useState<BusinessData>(() => {
    const saved = localStorage.getItem('analytica_context');
    return saved ? JSON.parse(saved) : {
      description: "Estudio de mercado para predecir las preferencias de desayuno (Avena, Barrita o Cereales) en consumidores basándonos en edad, estado civil y actividad física.",
      objectives: [
        { title: "Perfil Adulto Mayor", desc: "Determinar por qué el grupo 46-60 elige mayoritariamente Avena.", metric: "Confianza: 56%" },
        { title: "Segmento Soltero", desc: "Optimizar la oferta de Barritas para jóvenes activos solteros.", metric: "F1-Score: 0.73" },
        { title: "Reducción de Sesgo", desc: "Ajustar el modelo rpart para generalizar mejor en 'cerealtest'.", metric: "CP: 0.010" }
      ],
      kpis: [
        { label: "Error Relativo", value: "0.67" },
        { label: "X-Error", value: "0.73" },
        { label: "Registros", value: "880" },
        { label: "Algoritmo", value: "rpart" }
      ]
    };
  });

  const [dataset, setDataset] = useState<any[]>([]);

  useEffect(() => {
    localStorage.setItem('analytica_context', JSON.stringify(businessData));
  }, [businessData]);

  const tabs = ['context', 'exports', 'tree', 'dashboard', 'analytics', 'insights'];

  const handleNext = () => {
    const currentIndex = tabs.indexOf(activeTab);
    if (currentIndex < tabs.length - 1) {
      setActiveTab(tabs[currentIndex + 1]);
    }
  };

  const handleBack = () => {
    const currentIndex = tabs.indexOf(activeTab);
    if (currentIndex > 0) {
      setActiveTab(tabs[currentIndex - 1]);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'context':
        return <BusinessContext key="context" data={businessData} onUpdate={setBusinessData} onNext={handleNext} />;
      case 'dashboard':
        return <Dashboard key="dashboard" dataset={dataset} onNext={handleNext} onBack={handleBack} />;
      case 'tree':
        return <DecisionTree key="tree" dataset={dataset} onNext={handleNext} onBack={handleBack} />;
      case 'analytics':
        return <Analytics key="analytics" dataset={dataset} onNext={handleNext} onBack={handleBack} />;
      case 'insights':
        return <Insights key="insights" context={businessData.description} onBack={handleBack} />;
      case 'exports':
        return <Exports key="exports" onDataUpload={setDataset} onNext={handleNext} />;
      default:
        return <BusinessContext key="context" data={businessData} onUpdate={setBusinessData} onNext={handleNext} />;
    }
  };

  return (
    <div id="app-root" className="min-h-screen flex bg-brand-neutral">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 ml-64 min-h-screen flex flex-col">
        <Header />
        
        <div id="main-content" className="flex-1 overflow-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
