import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { MedicationConfig, RoutineConfig, DailyTask, HistoryRecord, TaskStatus, EvolutionRecord, DailyObservation, MedicalDocument, UserProfile } from '../models/types';
import { format, subDays } from 'date-fns';
import { supabaseDb } from '../services/supabaseDb';
import { isSupabaseConfigured } from '../services/supabaseClient';

interface AppState {
  medications: MedicationConfig[];
  routines: RoutineConfig[];
  dailyTasks: DailyTask[];
  history: HistoryRecord[];
  lastResetDate: string; // YYYY-MM-DD
  caregiverPin: string;
  activeAlarmTask: DailyTask | null;
  userProfile: UserProfile;
  evolutionRecords: EvolutionRecord[];
  dailyObservations: DailyObservation[];
  medicalDocuments: MedicalDocument[];
  
  // Ações de Configuração - Medicamentos
  addMedication: (med: Omit<MedicationConfig, 'id'>) => void;
  updateMedication: (id: string, med: Omit<MedicationConfig, 'id'>) => void;
  deleteMedication: (id: string) => void;
  
  // Ações de Configuração - Rotina
  addRoutine: (routine: Omit<RoutineConfig, 'id'>) => void;
  updateRoutine: (id: string, routine: Omit<RoutineConfig, 'id'>) => void;
  deleteRoutine: (id: string) => void;
  
  // Ações Operacionais - Idoso
  completeTask: (taskId: string) => void;
  updateDailyTasksStatus: () => void; // Atualiza tarefas atrasadas baseadas no horário atual
  checkAndResetDailyTasks: () => void; // Executado ao iniciar o dia (RN007)
  
  // Ações de Configuração Geral
  setPin: (newPin: string) => void;

  // Ações de Alarme
  triggerAlarm: (task: DailyTask) => void;
  stopAlarm: () => void;

  // Ações de Evolução & Diário (Fase 5)
  addOrUpdateEvolutionRecord: (record: Omit<EvolutionRecord, 'id'>) => void;
  addOrUpdateDailyObservation: (date: string, text: string) => void;

  // Ações de Documentos Exames (Fase 6)
  addMedicalDocument: (doc: Omit<MedicalDocument, 'id'>) => void;
  deleteMedicalDocument: (id: string) => void;

  // Ações de Perfil (Customização)
  updateUserProfile: (profile: Partial<UserProfile>) => void;

  // Ação de Sincronização Cloud (Fase 7)
  syncFromSupabase: () => Promise<void>;
}

// Configurações iniciais padrão para o aplicativo vir populado de forma premium
const defaultMedications: MedicationConfig[] = [
  {
    id: 'med-default-1',
    name: 'Tamoxifeno',
    dosage: '20mg',
    time: '08:00',
    notes: 'Tomar após café da manhã'
  }
];

