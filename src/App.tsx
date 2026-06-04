import { useEffect, useState } from 'react';
import { useAppStore } from './store/appStore';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { History } from './pages/History';
import { Config } from './pages/Config';
import { Evolution } from './pages/Evolution';
import { Documents } from './pages/Documents';
import { CaregiverGate } from './components/CaregiverGate';
import { AlarmOverlay } from './components/AlarmOverlay';
import { useAlarmClock } from './hooks/useAlarmClock';
import { isSupabaseConfigured } from './services/supabaseClient';

function App() {
  const { checkAndResetDailyTasks, syncFromSupabase } = useAppStore();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history' | 'config' | 'evolution' | 'documents'>('dashboard');
  
  // Ativa o monitoramento do relógio de alarmes e notificações (Fase 4)
  useAlarmClock();

  // Controle de segurança da área do cuidador
  const [isCaregiverGateOpen, setIsCaregiverGateOpen] = useState(false);
  const [isCaregiverUnlocked, setIsCaregiverUnlocked] = useState(false);

  // Executa o reset de tarefas diárias e sincronização do Supabase ao iniciar o aplicativo (RN007)
  useEffect(() => {
    if (isSupabaseConfigured) {
      syncFromSupabase().finally(() => {
        checkAndResetDailyTasks();
      });
    } else {
      checkAndResetDailyTasks();
    }

    const checkTimer = setInterval(() => {
      checkAndResetDailyTasks();
    }, 30000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkAndResetDailyTasks();
      }
    };

    window.addEventListener('focus', checkAndResetDailyTasks);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(checkTimer);
      window.removeEventListener('focus', checkAndResetDailyTasks);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [checkAndResetDailyTasks, syncFromSupabase]);

  // Bloqueio do Cuidador com senha PIN
  const handleTabChange = (tab: 'dashboard' | 'history' | 'config' | 'evolution' | 'documents') => {
    if (tab === 'config') {
      if (isCaregiverUnlocked) {
        setActiveTab('config');
      } else {
        setIsCaregiverGateOpen(true);
      }
    } else {
      setActiveTab(tab);
    }
  };

  const handleCaregiverSuccess = () => {
    setIsCaregiverGateOpen(false);
    setIsCaregiverUnlocked(true);
    setActiveTab('config');
  };

  const handleCaregiverClose = () => {
    setIsCaregiverGateOpen(false);
    if (activeTab === 'config') {
      setActiveTab('dashboard');
    }
  };

  return (
    <>
      <Layout activeTab={activeTab} setActiveTab={handleTabChange}>
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'evolution' && <Evolution />}
        {activeTab === 'documents' && <Documents />}
        {activeTab === 'history' && <History />}
        {activeTab === 'config' && <Config />}
      </Layout>

      {/* Validador de PIN do Cuidador */}
      <CaregiverGate
        isOpen={isCaregiverGateOpen}
        onClose={handleCaregiverClose}
        onSuccess={handleCaregiverSuccess}
      />

      {/* Alarme de Medicamento Crítico em Tela Cheia (RN002/RN003) */}
      <AlarmOverlay />
    </>
  );
}

export default App;
