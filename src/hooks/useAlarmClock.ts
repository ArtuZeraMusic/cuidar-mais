import { useEffect, useRef } from 'react';
import { useAppStore } from '../store/appStore';
import { format } from 'date-fns';
import { notificationService } from '../services/notification';
import { alarmSound } from '../services/alarmSound';

export const useAlarmClock = () => {
  const { dailyTasks, activeAlarmTask, triggerAlarm } = useAppStore();
  
  // Rastreia notificações e alarmes disparados no ciclo de vida atual para evitar spam
  const triggeredIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    // Solicita permissão para notificações locais assim que o relógio for ativado
    notificationService.requestPermission();
  }, []);

  useEffect(() => {
    const checkClock = () => {
      const nowTimeStr = format(new Date(), 'HH:mm');

      dailyTasks.forEach((task) => {
        // Se a tarefa já está concluída, não faz nada
        if (task.status === 'completed') return;

        // Chave única para controle de disparo diário
        const triggerKey = `${task.id}_${nowTimeStr}`;
        if (triggeredIdsRef.current.has(triggerKey)) return;

        // Se o horário exato da tarefa chegou
        if (task.time === nowTimeStr) {
          triggeredIdsRef.current.add(triggerKey);

          if (task.category === 'medication') {
            // Regra RN002: Medicamento exibe Modal e Alerta Sonoro
            if (!activeAlarmTask) {
              triggerAlarm(task);
              
              // Tenta tocar o alarme sonoro
              alarmSound.start();
              
              // Emite notificação nativa do sistema
              notificationService.show(
                `💊 Hora do Remédio: ${task.name}`,
                `Está na hora de tomar ${task.name} (${task.dosage || ''}). Clique aqui para confirmar.`
              );
            }
          } else {
            // Regra RN001: Atividade de rotina comum exibe Notificação Visual
            notificationService.show(
              `${task.icon || '📋'} Hora da Atividade: ${task.name}`,
              `Está agendado: ${task.name} às ${task.time}.`
            );
          }
        }
      });
    };

    // Executa imediatamente e depois a cada 10 segundos
    checkClock();
    const interval = setInterval(checkClock, 10000);

    return () => clearInterval(interval);
  }, [dailyTasks, activeAlarmTask, triggerAlarm]);

  // Efeito de controle do áudio para ligar/desligar baseado no estado do alarme ativo da store
  useEffect(() => {
    if (activeAlarmTask) {
      alarmSound.start();
    } else {
      alarmSound.stop();
    }
    
    return () => {
      alarmSound.stop();
    };
  }, [activeAlarmTask]);
};
