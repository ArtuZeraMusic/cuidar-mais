import React, { useEffect, useState } from 'react';
import { useAppStore } from '../store/appStore';
import { Button } from './ui/Button';
import { Pill, AlertCircle } from 'lucide-react';
import { alarmSound } from '../services/alarmSound';

export const AlarmOverlay: React.FC = () => {
  const { activeAlarmTask, completeTask, stopAlarm } = useAppStore();
  const [isRedAlert, setIsRedAlert] = useState(true);

  // Efeito visual de luz piscante de emergência (Glow animado de alta visibilidade)
  useEffect(() => {
    if (!activeAlarmTask) return;
    
    // Força a tentativa de reproduzir o som continuamente caso o browser tenha bloqueado inicialmente
    alarmSound.start();

    const flashTimer = setInterval(() => {
      setIsRedAlert((prev) => !prev);
    }, 500);

    return () => {
      clearInterval(flashTimer);
    };
  }, [activeAlarmTask]);

  if (!activeAlarmTask) return null;

  const handleConfirm = () => {
    // Para o som de alarme
    alarmSound.stop();
    // Completa a tarefa (grava logs no histórico e muda status operacional)
    completeTask(activeAlarmTask.id);
    // Limpa o alarme ativo da store
    stopAlarm();
  };

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-between p-8 transition-all duration-300 ${
        isRedAlert 
          ? 'bg-red-650 bg-red-600 shadow-[inset_0_0_80px_rgba(239,68,68,0.8)]' 
          : 'bg-slate-900 shadow-[inset_0_0_80px_rgba(0,0,0,0.9)]'
      }`}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="alarm-title"
      aria-describedby="alarm-med-info"
    >
      
      {/* Cabeçalho Pulsante do Alarme */}
      <div className="flex flex-col items-center gap-3 text-center mt-6 animate-pulse">
        <div className="bg-white text-red-600 p-5 rounded-full shadow-2xl border-4 border-red-100 scale-125">
          <Pill className="w-16 h-16 animate-bounce" />
        </div>
        <h2 id="alarm-title" className="text-xl font-extrabold text-white m-0 tracking-wider uppercase mt-4">
          Hora do Remédio!
        </h2>
      </div>

      {/* Bloco Central de Informação do Medicamento (Legibilidade máxima em fundo escuro) */}
      <div 
        id="alarm-med-info" 
        className="bg-white rounded-3xl p-8 w-full max-w-sm border-4 border-amber-400 shadow-2xl text-center flex flex-col gap-3 my-4"
      >
        <span className="text-sm font-extrabold text-slate-500 uppercase tracking-widest leading-none">Medicamento</span>
        <h3 className="text-2xl font-black text-brand-dark m-0 leading-tight break-words">
          {activeAlarmTask.name}
        </h3>
        
        {activeAlarmTask.dosage && (
          <div className="bg-amber-50 text-amber-950 px-4 py-2.5 rounded-2xl border border-amber-200 mt-2">
            <span className="text-sm font-bold block leading-none text-amber-900 mb-1">Dose Recomendada</span>
            <span className="text-lg font-extrabold">{activeAlarmTask.dosage}</span>
          </div>
        )}

        {activeAlarmTask.notes && (
          <div className="flex items-start gap-2 text-left bg-gray-50 p-3 rounded-xl mt-1 border border-gray-150">
            <AlertCircle className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
            <p className="text-sm text-slate-600 font-medium m-0 leading-tight">
              {activeAlarmTask.notes}
            </p>
          </div>
        )}
      </div>

      {/* Botão Gigante de Ação (Acessibilidade: Altura superior a 80px e largura cheia) */}
      <div className="w-full max-w-sm mb-6">
        <Button
          variant="success"
          size="large"
          fullWidth
          onClick={handleConfirm}
          className="shadow-2xl border-white animate-pulse active:scale-95 transition-all text-xl font-black rounded-3xl"
          aria-label="Confirmar que tomou o remédio e desligar o alarme"
        >
          ✓ JÁ TOMEI O REMÉDIO
        </Button>
      </div>

    </div>
  );
};
