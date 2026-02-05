"use client";

import { useEffect, useState } from "react";
import Link from "next/link"; 
import Image from "next/image"; 
import {
  Users,
  ArrowRight,
  Zap,
  TrendingUp,
  LayoutGrid,
  Settings,
  Bell,
  Search,
  RefreshCw // Novo ícone para o botão de atualizar
} from "lucide-react";

interface Campanha {
  id: string;
  nome: string;
  status: string;
  investimento: number;
  leads: number;
  alcance: number;
}

export default function Dashboard() {
  const [campanhas, setCampanhas] = useState<Campanha[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false); // Estado para o botão girar
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  // Função que busca os dados
  async function fetchData() {
    try {
      setUpdating(true); // Começa a girar o ícone
      await fetch("/api/sync"); // Bate no Facebook
      const res = await fetch("/api/campanhas"); // Bate no Banco
      const data = await res.json();
      setCampanhas(data);
      setLastUpdate(new Date()); // Atualiza a hora da última checagem
    } catch (error) {
      console.error("Erro", error);
    } finally {
      setLoading(false);
      setUpdating(false); // Para de girar
    }
  }

  useEffect(() => {
    fetchData(); // 1. Busca assim que abre a tela

    // 2. CONFIGURAÇÃO DO AUTO-REFRESH (A cada 5 minutos = 300000ms)
    const intervalo = setInterval(() => {
      fetchData();
    }, 300000);

    return () => clearInterval(intervalo); // Limpa o timer se sair da página
  }, []);

  // Totais
  const totalInvestido = campanhas.reduce((acc, c) => acc + c.investimento, 0);
  const totalLeads = campanhas.reduce((acc, c) => acc + c.leads, 0);

  // Top 3 Campanhas
  const topCampanhas = [...campanhas]
    .filter((c) => c.leads > 0)
    .sort((a, b) => b.leads - a.leads)
    .slice(0, 3);

  const menuItems = [
    { icon: LayoutGrid, path: "/", active: true, label: "Dashboard" }, 
    { icon: TrendingUp, path: "/analytics", active: false, label: "Analytics" },
    { icon: Users, path: "/clientes", active: false, label: "Clientes" },
    { icon: Settings, path: "/configuracoes", active: false, label: "Ajustes" },
  ];

  if (loading)
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <Zap className="animate-bounce mr-2 text-blue-500" /> Carregando Primus AI...
      </div>
    );

  return (
    <div className="min-h-screen bg-black text-white font-sans flex overflow-hidden">
      {/* SIDEBAR */}
      <aside className="w-20 bg-[#0A0A0A] border-r border-gray-800 flex flex-col items-center py-6 gap-8 hidden md:flex z-50">
        <div className="mb-4 flex items-center justify-center h-12 w-full">
           <Image 
             src="/primus-logo.png" 
             alt="Primus Bank" 
             width={50} 
             height={50} 
             className="object-contain" 
           />
        </div>

        <nav className="flex flex-col gap-4 w-full px-2">
          {menuItems.map((item, index) => (
            <Link href={item.path} key={index} className="group flex justify-center">
               <div className={`p-3 rounded-xl transition-all duration-300 group-hover:bg-blue-500/10 relative ${
                  item.active 
                    ? "text-blue-400 bg-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.4)]" 
                    : "text-gray-500 group-hover:text-blue-300"
               }`}>
                <item.icon size={24} />
                {item.active && <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-blue-400 rounded-l-full translate-x-[18px]"></div>}
               </div>
            </Link>
          ))}
        </nav>
      </aside>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="flex-1 p-8 overflow-y-auto relative">
        <div className="fixed top-0 left-0 w-full h-full bg-gradient-to-br from-blue-900/10 to-black -z-10 pointer-events-none"></div>

        {/* Header */}
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <div className="flex items-center gap-2 mt-1">
              <p className="text-gray-500 text-sm">Bem-vindo de volta, Eduardo</p>
              <span className="text-xs text-gray-700">•</span>
              <p className="text-xs text-gray-600">
                Atualizado às {lastUpdate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            
            {/* BOTÃO DE ATUALIZAR MANUAL */}
            <button 
              onClick={fetchData} 
              disabled={updating}
              className="bg-[#111111] px-4 py-2 rounded-full border border-gray-800 hover:border-blue-500/50 hover:bg-blue-900/10 transition flex items-center gap-2 text-sm text-gray-400 hover:text-white group"
            >
              <RefreshCw size={16} className={`transition-all ${updating ? "animate-spin text-blue-500" : "group-hover:rotate-180"}`} />
              {updating ? "Sincronizando..." : "Atualizar"}
            </button>

            <div className="bg-[#111111] flex items-center px-4 py-2 rounded-full border border-gray-800 w-64 transition-all focus-within:border-blue-500/50 focus-within:bg-blue-900/10">
              <Search size={18} className="text-gray-500 mr-3" />
              <input
                type="text"
                placeholder="Buscar campanha..."
                className="bg-transparent border-none focus:outline-none text-sm w-full placeholder-gray-600"
              />
            </div>
            
            <button className="relative bg-[#111111] p-3 rounded-full border border-gray-800 hover:bg-gray-800 transition">
              <Bell size={20} className="text-gray-400" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
            </button>
            
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center border-2 border-[#111111] shadow-lg cursor-pointer hover:scale-105 transition">
               <span className="font-bold text-sm">EP</span>
            </div>
          </div>
        </header>

        {/* RESTANTE DO CÓDIGO (Grid, Cards, Tabela) - MANTIVE IGUAL */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* BLOCO ESQUERDA: Overview */}
          <div className="lg:col-span-1 bg-[#0A0A0A] rounded-[2rem] p-6 border border-gray-800/60 flex flex-col justify-between relative overflow-hidden group hover:border-gray-700 transition-all">
            <div className="z-10 relative">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h3 className="text-gray-400 font-medium text-sm">
                    Investimento Total
                  </h3>
                  <p className="text-4xl font-extrabold mt-2 tracking-tight">
                    {new Intl.NumberFormat("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    }).format(totalInvestido)}
                  </p>
                </div>
                <div className="bg-green-500/10 p-3 rounded-xl border border-green-500/20">
                  <TrendingUp size={24} className="text-green-400" />
                </div>
              </div>

              <div className="space-y-3">
                <div className="bg-[#111111] p-4 rounded-2xl flex justify-between items-center border border-gray-800/50">
                  <span className="text-gray-400 text-sm flex items-center gap-2"><Users size={16} className="text-gray-600"/> Total Leads</span>
                  <span className="text-xl font-bold text-white">
                    {totalLeads}
                  </span>
                </div>
                <div className="bg-[#111111] p-4 rounded-2xl flex justify-between items-center border border-gray-800/50">
                  <span className="text-gray-400 text-sm">Alcance Total</span>
                  <span className="text-xl font-bold text-blue-400">
                    {campanhas
                      .reduce((acc, c) => acc + c.alcance, 0)
                      .toLocaleString("pt-BR")}
                  </span>
                </div>
              </div>
            </div>

             <div className="absolute bottom-0 left-0 w-full h-40 opacity-30 pointer-events-none mix-blend-screen group-hover:opacity-50 transition-opacity duration-500">
                 <svg viewBox="0 0 100 50" preserveAspectRatio="none" className="w-full h-full filter blur-[1px]">
                   <defs>
                     <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="0%">
                       <stop offset="0%" stopColor="#3B82F6" stopOpacity="0" />
                       <stop offset="50%" stopColor="#3B82F6" stopOpacity="1" />
                       <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
                     </linearGradient>
                   </defs>
                   <path d="M0 40 C 20 30, 40 10, 60 25 S 80 40, 100 20" stroke="url(#grad1)" strokeWidth="2" fill="none" vectorEffect="non-scaling-stroke" />
                 </svg>
              </div>
          </div>

          {/* BLOCO CENTRAL: AI ASSISTANT */}
          <div className="lg:col-span-2 bg-gradient-to-br from-[#0A0A0A] via-blue-950/40 to-black rounded-[2rem] p-8 border border-blue-900/30 relative overflow-hidden flex flex-col justify-center items-center text-center z-0 hover:border-blue-800/50 transition-all group">
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/30 rounded-full blur-[100px] opacity-50 animate-pulse-slow pointer-events-none group-hover:bg-blue-500/40 transition-all"></div>
            
            <div className="relative z-10">
              <div className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-600/10 border border-blue-500/30 text-blue-300 text-sm font-medium shadow-[0_0_20px_rgba(59,130,246,0.2)]">
                <Zap size={16} className="text-blue-400" /> Primus AI Assistant
              </div>
              <h2 className="text-4xl font-extrabold mb-4 bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">Análise em Tempo Real</h2>
              <p className="text-blue-100/70 max-w-lg mx-auto mb-8 leading-relaxed">
                Seu CPA médio é de{" "}
                <strong className="text-white bg-blue-600/20 px-2 py-0.5 rounded border border-blue-500/30">
                  {totalLeads > 0
                    ? new Intl.NumberFormat("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      }).format(totalInvestido / totalLeads)
                    : "R$ 0,00"}
                </strong>
                . A campanha "{topCampanhas[0]?.nome || "..."}" está liderando
                com {topCampanhas[0]?.leads || 0} conversões.
              </p>
              <button className="bg-white text-blue-950 px-8 py-4 rounded-full font-bold hover:bg-blue-50 hover:scale-105 transition-all shadow-[0_0_25px_rgba(255,255,255,0.2)] flex items-center gap-2">
                Ver Detalhes da IA <ArrowRight size={18}/>
              </button>
            </div>
          </div>
        </div>

        {/* PARTE INFERIOR */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* BLOCO ESQUERDA: Melhores Campanhas */}
          <div className="lg:col-span-1 bg-[#0A0A0A] rounded-[2rem] p-6 border border-gray-800/60 flex flex-col h-[450px]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-lg">Top Campanhas</h3>
              <button className="text-gray-500 hover:text-white transition bg-[#111111] p-2 rounded-full">
                <ArrowRight size={18} />
              </button>
            </div>

            <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
              {topCampanhas.map((c, i) => (
                <div
                  key={c.id}
                  className="bg-[#111111]/50 p-4 rounded-2xl flex items-center justify-between border border-gray-800/50 hover:border-gray-700 hover:bg-[#111111] transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-black ${i === 0 ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'bg-[#111111] border border-gray-800 text-blue-400'}`}>
                      #{i + 1}
                    </div>
                    <div className="overflow-hidden">
                      <p
                        className="text-sm font-bold truncate w-36 text-gray-200 group-hover:text-white transition"
                        title={c.nome}
                      >
                        {c.nome}
                      </p>
                      <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                        <Users size={12}/> {c.leads} Leads
                      </p>
                    </div>
                  </div>
                  <div className="text-right bg-[#0A0A0A] px-3 py-2 rounded-lg border border-gray-800 group-hover:border-green-900/50 transition">
                    <span className="text-sm font-bold text-green-400 block">
                      {new Intl.NumberFormat("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      }).format(c.investimento / c.leads)}
                    </span>
                    <span className="text-[10px] text-gray-600 uppercase tracking-wider">
                      por lead
                    </span>
                  </div>
                </div>
              ))}
              {topCampanhas.length === 0 && (
                <div className="h-full flex items-center justify-center text-gray-500 text-sm">
                  Nenhuma campanha com leads ainda.
                </div>
              )}
            </div>
          </div>

          {/* BLOCO DIREITA: Tabela Completa */}
          <div className="lg:col-span-2 bg-[#0A0A0A] rounded-[2rem] p-6 border border-gray-800/60 flex flex-col h-[450px]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-lg">Todas as Campanhas</h3>
              <span className="text-xs text-gray-500 bg-[#111111] px-3 py-1.5 rounded-full border border-gray-800 font-medium">
                {campanhas.length} Total
              </span>
            </div>

            <div className="overflow-x-auto flex-1 custom-scrollbar">
              <table className="w-full border-separate border-spacing-y-2">
                <thead>
                  <tr className="text-left text-gray-500 text-xs uppercase tracking-wider">
                    <th className="pb-4 pl-4 font-medium">Nome</th>
                    <th className="pb-4 font-medium">Status</th>
                    <th className="pb-4 font-medium">Investimento</th>
                    <th className="pb-4 text-center font-medium">Leads</th>
                    <th className="pb-4 text-right pr-4 font-medium">
                      Custo / Res.
                    </th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {campanhas.map((c) => (
                    <tr
                      key={c.id}
                      className="bg-[#111111]/30 hover:bg-[#111111] transition-all group rounded-xl"
                    >
                      <td
                        className="py-4 pl-4 font-medium text-gray-300 group-hover:text-white transition max-w-[220px] truncate rounded-l-xl border-y border-l border-transparent group-hover:border-gray-800"
                        title={c.nome}
                      >
                        {c.nome}
                      </td>
                      <td className="py-4 border-y border-transparent group-hover:border-gray-800">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider ${
                            c.status === "ACTIVE"
                              ? "bg-green-500/10 text-green-400 border-green-500/20 shadow-[0_0_10px_rgba(34,197,94,0.1)]"
                              : "bg-gray-800/50 text-gray-400 border-gray-700"
                          }`}
                        >
                          {c.status === "ACTIVE" ? "ATIVO" : c.status === "PAUSED" ? "PAUSADO" : c.status}
                        </span>
                      </td>
                      <td className="py-4 text-gray-400 border-y border-transparent group-hover:border-gray-800 font-medium">
                        {new Intl.NumberFormat("pt-BR", {
                          style: "currency",
                          currency: "BRL",
                        }).format(c.investimento)}
                      </td>
                      <td className="py-4 text-center border-y border-transparent group-hover:border-gray-800">
                        {c.leads > 0 ? (
                          <span className="font-bold text-white bg-blue-600/20 px-2.5 py-1 rounded-lg border border-blue-600/30 inline-block min-w-[30px]">
                            {c.leads}
                          </span>
                        ) : (
                          <span className="text-gray-600 font-medium">-</span>
                        )}
                      </td>
                      <td className="py-4 text-right pr-4 rounded-r-xl border-y border-r border-transparent group-hover:border-gray-800">
                        {c.leads > 0 ? (
                          <span className="text-blue-400 font-bold">
                            {new Intl.NumberFormat("pt-BR", {
                              style: "currency",
                              currency: "BRL",
                            }).format(c.investimento / c.leads)}
                          </span>
                        ) : (
                          <span className="text-gray-600 text-xs bg-gray-800/50 px-2 py-1 rounded">N/A</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

       <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #0A0A0A;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #1f2937;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #374151;
        }
      `}</style>
    </div>
  );
}