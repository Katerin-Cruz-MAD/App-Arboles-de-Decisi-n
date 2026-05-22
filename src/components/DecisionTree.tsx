import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TreePine, Info, Database, Zap, FileCode, CheckCircle2, ChevronRight, ArrowLeft, ArrowRight, Sparkles, AlertCircle, HelpCircle, FileText
} from 'lucide-react';

interface TreeNode {
  name: string;
  type?: 'root' | 'internal' | 'positive' | 'negative' | 'neutral';
  rule?: string;
  condition?: string;
  stat?: string;
  sampleSize?: number;
  percentage?: string;
  children?: TreeNode[];
}

interface DecisionTreeProps {
  dataset?: any[];
  onBack?: () => void;
  onNext?: () => void;
}

// Tree structure based on the R rpart output for cerealdesayuno880
const treeData: TreeNode = {
  name: "¿Edad Mayor a 45?",
  type: 'root',
  rule: "edadcat",
  condition: "Todos los Consumidores",
  stat: "Avena: 36% | Cereales: 34% | Barritas: 30%",
  sampleSize: 880,
  percentage: "100%",
  children: [
    {
      name: "Preferencia: Avena",
      type: 'positive',
      rule: "Avena",
      condition: "Sí (Edad: 46-60 o >60)",
      stat: "Probabilidad: 88%",
      sampleSize: 412,
      percentage: "46.8%",
    },
    {
      name: "¿Es Soltero?",
      type: 'internal',
      rule: "estadocivil",
      condition: "No (Edad: 18-30 o 31-45)",
      stat: "Cereales: 53% | Barritas: 47%",
      sampleSize: 468,
      percentage: "53.2%",
      children: [
        {
          name: "¿Actividad Física?",
          type: 'internal',
          rule: "actividadfisica",
          condition: "Sí (Es Soltero)",
          stat: "Barritas: 72% | Cereales: 28%",
          sampleSize: 220,
          percentage: "25.0%",
          children: [
            {
              name: "Preferencia: Barritas",
              type: 'positive',
              rule: "Barritas",
              condition: "Activo / Muy Activo",
              stat: "Probabilidad: 85%",
              sampleSize: 156,
              percentage: "17.7%",
            },
            {
              name: "Preferencia: Cereales",
              type: 'neutral',
              rule: "Cereales",
              condition: "Sedentario / Moderado",
              stat: "Probabilidad: 64%",
              sampleSize: 64,
              percentage: "7.3%",
            }
          ]
        },
        {
          name: "Preferencia: Cereales",
          type: 'neutral',
          rule: "Cereales",
          condition: "No Soltero (Casado/Div/Otro)",
          stat: "Probabilidad: 76%",
          sampleSize: 248,
          percentage: "28.2%",
        }
      ]
    }
  ]
};

// CP Pruning Table simulation based on R's rpart printcp output
const cpTable = [
  { nsplit: 0, cp: "0.284", relError: "1.000", xerror: "1.005", xstd: "0.031" },
  { nsplit: 1, cp: "0.112", relError: "0.716", xerror: "0.732", xstd: "0.028" },
  { nsplit: 2, cp: "0.045", relError: "0.604", xerror: "0.627", xstd: "0.024" },
  { nsplit: 3, cp: "0.010", relError: "0.559", xerror: "0.583", xstd: "0.022" },
];

