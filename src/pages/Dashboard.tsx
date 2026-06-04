import React, { useMemo } from 'react';
import { useAppStore } from '../store/appStore';
import { ActivityCard } from '../components/ActivityCard';
import { Card } from '../components/ui/Card';
import { ArrowRight, CheckCircle } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { dailyTasks, completeTask, userProfile } = useAppStore();

  // Saudação dinâmica baseada no horário do sistema
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return 'Bom dia! ☀️';
    if (hour >= 12 && hour < 18) return 'Boa tarde! 🌤️';
    return 'Boa noite! 🌙';
  }, []);

  // Determinar a próxima atividade a ser executada (prioriza atrasadas, depois pendentes futuras)
  const nextActivity = useMemo(() => {
    // 1. Prioridade: Tarefas atrasadas que ainda não foram concluídas
    const delayed = dailyTasks.filter(t => t.status === 'delayed');
    if (delayed.length > 0) return delayed[0];

    // 2. Prioridade: Tarefas pendentes para o resto do dia
    const pending = dailyTasks.filter(t => t.status === 'pending');
    if (pending.length > 0) return pending[0];

    return null;
  }, [dailyTasks]);

  // Estatísticas de progresso diário (WCAG: redundância visual de progresso)
  const stats = useMemo(() => {
    const total = dailyTasks.length;
    const completed = dailyTasks.filter(t => t.status === 'completed').length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, percentage };
  }, [dailyTasks]);

  return (
    <div className="flex flex-col gap-6">
      
      {/* Seção de Boas-Vindas */}
      <section className="flex items-center gap-4 bg-white p-4 rounded-3xl border-2 border-gray-100 shadow-sm">
        <img 
          src={userProfile?.photoUrl || '/dinair.png'} 
          alt={userProfile?.name || 'Paciente'} 
          className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-500/20 shadow-inner"
        />
        <div className="flex flex-col gap-1 min-w-0">
          <h2 className="text-xl font-extrabold text-brand-dark m-0 leading-tight truncate">
            {greeting.replace('!', '')}, <span className="text-brand-green">{userProfile?.name.split(' ')[0] || 'Dinair'}</span>!
          </h2>
          <p className="text-sm font-medium text-gray-500 m-0">
            Esta é a sua rotina de hoje:
          </p>
        </div>
      </section>

      {/* Barra de Progresso Acessível */}
      {stats.total > 0 && (
        <section aria-label="Progresso das tarefas">
          <Card className="p-4 bg-emerald-50 border-emerald-100 flex flex-col gap-2">
            <div className="flex items-center justify-between text-sm font-extrabold text-emerald-950">
              <span className="flex items-center gap-1.5">
                <CheckCircle className="w-5 h-5 text-emerald-600" />
                Atividades Concluídas
              </span>
              <span>{stats.completed} de {stats.total} ({stats.percentage}%)</span>
            </div>
            <div className="w-full h-4 bg-emerald-100 rounded-full overflow-hidden border border-emerald-200">
              <div 
                className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                style={{ width: `${stats.percentage}%` }}
              />
            </div>
          </Card>
        </section>
      )}

      {/* Destaque: Próxima Atividade */}
      {nextActivity && (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-extrabold text-brand-dark/70 uppercase tracking-wider m-0 flex items-center gap-1.5">
            <ArrowRight className="w-5 h-5 text-brand-green" />
            Próxima Atividade
          </h2>
          <ActivityCard task={nextActivity} onComplete={completeTask} />
        </section>
      )}

      {/* Lista Completa de Atividades do Dia (RN006) */}
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-extrabold text-brand-dark/70 uppercase tracking-wider m-0">
          Todas as Atividades de Hoje
        </h2>
        
        {dailyTasks.length === 0 ? (
          <Card className="p-8 text-center flex flex-col items-center gap-3">
            <span className="text-5xl" role="img" aria-label="Nenhuma tarefa cadastrada">📭</span>
            <p className="text-base font-bold text-brand-dark m-0">Nenhuma atividade agendada!</p>
            <p className="text-sm text-gray-500 m-0">
              Acesse a área de "Cuidador" para cadastrar medicamentos ou atividades de rotina.
            </p>
          </Card>
        ) : (
          <div className="flex flex-col gap-4">
            {dailyTasks.map((task) => (
              <ActivityCard key={task.id} task={task} onComplete={completeTask} />
            ))}
          </div>
        )}
      </section>

    </div>
  );
};
