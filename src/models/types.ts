// Categoria de tarefas cadastradas no sistema
export type TaskCategory = 'routine' | 'medication';

// Status operacional de uma tarefa no dia corrente
export type TaskStatus = 'pending' | 'completed' | 'delayed';

// Entidade que representa a configuração base de um Medicamento
export interface MedicationConfig {
  id: string;
  name: string;
  dosage: string;      // Ex: "20mg", "2 gotas"
  time: string;        // Formato "HH:MM"
  notes?: string;      // Instruções como "tomar após almoço"
}

// Entidade que representa a configuração base de uma Atividade da Rotina
export interface RoutineConfig {
  id: string;
  name: string;
  time: string;        // Formato "HH:MM"
  icon: string;        // Emoji ou ID do ícone Lucide
}

// Entidade operacional do dia corrente
export interface DailyTask {
  id: string;          // Formado por: ConfigId_Data (evitando duplicidade)
  configId: string;    // ID de referência de configuração original
  name: string;
  category: TaskCategory;
  time: string;        // Formato "HH:MM"
  status: TaskStatus;
  
  // Opcionais para Medicamentos
  dosage?: string;
  notes?: string;
  
  // Opcional para Rotina
  icon?: string;
  
  // Registro de execução
  completedAt?: string; // Data ISO da confirmação
}

// Registro no histórico de conformidade médica/rotina
export interface HistoryRecord {
  id: string;
  date: string;          // Formato "YYYY-MM-DD"
  taskName: string;
  category: TaskCategory;
  plannedTime: string;   // Formato "HH:MM"
  executedTime?: string; // Formato "HH:MM" (null se atrasado/não executado)
  status: 'completed' | 'delayed';
  dosage?: string;
}

// Registro diário da evolução clínica do paciente (Fase 5)
export interface EvolutionRecord {
  id: string;
  date: string;            // YYYY-MM-DD
  mood: number;            // 1 a 5 (Emoji correspondente)
  cognition: number;       // 1 a 5
  mobility: number;        // 1 a 5
  symptoms: string[];      // ex: ['confusao', 'agitacao']
}

// Diário de anotações do dia (Fase 5)
export interface DailyObservation {
  id: string;
  date: string;            // YYYY-MM-DD
  text: string;            // Relato de ocorrências do dia
  createdAt: string;       // Timestamp ISO
}

// Documento médico (Fase 6)
export interface MedicalDocument {
  id: string;
  title: string;           // Ex: "Laudo Cardiologia 2026"
  date: string;            // Data do exame YYYY-MM-DD
  category: 'exam' | 'prescription' | 'report';
  imageId: string;         // Chave de referência da imagem no IndexedDB
}

// Perfil do paciente personalizado (Fase de customização)
export interface UserProfile {
  name: string;
  photoUrl: string;
}
