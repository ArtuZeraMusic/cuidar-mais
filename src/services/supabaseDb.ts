import { supabase, isSupabaseConfigured } from './supabaseClient';
import { format } from 'date-fns';
import type {
  MedicationConfig,
  RoutineConfig,
  DailyTask,
  HistoryRecord,
  EvolutionRecord,
  DailyObservation,
  MedicalDocument
} from '../models/types';

export const supabaseDb = {
  // Realiza upload da foto de exame para o Supabase Storage Bucket
  async uploadExamPhoto(file: File, imageId: string): Promise<string> {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error("Supabase não configurado.");
    }
    
    const fileExt = file.name.split('.').pop() || 'jpg';
    const fileName = `${imageId}.${fileExt}`;
    const filePath = `exams/${fileName}`;

    // Upload do arquivo para o bucket 'exams-bucket'
    const { error: uploadError } = await supabase.storage
      .from('exams-bucket')
      .upload(filePath, file, { upsert: true });

    if (uploadError) throw uploadError;

    // Obtém o link de acesso público da foto recém-salva
    const { data } = supabase.storage
      .from('exams-bucket')
      .getPublicUrl(filePath);

    return data.publicUrl;
  },

  // Deleta o arquivo físico da foto do Supabase Storage
  async deleteExamPhoto(imageId: string): Promise<void> {
    if (!isSupabaseConfigured || !supabase) return;
    
    try {
      // Procura o arquivo correspondente na pasta 'exams'
      const { data: files } = await supabase.storage
        .from('exams-bucket')
        .list('exams', { search: imageId });
        
      if (files && files.length > 0) {
        const pathsToDelete = files.map(f => `exams/${f.name}`);
        await supabase.storage.from('exams-bucket').remove(pathsToDelete);
      }
    } catch (e) {
      console.error("Falha ao deletar foto do storage:", e);
    }
  },

  // Recupera todos os dados das tabelas de forma integrada (Promise.all)
  async fetchAllData() {
    if (!isSupabaseConfigured || !supabase) return null;

    try {
      const [
        medsRes,
        routinesRes,
        tasksRes,
        historyRes,
        evolutionRes,
        obsRes,
        docsRes
      ] = await Promise.all([
        supabase.from('medications').select('*'),
        supabase.from('routines').select('*'),
        supabase.from('daily_tasks').select('*'),
        supabase.from('history').select('*'),
        supabase.from('evolution_records').select('*'),
        supabase.from('daily_observations').select('*'),
        supabase.from('medical_documents').select('*')
      ]);

      if (medsRes.error) throw medsRes.error;
      if (routinesRes.error) throw routinesRes.error;
      if (tasksRes.error) throw tasksRes.error;
      if (historyRes.error) throw historyRes.error;
      if (evolutionRes.error) throw evolutionRes.error;
      if (obsRes.error) throw obsRes.error;
      if (docsRes.error) throw docsRes.error;

      // Mapeia colunas do banco (snake_case) para formato TS (camelCase)
      return {
        medications: medsRes.data || [],
        routines: routinesRes.data || [],
        dailyTasks: (tasksRes.data || []).map((t: any) => ({
          id: t.id,
          configId: t.config_id,
          name: t.name,
          category: t.category,
          time: t.time,
          status: t.status,
          dosage: t.dosage,
          notes: t.notes,
          icon: t.icon,
          completedAt: t.completed_at
        })),
        history: (historyRes.data || []).map((h: any) => ({
          id: h.id,
          date: h.date,
          taskName: h.task_name,
          category: h.category,
          plannedTime: h.planned_time,
          executedTime: h.executed_time,
          status: h.status,
          dosage: h.dosage
        })),
        evolutionRecords: evolutionRes.data || [],
        dailyObservations: (obsRes.data || []).map((o: any) => ({
          id: o.id,
          date: o.date,
          text: o.text,
          createdAt: o.created_at
        })),
        medicalDocuments: (docsRes.data || []).map((d: any) => ({
          id: d.id,
          title: d.title,
          date: d.date,
          category: d.category,
          imageId: d.image_id
        }))
      };
    } catch (e) {
      console.error("Erro ao buscar dados do Supabase:", e);
      return null;
    }
  },

  // Escrita de medicamentos
  async saveMedication(med: MedicationConfig) {
    if (!isSupabaseConfigured || !supabase) return;
    const { error } = await supabase.from('medications').upsert(med);
    if (error) console.error("Erro ao salvar medicamento no Supabase:", error);
  },
  async deleteMedication(id: string) {
    if (!isSupabaseConfigured || !supabase) return;
    const { error } = await supabase.from('medications').delete().eq('id', id);
    if (error) console.error("Erro ao deletar medicamento no Supabase:", error);
  },

  // Escrita de rotinas
  async saveRoutine(rot: RoutineConfig) {
    if (!isSupabaseConfigured || !supabase) return;
    const { error } = await supabase.from('routines').upsert(rot);
    if (error) console.error("Erro ao salvar atividade no Supabase:", error);
  },
  async deleteRoutine(id: string) {
    if (!isSupabaseConfigured || !supabase) return;
    const { error } = await supabase.from('routines').delete().eq('id', id);
    if (error) console.error("Erro ao deletar atividade no Supabase:", error);
  },

  // Escrita das tarefas diárias (com mapeamento)
  async saveDailyTask(task: DailyTask) {
    if (!isSupabaseConfigured || !supabase) return;
    const mapped = {
      id: task.id,
      config_id: task.configId,
      name: task.name,
      category: task.category,
      time: task.time,
      status: task.status,
      dosage: task.dosage,
      notes: task.notes,
      icon: task.icon,
      completed_at: task.completedAt
    };
    const { error } = await supabase.from('daily_tasks').upsert(mapped);
    if (error) console.error("Erro ao salvar tarefa diária no Supabase:", error);
  },
  async saveAllDailyTasks(tasks: DailyTask[]) {
    if (!isSupabaseConfigured || !supabase || tasks.length === 0) return;
    const mapped = tasks.map(task => ({
      id: task.id,
      config_id: task.configId,
      name: task.name,
      category: task.category,
      time: task.time,
      status: task.status,
      dosage: task.dosage,
      notes: task.notes,
      icon: task.icon,
      completed_at: task.completedAt
    }));
    // Deleta tarefas antigas antes de salvar a nova grade diária (garante limpeza)
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    await supabase.from('daily_tasks').delete().like('id', `%_${todayStr}`);
    
    const { error } = await supabase.from('daily_tasks').upsert(mapped);
    if (error) console.error("Erro ao salvar grade de tarefas no Supabase:", error);
  },

  // Escrita de histórico
  async saveHistoryRecord(record: HistoryRecord) {
    if (!isSupabaseConfigured || !supabase) return;
    const mapped = {
      id: record.id,
      date: record.date,
      task_name: record.taskName,
      category: record.category,
      planned_time: record.plannedTime,
      executed_time: record.executedTime,
      status: record.status,
      dosage: record.dosage
    };
    const { error } = await supabase.from('history').upsert(mapped);
    if (error) console.error("Erro ao salvar registro de histórico no Supabase:", error);
  },

  // Escrita de evolução
  async saveEvolutionRecord(record: EvolutionRecord) {
    if (!isSupabaseConfigured || !supabase) return;
    const { error } = await supabase.from('evolution_records').upsert(record);
    if (error) console.error("Erro ao salvar registro de evolução no Supabase:", error);
  },

  // Escrita do diário de observações
  async saveDailyObservation(obs: DailyObservation) {
    if (!isSupabaseConfigured || !supabase) return;
    const mapped = {
      id: obs.id,
      date: obs.date,
      text: obs.text,
      created_at: obs.createdAt
    };
    const { error } = await supabase.from('daily_observations').upsert(mapped);
    if (error) console.error("Erro ao salvar observação no Supabase:", error);
  },

  // Escrita de documentos/laudos
  async saveMedicalDocument(doc: MedicalDocument) {
    if (!isSupabaseConfigured || !supabase) return;
    const mapped = {
      id: doc.id,
      title: doc.title,
      date: doc.date,
      category: doc.category,
      image_id: doc.imageId
    };
    const { error } = await supabase.from('medical_documents').upsert(mapped);
    if (error) console.error("Erro ao salvar documento médico no Supabase:", error);
  },
  async deleteMedicalDocument(id: string) {
    if (!isSupabaseConfigured || !supabase) return;
    const { error } = await supabase.from('medical_documents').delete().eq('id', id);
    if (error) console.error("Erro ao deletar documento no Supabase:", error);
  }
};
