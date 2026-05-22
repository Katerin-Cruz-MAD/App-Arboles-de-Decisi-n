export default function Header() {
  return (
    <header id="header" className="h-40 flex items-end justify-between px-10 pb-8 sticky top-0 z-40 bg-brand-neutral/80 backdrop-blur-md">
      <div className="space-y-1">
        <p className="text-text-muted font-medium tracking-wide">Panel de Resumen Ejecutivo</p>
        <h2 className="text-5xl font-bold text-brand-primary tracking-tighter font-display leading-tight">
          Analítica de Negocios
        </h2>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex gap-4">
          <div className="bg-white px-5 py-3 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-success animate-pulse"></span>
            <span className="text-sm font-bold text-text-main">Motor en Vivo: Activo</span>
          </div>
          <button className="bg-brand-primary hover:bg-brand-secondary text-white px-8 py-3 rounded-2xl font-bold text-sm shadow-xl shadow-brand-primary/20 transition-all hover:-translate-y-0.5 active:scale-95">
            Descargar Reporte de Insights
          </button>
        </div>
      </div>
    </header>
  );
}
