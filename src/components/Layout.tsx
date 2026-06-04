import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Heart, Clock, Settings, Calendar, TrendingUp, FileImage } from 'lucide-react';
import { useAppStore } from '../store/appStore';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: 'dashboard' | 'history' | 'config' | 'evolution' | 'documents';
  setActiveTab: (tab: 'dashboard' | 'history' | 'config' | 'evolution' | 'documents') => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab }) => {
  const [time, setTime] = useState<Date>(new Date());
  const { userProfile } = useAppStore();

  // Relógio digital em tempo real no cabeçalho
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedDate = format(time, "eeee, d 'de' MMMM", { locale: ptBR });
  const formattedTime = format(time, "HH:mm");

  return (
    <div className="flex flex-col min-h-screen max-w-md mx-auto bg-brand-light shadow-2xl relative border-x border-gray-100">
      
      {/* Cabeçalho de Alta Visibilidade */}
      <header className="sticky top-0 bg-white border-b-2 border-gray-100 p-6 z-10 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Foto de Perfil do Paciente */}
            <div className="relative shrink-0">
              <img 
                src={userProfile?.photoUrl || '/dinair.png'} 
                alt={userProfile?.name || 'Paciente'} 
                className="w-12 h-12 rounded-full object-cover border-2 border-brand-green shadow-md"
              />
              <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-brand-green border-2 border-white rounded-full"></span>
            </div>
            <div className="flex flex-col min-w-0">
              <h1 className="text-base font-extrabold text-brand-dark m-0 leading-none tracking-tight truncate max-w-[130px]" title={userProfile?.name}>
                {userProfile?.name.split(' ')[0]}
              </h1>
              <p className="text-[11px] text-brand-green font-extrabold tracking-wider uppercase m-0 mt-1">Cuidar+ Ativo</p>
            </div>
          </div>
          
          {/* Relógio Digital Gigante */}
          <div className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-2xl shadow-sm">
            <Clock className="w-5 h-5 text-emerald-400" />
            <span className="text-base font-bold leading-none">{formattedTime}</span>
          </div>
        </div>

        {/* Data Corrente Extensa */}
        <div className="flex items-center gap-2 text-brand-dark/80 bg-gray-50 px-3 py-2 rounded-xl mt-1 border border-gray-100">
          <Calendar className="w-5 h-5 text-brand-dark/50" />
          <span className="text-sm font-semibold capitalize">{formattedDate}</span>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="flex-1 p-6 pb-28 overflow-y-auto">
        {children}
      </main>

      {/* Barra de Navegação Inferior de 5 Abas (Acessibilidade: Touch target >= 56px) */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t-4 border-gray-100 shadow-inner z-10 px-2 py-2 flex items-center justify-between gap-1">
        
        {/* Aba 1: Rotina */}
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex-1 flex flex-col items-center justify-center min-h-[56px] rounded-xl transition-all duration-150 ${
            activeTab === 'dashboard'
              ? 'bg-emerald-50 text-brand-green border-2 border-brand-green/15'
              : 'text-gray-500 hover:text-brand-dark border-2 border-transparent'
          }`}
          aria-label="Ir para Rotina Diária"
        >
          <Heart className="w-6 h-6" />
          <span className="text-[10px] font-extrabold mt-1">Rotina</span>
        </button>

        {/* Aba 2: Evolução */}
        <button
          onClick={() => setActiveTab('evolution')}
          className={`flex-1 flex flex-col items-center justify-center min-h-[56px] rounded-xl transition-all duration-150 ${
            activeTab === 'evolution'
              ? 'bg-emerald-50 text-brand-green border-2 border-brand-green/15'
              : 'text-gray-500 hover:text-brand-dark border-2 border-transparent'
          }`}
          aria-label="Ir para Gráfico de Evolução"
        >
          <TrendingUp className="w-6 h-6" />
          <span className="text-[10px] font-extrabold mt-1">Evolução</span>
        </button>

        {/* Aba 3: Exames */}
        <button
          onClick={() => setActiveTab('documents')}
          className={`flex-1 flex flex-col items-center justify-center min-h-[56px] rounded-xl transition-all duration-150 ${
            activeTab === 'documents'
              ? 'bg-emerald-50 text-brand-green border-2 border-brand-green/15'
              : 'text-gray-500 hover:text-brand-dark border-2 border-transparent'
          }`}
          aria-label="Ir para Galeria de Exames"
        >
          <FileImage className="w-6 h-6" />
          <span className="text-[10px] font-extrabold mt-1">Exames</span>
        </button>

        {/* Aba 4: Histórico */}
        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 flex flex-col items-center justify-center min-h-[56px] rounded-xl transition-all duration-150 ${
            activeTab === 'history'
              ? 'bg-emerald-50 text-brand-green border-2 border-brand-green/15'
              : 'text-gray-500 hover:text-brand-dark border-2 border-transparent'
          }`}
          aria-label="Ir para Histórico de Atividades"
        >
          <Clock className="w-6 h-6" />
          <span className="text-[10px] font-extrabold mt-1">Histórico</span>
        </button>

        {/* Aba 5: Cuidador */}
        <button
          onClick={() => setActiveTab('config')}
          className={`flex-1 flex flex-col items-center justify-center min-h-[56px] rounded-xl transition-all duration-150 ${
            activeTab === 'config'
              ? 'bg-emerald-50 text-brand-green border-2 border-brand-green/15'
              : 'text-gray-500 hover:text-brand-dark border-2 border-transparent'
          }`}
          aria-label="Ir para Configurações do Cuidador"
        >
          <Settings className="w-6 h-6" />
          <span className="text-[10px] font-extrabold mt-1">Cuidador</span>
        </button>

      </nav>
    </div>
  );
};