const defaultRoutines: RoutineConfig[] = [
  { id: 'rot-default-1', name: 'Acordar', time: '07:00', icon: '⏰' },
  { id: 'rot-default-2', name: 'Café da manhã', time: '08:00', icon: '🍲' },
  { id: 'rot-default-3', name: 'Almoço', time: '12:30', icon: '🍲' },
  { id: 'rot-default-4', name: 'Lanche da tarde', time: '16:00', icon: '🍎' },
  { id: 'rot-default-5', name: 'Jantar', time: '19:30', icon: '🍲' },
  { id: 'rot-default-6', name: 'Dormir', time: '22:00', icon: '🛏️' }
];

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      medications: defaultMedications,
      routines: defaultRoutines,
      dailyTasks: [],
      history: [],
      lastResetDate: '',
      caregiverPin: '1234',
      activeAlarmTask: null,
      userProfile: {
        name: 'Dinair Silvestre de Oliveira',
        photoUrl: '/dinair.png'
      },
      evolutionRecords: [],
      dailyObservations: [],
      medicalDocuments: [],

      // Sincronização de Banco de Dados com a Nuvem
      syncFromSupabase: async () => {
        if (!isSupabaseConfigured) return;
        
        const cloudData = await supabaseDb.fetchAllData();
        if (cloudData) {
          set({
            medications: cloudData.medications.length > 0 ? cloudData.medications : get().medications,
            routines: cloudData.routines.length > 0 ? cloudData.routines : get().routines,
            dailyTasks: cloudData.dailyTasks.length > 0 ? cloudData.dailyTasks : get().dailyTasks,
            history: cloudData.history.length > 0 ? cloudData.history : get().history,
            evolutionRecords: cloudData.evolutionRecords,
            dailyObservations: cloudData.dailyObservations,
            medicalDocuments: cloudData.medicalDocuments
          });
        }
      },

      // CRUD Medicamentos
      addMedication: (med) => {
        const id = 'med-' + Math.random().toString(36).substr(2, 9);
        const newMed = { ...med, id };
        set((state) => ({
          medications: [...state.medications, newMed]
        }));
        if (isSupabaseConfigured) {
          supabaseDb.saveMedication(newMed);
        }
        get().checkAndResetDailyTasks(); // Força atualização das tarefas do dia
      },

      updateMedication: (id, updatedMed) => {
        const newMed = { ...updatedMed, id };
        set((state) => ({
          medications: state.medications.map(m => m.id === id ? newMed : m)
        }));
        if (isSupabaseConfigured) {
          supabaseDb.saveMedication(newMed);
        }

        // Atualiza a tarefa operacional do dia se ela ainda estiver pendente
        set((state) => {
          const updatedTasks = state.dailyTasks.map(t => 
            t.configId === id && t.status === 'pending'
              ? { ...t, name: updatedMed.name, time: updatedMed.time, dosage: updatedMed.dosage, notes: updatedMed.notes }
              : t
          );
          if (isSupabaseConfigured) {
            updatedTasks.forEach(t => {
              if (t.configId === id && t.status === 'pending') {
                supabaseDb.saveDailyTask(t);
              }
            });
          }
          return { dailyTasks: updatedTasks };
        });
      },

      deleteMedication: (id) => {
        set((state) => ({
          medications: state.medications.filter(m => m.id !== id),
          dailyTasks: state.dailyTasks.filter(t => !(t.configId === id && t.status === 'pending'))
        }));
        if (isSupabaseConfigured) {
          supabaseDb.deleteMedication(id);
        }
      },

      // CRUD Rotinas
      addRoutine: (routine) => {
        const id = 'rot-' + Math.random().toString(36).substr(2, 9);
        const newRot = { ...routine, id };
        set((state) => ({
          routines: [...state.routines, newRot]
        }));
        if (isSupabaseConfigured) {
          supabaseDb.saveRoutine(newRot);
        }
        get().checkAndResetDailyTasks();
      },

      updateRoutine: (id, updatedRoutine) => {
        const newRot = { ...updatedRoutine, id };
        set((state) => ({
          routines: state.routines.map(r => r.id === id ? newRot : r)
        }));
        if (isSupabaseConfigured) {
          supabaseDb.saveRoutine(newRot);
        }

        set((state) => {
          const updatedTasks = state.dailyTasks.map(t => 
            t.configId === id && t.status === 'pending'
              ? { ...t, name: updatedRoutine.name, time: updatedRoutine.time, icon: updatedRoutine.icon }
              : t
          );
          if (isSupabaseConfigured) {
            updatedTasks.forEach(t => {
              if (t.configId === id && t.status === 'pending') {
                supabaseDb.saveDailyTask(t);
              }
            });
          }
          return { dailyTasks: updatedTasks };
        });
      },

      deleteRoutine: (id) => {
        set((state) => ({
          routines: state.routines.filter(r => r.id !== id),
          dailyTasks: state.dailyTasks.filter(t => !(t.configId === id && t.status === 'pending'))
        }));
        if (isSupabaseConfigured) {
          supabaseDb.deleteRoutine(id);
        }
      },

      // Confirmar execução da tarefa (Idoso)
      completeTask: (taskId) => {
        const todayStr = format(new Date(), 'yyyy-MM-dd');
        const nowTimeStr = format(new Date(), 'HH:mm');
        const nowIsoStr = new Date().toISOString();

        set((state) => {
          const task = state.dailyTasks.find(t => t.id === taskId);
          if (!task || task.status === 'completed') return {};

          // 1. Atualizar tarefa local para Concluída
          const updatedTasks = state.dailyTasks.map(t => 
            t.id === taskId 
              ? { ...t, status: 'completed' as TaskStatus, completedAt: nowIsoStr } 
              : t
          );

          // 2. Adicionar registro no histórico
          const newRecord: HistoryRecord = {
            id: 'hist-' + Math.random().toString(36).substr(2, 9),
            date: todayStr,
            taskName: task.name,
            category: task.category,
            plannedTime: task.time,
            executedTime: nowTimeStr,
            status: 'completed',
            dosage: task.dosage
          };

          // Salva mudanças operacionais na nuvem Supabase
          if (isSupabaseConfigured) {
            const completedTask = updatedTasks.find(t => t.id === taskId);
            if (completedTask) {
              supabaseDb.saveDailyTask(completedTask);
            }
            supabaseDb.saveHistoryRecord(newRecord);
          }

          return {
            dailyTasks: updatedTasks,
            history: [newRecord, ...state.history],
            activeAlarmTask: state.activeAlarmTask?.id === taskId ? null : state.activeAlarmTask
          };
        });
      },

      // Varredura periódica para atrasar tarefas cujo horário já passou
      updateDailyTasksStatus: () => {
        const nowTimeStr = format(new Date(), 'HH:mm');
        set((state) => {
          const updatedTasks = state.dailyTasks.map(task => {
            if (task.status === 'pending' && task.time < nowTimeStr) {
              const delayedTask = { ...task, status: 'delayed' as TaskStatus };
              if (isSupabaseConfigured) {
                supabaseDb.saveDailyTask(delayedTask);
              }
              return delayedTask;
            }
            return task;
          });
          return { dailyTasks: updatedTasks };
        });
      },

      // Reset Diário de Tarefas (RN007) e Poda do Histórico de 90 dias (RN005)
      checkAndResetDailyTasks: () => {
        const todayStr = format(new Date(), 'yyyy-MM-dd');
        const { lastResetDate, dailyTasks, medications, routines, history } = get();

        // Se a data já for a de hoje, não precisa de reset diário total, apenas atualizar status de atrasados
        if (lastResetDate === todayStr) {
          get().updateDailyTasksStatus();
          return;
        }

        // Se tínhamos tarefas pendentes do dia de reset anterior, elas contam como atrasadas no histórico
        const previousDayHistoryRecords: HistoryRecord[] = [];
        if (lastResetDate) {
          dailyTasks.forEach(task => {
            if (task.status !== 'completed') {
              const record: HistoryRecord = {
                id: 'hist-' + Math.random().toString(36).substr(2, 9),
                date: lastResetDate,
                taskName: task.name,
                category: task.category,
                plannedTime: task.time,
                status: 'delayed',
                dosage: task.dosage
              };
              previousDayHistoryRecords.push(record);
              if (isSupabaseConfigured) {
                supabaseDb.saveHistoryRecord(record);
              }
            }
          });
        }

        // Criar a nova lista de tarefas diárias baseadas nas configurações atuais
        const newDailyTasks: DailyTask[] = [];

        // Adiciona medicamentos
        medications.forEach(med => {
          newDailyTasks.push({
            id: `${med.id}_${todayStr}`,
            configId: med.id,
            name: med.name,
            category: 'medication',
            time: med.time,
            status: 'pending',
            dosage: med.dosage,
            notes: med.notes
          });
        });

        // Adiciona atividades da rotina
        routines.forEach(rot => {
          newDailyTasks.push({
            id: `${rot.id}_${todayStr}`,
            configId: rot.id,
            name: rot.name,
            category: 'routine',
            time: rot.time,
            status: 'pending',
            icon: rot.icon
          });
        });

        // Ordenar tarefas do dia por horário (ordem cronológica)
        newDailyTasks.sort((a, b) => a.time.localeCompare(b.time));

        // Poda do histórico de 90 dias
        const ninetyDaysAgoLimit = format(subDays(new Date(), 90), 'yyyy-MM-dd');
        const updatedHistory = [...previousDayHistoryRecords, ...history].filter(
          record => record.date >= ninetyDaysAgoLimit
        );

        set({
          dailyTasks: newDailyTasks,
          history: updatedHistory,
          lastResetDate: todayStr
        });

        // Atualiza a nova grade diária do Supabase
        if (isSupabaseConfigured) {
          supabaseDb.saveAllDailyTasks(newDailyTasks);
        }

        // Executa varredura de status inicial para o novo dia (caso o app seja aberto tarde no dia)
        get().updateDailyTasksStatus();
      },

      setPin: (newPin) => {
        set({ caregiverPin: newPin });
      },

      triggerAlarm: (task) => {
        set({ activeAlarmTask: task });
      },

      stopAlarm: () => {
        set({ activeAlarmTask: null });
      },

      // Ações de Evolução (Fase 5)
      addOrUpdateEvolutionRecord: (newRecord) => {
        set((state) => {
          const existsIndex = state.evolutionRecords.findIndex(r => r.date === newRecord.date);
          const updated = [...state.evolutionRecords];
          let recordToSave;
          
          if (existsIndex >= 0) {
            recordToSave = { ...newRecord, id: state.evolutionRecords[existsIndex].id };
            updated[existsIndex] = recordToSave;
          } else {
            recordToSave = { ...newRecord, id: 'ev-' + Math.random().toString(36).substr(2, 9) };
            updated.push(recordToSave);
          }

          if (isSupabaseConfigured) {
            supabaseDb.saveEvolutionRecord(recordToSave);
          }

          return { evolutionRecords: updated };
        });
      },

      // Ações de Observações Livres do Diário (Fase 5)
      addOrUpdateDailyObservation: (date, text) => {
        set((state) => {
          const existsIndex = state.dailyObservations.findIndex(o => o.date === date);
          const updated = [...state.dailyObservations];
          let obsToSave;

          if (existsIndex >= 0) {
            obsToSave = {
              ...updated[existsIndex],
              text,
              createdAt: new Date().toISOString()
            };
            updated[existsIndex] = obsToSave;
          } else {
            obsToSave = {
              id: 'obs-' + Math.random().toString(36).substr(2, 9),
              date,
              text,
              createdAt: new Date().toISOString()
            };
            updated.push(obsToSave);
          }

          if (isSupabaseConfigured) {
            supabaseDb.saveDailyObservation(obsToSave);
          }

          return { dailyObservations: updated };
        });
      },

      // Ações de Documentos Exames (Fase 6)
      addMedicalDocument: (doc) => {
        const id = 'doc-' + Math.random().toString(36).substr(2, 9);
        const newDoc = { ...doc, id };
        set((state) => ({
          medicalDocuments: [...state.medicalDocuments, newDoc]
        }));
        if (isSupabaseConfigured) {
          supabaseDb.saveMedicalDocument(newDoc);
        }
      },

      deleteMedicalDocument: (id) => {
        const doc = get().medicalDocuments.find(d => d.id === id);
        set((state) => ({
          medicalDocuments: state.medicalDocuments.filter(d => d.id !== id)
        }));
        if (isSupabaseConfigured) {
          supabaseDb.deleteMedicalDocument(id);
          if (doc) {
            supabaseDb.deleteExamPhoto(doc.imageId);
          }
        }
      },

      updateUserProfile: (profile) => {
        set((state) => ({
          userProfile: { ...state.userProfile, ...profile }
        }));
      }
    }),
    {
      name: 'cuidar-mais-storage', // Nome da chave no LocalStorage
    }
  )
);
