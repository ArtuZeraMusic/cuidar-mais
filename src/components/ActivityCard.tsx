import React from 'react';
import type { DailyTask } from '../models/types';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { CheckCircle2, Clock, AlertTriangle } from 'lucide-react';

interface ActivityCardProps {
  task: DailyTask;
  onComplete: (id: string) => void;
}

export const ActivityCard: React.FC<ActivityCardProps> = ({ task, onComplete }) => {
  const isMed = task.category === 'medication';

  // Configurações visuais dinâmicas baseadas no status da tarefa (RN006, Estados das Atividades)
  const statusConfig = {
    pending: {
      borderColor: 'border-amber-400 bg-amber-50/30',
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
      badgeText: 'Pendente',
      icon: <Clock className="w-5 h-5 text-amber-700" />
    },
    completed: {
      borderColor: 'border-emerald-500 bg-emerald-50/30',
      badgeColor: 'bg-emerald-100 text-emerald-950 border-emerald-300',
      badgeText: 'Concluído',
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-700" />
    },
    delayed: {
      borderColor: 'border-red-500 bg-red-50/30',
      badgeColor: 'bg-red-100 text-red-950 border-red-300',
      badgeText: 'Atrasado',
      icon: <AlertTriangle className="w-5 h-5 text-red-700" />
    }
  };

  const currentStatus = statusConfig[task.status];

  return (
    <Card className={`transition-all duration-200 border-l-8 ${currentStatus.borderColor} p-5 flex flex-col gap-4`}>
      <div className="flex items-start justify-between gap-3">
        
        {/* Lado Esquerdo: Categoria, Ícone e Nome */}
        <div className="flex items-start gap-3">
          <div className="text-3xl select-none" role="img" aria-hidden="true">
            {isMed ? '💊' : (task.icon || '📋')}
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-extrabold text-brand-dark flex items-center gap-1.5">
              {task.time}
              {isMed && <span className="text-xs px-2 py-0.5 bg-purple-100 text-purple-900 rounded-lg font-bold">Remédio</span>}
            </span>
            <h3 className="text-base font-bold text-brand-dark m-0 leading-tight">
              {task.name}
            </h3>
            {isMed && task.dosage && (
              <p className="text-sm font-bold text-slate-700 mt-1">
                Dose: {task.dosage}
              </p>
            )}
            {task.notes && (
              <p className="text-sm font-medium text-slate-500 italic mt-1">
                Obs: {task.notes}
              </p>
            )}
          </div>
        </div>

        {/* Lado Direito: Badge de Status */}
        <span className={`text-xs font-bold px-2.5 py-1 rounded-full border flex items-center gap-1.5 ${currentStatus.badgeColor}`}>
          {currentStatus.icon}
          {currentStatus.badgeText}
        </span>
      </div>

      {/* Ação do Cartão (Touch target amplo) */}
      <div className="mt-2 border-t border-dashed border-gray-200 pt-3">
        {task.status !== 'completed' ? (
          <Button
            variant={isMed ? 'success' : 'primary'}
            fullWidth
            onClick={() => onComplete(task.id)}
            aria-label={`Marcar como concluído: ${task.name}`}
          >
            {isMed ? '💊 Tomei o Remédio' : '✓ Concluir Atividade'}
          </Button>
        ) : (
          <div className="flex items-center justify-center gap-2 py-2 text-emerald-700 font-extrabold text-base bg-emerald-50 rounded-2xl border-2 border-emerald-100">
            <CheckCircle2 className="w-6 h-6 text-emerald-600" />
            <span>Feito com sucesso!</span>
          </div>
        )}
      </div>
    </Card>
  );
};
