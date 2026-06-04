import React, { useMemo } from 'react';
import { useAppStore } from '../store/appStore';
import type { HistoryRecord } from '../models/types';
import { Card } from '../components/ui/Card';
import { CheckCircle2, AlertTriangle, Calendar, ClipboardList } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export const History: React.FC = () => {
  const { history } = useAppStore();

  // Agrupar registros do histórico por data
  const groupedHistory = useMemo(() => {
    const groups: { [key: string]: HistoryRecord[] } = {};
    history.forEach((record) => {
      if (!groups[record.date]) {
        groups[record.date] = [];
      }
      groups[record.date].push(record);
    });

    // Ordenar grupos por data decrescente (mais recente primeiro)
    return Object.keys(groups)
      .sort((a, b) => b.localeCompare(a))
      .map((date) => ({
        date,
        // Converte a string YYYY-MM-DD para objeto Date local
        formattedDate: format(parseISO(date), "eeee, d 'de' MMMM", { locale: ptBR }),
        records: groups[date]
      }));
  }, [history]);

  // Estatísticas globais de conformidade (Taxa de sucesso)
  const stats = useMemo(() => {
    const total = history.length;
    const completed = history.filter(r => r.status === 'completed').length;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, rate };
  }, [history]);

  return (
    <div className="flex flex-col gap-6">
      
      {/* Cabeçalho */}
      <section className="flex flex-col gap-1">
        <h2 className="text-xl font-extrabold text-brand-dark m-0 leading-tight">
          Histórico de Rotina
        </h2>
        <p className="text-sm font-medium text-gray-500 m-0">
          Acompanhamento dos últimos 90 dias.
        </p>
      </section>

      {/* Cartão de Estatísticas Globais */}
      {stats.total > 0 && (
        <section aria-label="Resumo de conformidade">
          <Card className="p-5 bg-slate-900 text-white flex flex-col gap-3 border-transparent">
            <div className="flex items-center gap-2 text-emerald-400">
              <ClipboardList className="w-6 h-6" />
              <span className="text-sm font-extrabold uppercase tracking-wide">Adesão ao Tratamento</span>
            </div>
            
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-extrabold leading-none">{stats.rate}%</span>
              <span className="text-xs font-bold text-gray-300">das tarefas realizadas</span>
            </div>

            <p className="text-sm text-gray-300 m-0 font-medium">
              O paciente concluiu <strong className="text-white">{stats.completed}</strong> de um total de <strong className="text-white">{stats.total}</strong> eventos monitorados.
            </p>
          </Card>
        </section>
      )}

      {/* Lista de Eventos Agrupados por Dia */}
      <section className="flex flex-col gap-6">
        {groupedHistory.length === 0 ? (
          <Card className="p-8 text-center text-gray-500 text-sm">
            Nenhum histórico registrado até o momento. As atividades concluídas ou atrasadas aparecerão aqui diariamente.
          </Card>
        ) : (
          groupedHistory.map((group) => (
            <div key={group.date} className="flex flex-col gap-3">
              
              {/* Divisor de Data com Cabeçalho */}
              <h3 className="text-sm font-extrabold text-brand-dark/70 flex items-center gap-2 border-b-2 border-gray-150 pb-1.5 capitalize m-0">
                <Calendar className="w-5 h-5 text-brand-dark/50" />
                {group.formattedDate}
              </h3>

              {/* Registros de Atividades daquele Dia */}
              <div className="flex flex-col gap-3">
                {group.records.map((record) => {
                  const isMed = record.category === 'medication';
                  const isCompleted = record.status === 'completed';

                  return (
                    <div
                      key={record.id}
                      className={`p-4 rounded-2xl border-2 flex items-center justify-between gap-4 ${
                        isCompleted 
                          ? 'bg-emerald-50/20 border-emerald-100' 
                          : 'bg-red-50/20 border-red-100'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-2xl select-none mt-0.5" role="img" aria-hidden="true">
                          {isMed ? '💊' : '📋'}
                        </span>
                        
                        <div className="flex flex-col">
                          <h4 className="text-base font-bold text-brand-dark m-0 leading-tight">
                            {record.taskName}
                          </h4>
                          {isMed && record.dosage && (
                            <span className="text-sm font-bold text-gray-600 mt-0.5">Dose: {record.dosage}</span>
                          )}
                          <span className="text-sm text-gray-500 font-medium mt-0.5">
                            Planejado: {record.plannedTime} 
                            {isCompleted && record.executedTime && ` • Executado: ${record.executedTime}`}
                          </span>
                        </div>
                      </div>

                      {/* Ícone de Status de Conformidade */}
                      <div>
                        {isCompleted ? (
                          <div className="bg-emerald-100 text-emerald-950 p-2 rounded-xl border border-emerald-300" aria-label="Concluído no horário">
                            <CheckCircle2 className="w-6 h-6 text-emerald-700" />
                          </div>
                        ) : (
                          <div className="bg-red-100 text-red-950 p-2 rounded-xl border border-red-300" aria-label="Atrasado/Não tomado">
                            <AlertTriangle className="w-6 h-6 text-red-700" />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          ))
        )}
      </section>

    </div>
  );
};