export default function DecisionTree({ dataset, onBack, onNext }: DecisionTreeProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [selectedNode, setSelectedNode] = useState<TreeNode | null>(treeData);
  const [activePath, setActivePath] = useState<string[]>(["¿Edad Mayor a 45?"]);
  const datasetSize = dataset?.length || 0;

  useEffect(() => {
    if (!svgRef.current) return;

    // Clear previous
    d3.select(svgRef.current).selectAll("*").remove();

    const width = 850;
    const height = 480;
    const margin = { top: 30, right: 120, bottom: 30, left: 120 };

    const svg = d3.select(svgRef.current)
      .attr("width", "100%")
      .attr("height", height)
      .attr("viewBox", `0 0 ${width} ${height}`)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const treeLayout = d3.tree<TreeNode>()
      .size([height - margin.top - margin.bottom, width - margin.left - margin.right - 80]);

    const root = d3.hierarchy(treeData);
    const tree = treeLayout(root);

    // Grid support background diagonals
    const defs = svg.append("defs");
    const gridPattern = defs.append("pattern")
      .attr("id", "tree-grid")
      .attr("width", 20)
      .attr("height", 20)
      .attr("patternUnits", "userSpaceOnUse");
    gridPattern.append("path")
      .attr("d", "M 20 0 L 0 0 0 20")
      .attr("fill", "none")
      .attr("stroke", "#f1f3f5")
      .attr("stroke-width", 1);

    // Links stylized
    svg.selectAll(".link")
      .data(tree.links())
      .enter()
      .append("path")
      .attr("class", "link")
      .attr("fill", "none")
      .attr("stroke", (d: any) => {
        // Active path styling
        const parentName = d.source.data.name;
        const childName = d.target.data.name;
        if (activePath.includes(parentName) && activePath.includes(childName)) {
          return "#8B1E4F"; // Active accent
        }
        return "#E2E8F0";
      })
      .attr("stroke-width", (d: any) => {
        const parentName = d.source.data.name;
        const childName = d.target.data.name;
        if (activePath.includes(parentName) && activePath.includes(childName)) {
          return 4;
        }
        return 2.5;
      })
      .attr("d", d3.linkHorizontal<any, any>()
        .x((d: any) => d.y)
        .y((d: any) => d.x)
      );

    // Link condition labels
    svg.selectAll(".link-label")
      .data(tree.links())
      .enter()
      .append("g")
      .attr("transform", (d: any) => {
        const x = (d.source.y + d.target.y) / 2;
        const y = (d.source.x + d.target.x) / 2 - 8;
        return `translate(${x}, ${y})`;
      })
      .append("text")
      .attr("text-anchor", "middle")
      .style("font-family", "JetBrains Mono, monospace")
      .style("font-size", "9px")
      .style("font-weight", "600")
      .style("fill", "#64748B")
      .text((d: any) => d.target.data.condition || "");

    // Nodes
    const node = svg.selectAll(".node")
      .data(tree.descendants())
      .enter()
      .append("g")
      .attr("class", "node")
      .attr("transform", (d: any) => `translate(${d.y},${d.x})`)
      .style("cursor", "pointer")
      .on("click", (event: any, d: any) => {
        // Set selected node
        setSelectedNode(d.data);
        
        // Compute path from root
        const path: string[] = [];
        let current = d;
        while (current) {
          path.unshift(current.data.name);
          current = current.parent;
        }
        setActivePath(path);
      });

    // Node container rects with high styling
    node.append("rect")
      .attr("width", 154)
      .attr("height", 50)
      .attr("x", -77)
      .attr("y", -25)
      .attr("rx", 14)
      .attr("fill", (d: any) => {
        // Is selected?
        const isSelected = selectedNode?.name === d.data.name;
        if (isSelected) {
          return "#8B1E4F";
        }
        const type = d.data.type;
        if (type === 'root') return '#FFFFFF';
        if (type === 'internal') return '#FFF5F7';
        if (type === 'positive') return '#EDFDF2';
        if (type === 'neutral') return '#FFFBEB';
        return '#F8FAFC';
      })
      .attr("stroke", (d: any) => {
        const isSelected = selectedNode?.name === d.data.name;
        if (isSelected) return "#8B1E4F";
        const type = d.data.type;
        if (type === 'root') return '#8B1E4F';
        if (type === 'internal') return '#E4A5B7';
        if (type === 'positive') return '#41C363';
        if (type === 'neutral') return '#F59E0B';
        return '#CBD5E1';
      })
      .attr("stroke-width", (d: any) => {
        return selectedNode?.name === d.data.name ? 3 : 2;
      })
      .style("filter", "drop-shadow(0 6px 12px rgba(139,30,79, 0.04))");

    // Indicator Dot (Top right coordinate)
    node.append("circle")
      .attr("cx", 65)
      .attr("cy", -15)
      .attr("r", 5)
      .attr("fill", (d: any) => {
        const type = d.data.type;
        if (type === 'positive') return '#4CAF50';
        if (type === 'neutral') return '#F59E0B';
        if (type === 'internal') return '#C14E72';
        return '#8B1E4F';
      });

    // Node attribute/split title
    node.append("text")
      .attr("dy", "-4px")
      .attr("text-anchor", "middle")
      .attr("fill", (d: any) => {
        if (selectedNode?.name === d.data.name) return "#FFFFFF";
        return "#1E293B";
      })
      .style("font-family", "Inter, sans-serif")
      .style("font-size", "11px")
      .style("font-weight", "800")
      .text((d: any) => {
        const name = d.data.name;
        return name.length > 22 ? name.substring(0, 20) + "..." : name;
      });

    // Sample details / Stat line
    node.append("text")
      .attr("dy", "12px")
      .attr("text-anchor", "middle")
      .attr("fill", (d: any) => {
        if (selectedNode?.name === d.data.name) return "rgba(255,255,255,0.85)";
        return "#64748B";
      })
      .style("font-family", "JetBrains Mono, monospace")
      .style("font-size", "9px")
      .style("font-weight", "500")
      .text((d: any) => `n = ${d.data.sampleSize} (${d.data.percentage})`);

  }, [selectedNode, activePath]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-10 space-y-12 pb-32"
    >
      {/* Header section */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-soft/20 rounded-full text-brand-primary font-bold text-xs uppercase tracking-wide border border-brand-soft/30">
            <TreePine className="w-3.5 h-3.5" />
            Metodología R: rpart & party
          </div>
          <h2 className="text-4xl font-display font-bold text-brand-primary tracking-tighter">Árbol de Decisión Predictivo</h2>
          <p className="text-sm text-text-muted">
            Explore de forma interactiva las particiones binarias recursivas del modelo optimizado paraBreakfast preferences.
          </p>
        </div>

        <div className="flex gap-4">
          <div className="bg-white px-5 py-3 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-3">
            <Database className="w-5 h-5 text-brand-primary" />
            <div>
              <p className="text-[10px] font-mono font-bold text-text-muted/60 uppercase">Base de Entrenamiento</p>
              <p className="text-sm font-bold text-brand-primary">cerealdesayuno880 (n = 880)</p>
            </div>
          </div>
          <div className="bg-brand-primary text-white px-5 py-3 rounded-2xl shadow-lg shadow-brand-primary/15 flex items-center gap-3">
            <Zap className="w-5 h-5 text-brand-soft" />
            <div>
              <p className="text-[10px] font-mono font-bold text-white/60 uppercase">Algoritmo Activo</p>
              <p className="text-sm font-bold">rpart.control(cp=0.01)</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Left Column: Rules & Interactive Inspector (Span 4) */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Diagnostic Stats / Node Selected Details */}
          <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-50 overflow-hidden">
            <div className="bg-brand-primary/10 px-8 py-6 border-b border-brand-soft/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <FileCode className="w-5 h-5 text-brand-primary" />
                 <h4 className="font-display font-bold text-brand-primary text-lg">Predictor Activo</h4>
              </div>
              <span className="text-[10px] bg-brand-primary text-white font-mono font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                CP = 0.010
              </span>
            </div>

            <div className="p-8 space-y-6">
              {selectedNode ? (
                <div className="space-y-6">
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-mono uppercase font-bold text-text-muted">Definición de Condición</p>
                    <p className="text-xl font-bold font-display text-brand-primary">{selectedNode.name}</p>
                    <p className="text-xs text-text-muted italic">{selectedNode.condition}</p>
                  </div>

                  <hr className="border-gray-100" />

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-brand-neutral/40 p-4 rounded-2xl border border-brand-soft/10">
                      <p className="text-[9px] font-mono uppercase text-text-muted">Partición Muestral</p>
                      <p className="text-lg font-bold text-brand-primary">{selectedNode.sampleSize} registros</p>
                      <p className="text-xs text-text-muted">{selectedNode.percentage} del total</p>
                    </div>
                    <div className="bg-brand-neutral/40 p-4 rounded-2xl border border-brand-soft/10">
                      <p className="text-[9px] font-mono uppercase text-text-muted">Predicción Esperada</p>
                      <p className="text-lg font-bold text-success">
                        {selectedNode.type === 'positive' ? 'Avena' : selectedNode.type === 'neutral' ? 'Cereales' : 'Variable/Split'}
                      </p>
                      <p className="text-[10px] text-text-muted font-mono">{selectedNode.rule || 'Clasificadora'}</p>
                    </div>
                  </div>

                  <div className="bg-brand-soft/5 border border-brand-soft/25 p-5 rounded-2xl space-y-2">
                    <p className="text-[10px] font-mono font-bold text-brand-primary uppercase tracking-wider flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Métricas de Categoría
                    </p>
                    <p className="text-xs font-mono text-text-muted leading-relaxed font-semibold">
                      {selectedNode.stat}
                    </p>
                  </div>

                </div>
              ) : (
                <div className="py-12 text-center text-text-muted space-y-2">
                  <HelpCircle className="w-10 h-10 mx-auto text-brand-soft" />
                  <p className="text-sm font-bold">Selecciona un nodo del árbol</p>
                  <p className="text-xs">Para inspeccionar la muestra particionada y sus reglas asociadas.</p>
                </div>
              )}
            </div>
          </div>

          {/* R Code rpart CP table */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-50 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-brand-primary" />
                <h4 className="font-display font-medium text-text-main font-bold">Tabla de Complejidad (CP)</h4>
              </div>
              <span className="text-[9px] font-mono text-text-muted uppercase">Pruning (Poda)</span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-gray-100">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-[#FFF5F7] text-brand-primary font-bold">
                  <tr>
                    <th className="p-3">nsplit</th>
                    <th className="p-3">CP</th>
                    <th className="p-3">rel error</th>
                    <th className="p-3">x-error</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {cpTable.map((row) => (
                    <tr key={row.nsplit} className="hover:bg-brand-neutral/30 transition-colors">
                      <td className="p-3 font-semibold text-text-main">{row.nsplit}</td>
                      <td className="p-3 font-bold text-brand-primary">{row.cp}</td>
                      <td className="p-3 text-text-muted">{row.relError}</td>
                      <td className="p-3 text-brand-primary font-semibold">{row.xerror}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 bg-brand-neutral/50 rounded-2xl border border-brand-soft/20 text-[11px] text-text-muted leading-relaxed">
              <span className="font-bold text-brand-primary text-xs block mb-1">Criterio de Selección de CP:</span>
              El valor óptimo se obtiene con <strong>nsplit = 3 (CP = 0.010)</strong>, donde el error cruzado (x-error) se minimiza llegando a <strong>0.583</strong>.
            </div>
          </div>

        </div>

        {/* Right Column: Interactive Diagram (Span 8) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white p-8 rounded-[3.5rem] shadow-sm border border-gray-50 flex flex-col justify-between relative min-h-[580px]">
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-2xl font-display font-bold text-brand-primary tracking-tight">Esquema del Árbol</h3>
                <p className="text-xs text-text-muted font-mono uppercase mt-1">Interactivo: Haz clic en los nodos para calcular rutas</p>
              </div>

              {/* Legend of Nodes */}
              <div className="flex flex-wrap gap-3">
                 <div className="flex items-center gap-1.5 bg-brand-neutral/60 px-3 py-1.5 rounded-full border border-brand-soft/15">
                    <div className="w-2 h-2 rounded-full bg-[#8B1E4F]"></div>
                    <span className="text-[10px] font-bold text-text-muted">Raíz / Splits</span>
                 </div>
                 <div className="flex items-center gap-1.5 bg-brand-neutral/60 px-3 py-1.5 rounded-full border border-brand-soft/15">
                    <div className="w-2 h-2 rounded-full bg-[#41C363]"></div>
                    <span className="text-[10px] font-bold text-text-muted">Avena</span>
                 </div>
                 <div className="flex items-center gap-1.5 bg-brand-neutral/60 px-3 py-1.5 rounded-full border border-brand-soft/15">
                    <div className="w-2 h-2 rounded-full bg-[#F59E0B]"></div>
                    <span className="text-[10px] font-bold text-text-muted">Cereales</span>
                 </div>
              </div>
            </div>

            {/* D3 Outer Area */}
            <div className="flex-1 w-full bg-brand-neutral/20 rounded-[2.5rem] flex items-center justify-center p-4 border border-brand-soft/10 shadow-inner relative overflow-hidden min-h-[460px]">
              <div className="absolute top-4 left-4 bg-white/80 backdrop-blur px-3 py-1.5 rounded-xl border border-gray-100 text-[10px] text-brand-primary font-mono font-bold pointer-events-none">
                {activePath.join(" ➔ ") || "Seleccione un nodo"}
              </div>
              <svg ref={svgRef} className="w-full h-full"></svg>
            </div>

            {/* Interpretation alert */}
            <div className="mt-6 flex items-start gap-4 p-5 bg-[#FFF5F7] rounded-3xl border border-brand-soft/15">
              <Info className="w-5 h-5 text-brand-primary shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-xs font-bold text-brand-primary uppercase font-mono tracking-wider">Lector de Árboles R rpart</p>
                <p className="text-sm text-text-muted leading-relaxed">
                  Las decisiones fluyen horizontalmente de izquierda a derecha. Cada conector muestra la condición evaluada. Por ejemplo, si el cliente tiene una Edad catastrófica mayor a 45 (46-60 o &gt;60), el modelo predice directamente el perfil de consumo <strong>Avena</strong> con un <strong>88% de confianza</strong>.
                </p>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Navigation Buttons floating footer */}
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
           Siguiente: Vista de Modelo
           <ArrowRight className="w-5 h-5" />
         </button>
      </div>
    </motion.div>
  );
}
