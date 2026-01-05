import React, { useState, useMemo, useEffect } from 'react';
import { Search, MapPin, Activity, Heart, Building2, Package, Info, CheckCircle2, Clock, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import { baseDeDadosRaw, REMUME_TYPES, UNIDADES_VERIFICADAS } from './data/mockData';
import { RawData } from './types';

const CATEGORY_COLORS: Record<string, string> = {
  'Diabetes': 'bg-orange-100 text-orange-800 border-orange-200',
  'Hipertensão': 'bg-blue-100 text-blue-800 border-blue-200',
  'Antibiótico': 'bg-purple-100 text-purple-800 border-purple-200',
  'Dor/Febre': 'bg-red-100 text-red-800 border-red-200',
  'Vitamina': 'bg-emerald-100 text-emerald-800 border-emerald-200',
  'Respiratório': 'bg-cyan-100 text-cyan-800 border-cyan-200',
  'Estômago': 'bg-yellow-100 text-yellow-800 border-yellow-200',
  'Coração': 'bg-rose-100 text-rose-800 border-rose-200',
  'Insumo': 'bg-slate-100 text-slate-800 border-slate-200',
  'Geral': 'bg-slate-50 text-slate-600 border-slate-100'
};

const App: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedUnit, setSelectedUnit] = useState<string>('TODAS');
  const [expandedMed, setExpandedMed] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('eudigo_favorites_v15');
    return saved ? JSON.parse(saved) : [];
  });

  // Mantemos o timestamp mais recente dos relatórios sincronizados
  const lastUpdate = "16/12/2025 às 09:36:31";

  const unitList = useMemo(() => {
    const units = new Set(baseDeDadosRaw.map(d => d.uni.trim()));
    return ['TODAS', ...Array.from(units).sort()];
  }, []);

  const { results, consolidatedBalance, activeUnitsCount } = useMemo(() => {
    const aggregation = new Map<string, { quantity: number; category: string; unitsBreakdown: { name: string; q: number }[] }>();
    let totalQ = 0;
    const unitsInFilter = new Set<string>();

    baseDeDadosRaw.forEach((item: RawData) => {
      const medName = item.med.trim();
      const unitName = item.uni.trim();
      const category = item.cat || 'Geral';

      const unitMatch = selectedUnit === 'TODAS' || unitName === selectedUnit;
      const searchMatch = !searchQuery || medName.toLowerCase().includes(searchQuery.toLowerCase());

      if (unitMatch && searchMatch) {
        totalQ += item.q;
        unitsInFilter.add(unitName);

        const current = aggregation.get(medName) || { quantity: 0, category, unitsBreakdown: [] };
        current.quantity += item.q;
        current.unitsBreakdown.push({ name: unitName, q: item.q });
        aggregation.set(medName, current);
      }
    });

    return { 
      results: Array.from(aggregation.entries())
        .map(([name, data]) => ({ name, ...data }))
        .sort((a, b) => a.name.localeCompare(b.name)), 
      consolidatedBalance: totalQ,
      activeUnitsCount: unitsInFilter.size
    };
  }, [selectedUnit, searchQuery]);

  const toggleFav = (name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites(prev => 
      prev.includes(name) ? prev.filter(f => f !== name) : [...prev, name]
    );
  };

  useEffect(() => {
    localStorage.setItem('eudigo_favorites_v15', JSON.stringify(favorites));
  }, [favorites]);

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex flex-col font-sans selection:bg-blue-100">
      <header className="bg-[#002B5B] text-white shadow-xl sticky top-0 z-40 border-b-4 border-blue-600">
        <div className="max-w-5xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <Activity size={28} className="text-blue-400" />
              <h1 className="text-xl md:text-2xl font-black tracking-tighter uppercase italic">Transparência Registro</h1>
            </div>
            <div className="hidden md:flex flex-col items-end">
               <div className="bg-emerald-500/20 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 border border-emerald-500/30">
                  <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
                  G-MUS ATUALIZADO
               </div>
               <span className="text-[9px] text-blue-300 mt-1 flex items-center gap-1 font-medium">
                 <Clock size={10} /> Sincronização em Lote: {lastUpdate}
               </span>
            </div>
          </div>

          <div className="relative group">
            <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400">
              <Search size={24} />
            </div>
            <input 
              type="text" 
              placeholder="Pesquisar medicamento ou insumo..."
              className="w-full bg-white text-slate-900 rounded-2xl py-5 pl-16 pr-8 text-lg font-bold shadow-lg border-none focus:ring-4 focus:ring-blue-500/30 transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </header>

      <main className="flex-grow max-w-5xl w-full mx-auto px-4 py-6">
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 md:col-span-1">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
              <MapPin size={12} className="text-blue-500" /> Unidade de Atendimento
            </label>
            <select 
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-800 outline-none focus:border-blue-500 appearance-none cursor-pointer"
              value={selectedUnit}
              onChange={(e) => setSelectedUnit(e.target.value)}
            >
              {unitList.map(name => (
                <option key={name} value={name}>{name === 'TODAS' ? '🔍 Rede Municipal Completa' : name}</option>
              ))}
            </select>
            <div className="mt-4 flex flex-col gap-2">
              <div className="flex items-center justify-between text-[10px] text-slate-500 font-bold uppercase tracking-tight">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div> Verificado
                </div>
                <span className="bg-emerald-100 text-emerald-700 px-2 rounded-md">{UNIDADES_VERIFICADAS.length} Unid.</span>
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-500 font-bold uppercase tracking-tight opacity-50">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-blue-300"></div> Estimado
                </div>
                <span className="bg-blue-50 text-blue-700 px-2 rounded-md">{unitList.length - 1 - UNIDADES_VERIFICADAS.length} Unid.</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-2">
            <div className={`p-8 rounded-3xl shadow-md border-2 h-full flex flex-col justify-center relative overflow-hidden transition-all duration-500 ${
              selectedUnit === 'TODAS' ? 'bg-blue-900 text-white' : 'bg-white text-slate-900 border-blue-100'
            }`}>
               <div className="relative z-10">
                 <h2 className="text-6xl font-black tabular-nums tracking-tighter">
                   {consolidatedBalance.toLocaleString('pt-BR')}
                 </h2>
                 <p className="font-bold text-sm uppercase tracking-widest opacity-70">
                   Saldo total em estoque {selectedUnit === 'TODAS' ? 'na rede' : `na ${selectedUnit}`}
                 </p>
               </div>
               <Activity className="absolute -right-8 -bottom-8 opacity-5" size={200} />
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 mb-8 flex items-start gap-4 shadow-sm">
          <Info size={24} className="text-blue-500 shrink-0" />
          <div className="flex-grow">
            <h4 className="text-slate-800 font-bold text-sm mb-1 uppercase tracking-tight">Status da Sincronização</h4>
            <p className="text-xs leading-relaxed text-slate-500">
              {UNIDADES_VERIFICADAS.length} unidades (UBS Centro, Registro B, Vila Nova, UPA, Agrocha, Vila São Francisco, Votupoca e Xangrilá) estão com dados 100% fiéis aos relatórios físicos. Os demais postos exibem estimativas baseadas na média histórica.
            </p>
          </div>
          <div className="flex -space-x-2">
            {UNIDADES_VERIFICADAS.slice(0, 5).map(u => (
              <div key={u} title={`Verificado: ${u}`} className="w-8 h-8 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-white">
                <CheckCircle2 size={14} />
              </div>
            ))}
            {UNIDADES_VERIFICADAS.length > 5 && (
               <div className="w-8 h-8 rounded-full bg-emerald-600 border-2 border-white flex items-center justify-center text-white text-[8px] font-bold">
                 +{UNIDADES_VERIFICADAS.length - 5}
               </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between px-4 mb-2">
             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Medicamento / Insumo</span>
             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Saldo Atual</span>
          </div>
          {results.map((item, idx) => {
            const isFav = favorites.includes(item.name);
            const isExpanded = expandedMed === item.name;
            const unitType = REMUME_TYPES[item.name] || 'Unid.';
            const catColor = CATEGORY_COLORS[item.category] || CATEGORY_COLORS['Geral'];

            return (
              <div 
                key={`${item.name}-${idx}`}
                className={`bg-white rounded-3xl overflow-hidden border transition-all cursor-pointer ${
                  isExpanded ? 'border-blue-500 shadow-xl ring-2 ring-blue-500/10' : 'border-slate-200 hover:border-blue-300 shadow-sm'
                }`}
                onClick={() => setExpandedMed(isExpanded ? null : item.name)}
              >
                <div className="p-6 flex items-center justify-between gap-4">
                  <div className="flex items-center space-x-4 flex-grow min-w-0">
                    <button 
                      onClick={(e) => toggleFav(item.name, e)}
                      className={`p-3 rounded-2xl transition-all shrink-0 ${
                        isFav ? 'bg-red-500 text-white' : 'bg-slate-50 text-slate-300'
                      }`}
                    >
                      <Heart size={20} fill={isFav ? "currentColor" : "none"} />
                    </button>
                    <div className="min-w-0">
                      <h3 className="text-sm md:text-base font-black text-slate-800 leading-tight truncate">
                        {item.name}
                      </h3>
                      <div className="flex items-center gap-2 mt-2">
                        <span className={`${catColor} px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider border`}>
                          {item.category}
                        </span>
                        <span className="text-[9px] font-bold text-slate-400 uppercase">
                          Disp. em {item.unitsBreakdown.filter(u => u.q > 0).length} locais
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end shrink-0">
                    <div className="flex items-baseline gap-1">
                      <span className={`text-2xl font-black tabular-nums ${item.quantity > 0 ? 'text-blue-800' : 'text-red-400'}`}>
                        {item.quantity.toLocaleString('pt-BR')}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">{unitType}</span>
                    </div>
                    {isExpanded ? <ChevronUp size={16} className="text-blue-500 mt-1" /> : <ChevronDown size={16} className="text-slate-300 mt-1" />}
                  </div>
                </div>

                {isExpanded && (
                  <div className="bg-slate-50 border-t border-slate-100 p-6 animate-in slide-in-from-top duration-300">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <MapPin size={12} className="text-blue-500" /> Disponibilidade por Farmácia
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {item.unitsBreakdown
                        .filter(u => u.q > 0)
                        .sort((a, b) => b.q - a.q)
                        .map(ub => (
                          <div key={ub.name} className="bg-white p-4 rounded-2xl border border-slate-200 flex justify-between items-center shadow-sm">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className={`w-2 h-2 rounded-full shrink-0 ${UNIDADES_VERIFICADAS.includes(ub.name) ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-blue-300 opacity-40'}`}></div>
                              <span className="text-[11px] font-bold text-slate-700 truncate">{ub.name}</span>
                            </div>
                            <span className={`text-sm font-black tabular-nums ${ub.q > 10 ? 'text-blue-700' : 'text-orange-600'}`}>
                              {ub.q.toLocaleString('pt-BR')}
                            </span>
                          </div>
                      ))}
                    </div>
                    <div className="mt-6 p-4 bg-blue-100/50 rounded-2xl flex items-center gap-3">
                       <AlertCircle size={16} className="text-blue-600 shrink-0" />
                       <p className="text-[9px] text-blue-800 font-bold uppercase tracking-tight">
                         Antes de se deslocar, confirme se possui a receita válida para o medicamento.
                       </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-12 px-4 mt-12">
        <div className="max-w-5xl mx-auto text-center">
           <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.4em] mb-4 italic">Registro/SP - Transparência Ativa</p>
           <div className="flex flex-wrap justify-center gap-x-8 gap-y-4 opacity-30 grayscale mb-8">
             <div className="font-black text-[10px] uppercase tracking-widest">Controle de Estoque</div>
             <div className="font-black text-[10px] uppercase tracking-widest">Logística Farmacêutica</div>
             <div className="font-black text-[10px] uppercase tracking-widest">Secretaria de Saúde</div>
           </div>
           <p className="text-slate-400 text-[9px] max-w-md mx-auto leading-relaxed">
             Portal atualizado por Marcia Riboski. Dados processados do sistema G-MUS para facilitar o acesso à informação pública.
           </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
