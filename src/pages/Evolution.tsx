import React, { useState, useMemo } from 'react';
import { useAppStore } from '../store/appStore';
import { EvolutionChart } from '../components/EvolutionChart';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Dialog } from '../components/ui/Dialog';
import { Heart, Activity, Brain, Check, FileText, Calendar, Plus } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const MOOD_EMOJIS = ['🙁', '😐', '🙂', '😃', '🤩'];
const COGNITION_LABELS = ['Muito confuso', 'Confuso', 'Estável', 'Atento', 'Excelente'];
const MOBILITY_LABELS = ['Limitada', 'Dificuldade', 'Com apoio', 'Pouca limitação', 'Sem restrições'];

const SYMPTOM_OPTIONS = [
  { id: 'confusao', label: 'Confusão mental' },
  { id: 'tremor', label: 'Tremores' },
  { id: 'agitacao', label: 'Agitação' },
  { id: 'dor', label: 'Queixa de dor' },
  { id: 'insonia', label: 'Insônia/Agitação noturna' },
  { id: 'recusa', label: 'Recusa alimentar' }
];

export const Evolution: React.FC = () => {
  const {
    evolutionRecords,
    dailyObservations,
    addOrUpdateEvolutionRecord,
    addOrUpdateDailyObservation
  } = useAppStore();

  const [activeMetric, setActiveMetric] = useState<'mood' | 'cognition' | 'mobility'>('mood');
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Estados do Formulário de Registro Diário
  const [mood, setMood] = useState<number>(3);
  const [cognition, setCognition] = useState<number>(3);
  const [mobility, setMobility] = useState<number>(3);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [observationText, setObservationText] = useState<string>('');

  const todayStr = format(new Date(), 'yyyy-MM-dd');

  // Inicializa o formulário se já houver registro hoje para permitir edição
  const handleOpenForm = () => {
    const todayRecord = evolutionRecords.find(r => r.date === todayStr);
    const todayObs = dailyObservations.find(o => o.date === todayStr);

    if (todayRecord) {
      setMood(todayRecord.mood);
      setCognition(todayRecord.cognition);
      setMobility(todayRecord.mobility);
      setSelectedSymptoms(todayRecord.symptoms);
    } else {
      setMood(3);
      setCognition(3);
      setMobility(3);
      setSelectedSymptoms([]);
    }

    setObservationText(todayObs ? todayObs.text : '');
    setIsFormOpen(true);
  };

  const handleSymptomToggle = (id: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Salvar registros de evolução (métrica numérica)
    addOrUpdateEvolutionRecord({
      date: todayStr,
      mood,
      cognition,
      mobility,
      symptoms: selectedSymptoms
    });

    // 2. Salvar diário de observações livre (texto)
    addOrUpdateDailyObservation(todayStr, observationText);

    setIsFormOpen(false);
  };

  // Junta evolução + observações livres em uma linha do tempo ordenada
  const timelineData = useMemo(() => {
    const dates = Array.from(
      new Set([
        ...evolutionRecords.map((r) => r.date),
        ...dailyObservations.map((o) => o.date)
      ])
    ).sort((a, b) => b.localeCompare(a)); // Mais recente primeiro

    return dates.map((date) => {
      const record = evolutionRecords.find((r) => r.date === date);
      const obs = dailyObservations.find((o) => o.date === date);

      return {
        date,
        formattedDate: format(parseISO(date), "eeee, d 'de' MMMM", { locale: ptBR }),
        record,
        obs
      };
    });
  }, [evolutionRecords, dailyObservations]);

  return (
    <div className="flex flex-col gap-6">
      
      {/* Cabeçalho */}
      <section className="flex flex-col gap-1">
        <h2 className="text-xl font-extrabold text-brand-dark m-0 leading-tight">
          Evolução Clínica
        </h2>
        <p className="text-sm font-medium text-gray-500 m-0">
          Acompanhe o estado de saúde do idoso ao longo do tempo.
        </p>
      </section>

      {/* Seção do Gráfico de Linha SVG */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-brand-dark/70 uppercase tracking-wider m-0">
            Gráfico de Acompanhamento
          </h3>
        </div>

        {/* Seletor de Métrica para o Gráfico (Toques Largos) */}
        <div className="flex bg-gray-100 p-1.5 rounded-2xl border border-gray-200 gap-1">
          <button
            onClick={() => setActiveMetric('mood')}
            className={`flex-1 py-2.5 px-2 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeMetric === 'mood' ? 'bg-amber-500 text-white shadow-sm' : 'text-gray-500'
            }`}
          >
            <Heart className="w-5 h-5" />
            Humor
          </button>
          <button
            onClick={() => setActiveMetric('cognition')}
            className={`flex-1 py-2.5 px-2 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeMetric === 'cognition' ? 'bg-emerald-600 text-white shadow-sm' : 'text-gray-500'
            }`}
          >
            <Brain className="w-5 h-5" />
            Cognição
          </button>
          <button
            onClick={() => setActiveMetric('mobility')}
            className={`flex-1 py-2.5 px-2 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeMetric === 'mobility' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-500'
            }`}
          >
            <Activity className="w-5 h-5" />
            Mobilidade
          </button>
        </div>

        <EvolutionChart records={evolutionRecords} metric={activeMetric} />
      </section>

      {/* Botão de Registro Diário Principal */}
      <section>
        <Button variant="primary" fullWidth onClick={handleOpenForm} className="h-16 text-base rounded-2xl">
          <Plus className="w-6 h-6 mr-1" /> Registrar Estado de Hoje
        </Button>
      </section>

      {/* Histórico/Timeline de Registros e Diários Livres (Funcionalidades 1 & 3) */}
      <section className="flex flex-col gap-3">
        <h3 className="text-sm font-extrabold text-brand-dark/70 uppercase tracking-wider m-0">
          Diário de Evolução
        </h3>

        {timelineData.length === 0 ? (
          <Card className="p-8 text-center text-gray-500 text-sm">
            Nenhum diário registrado. Clique no botão acima para adicionar a primeira anotação do estado de saúde.
          </Card>
        ) : (
          <div className="flex flex-col gap-4">
            {timelineData.map((day) => (
              <Card key={day.date} className="border-gray-200 p-5 flex flex-col gap-3.5">
                {/* Data Cabeçalho */}
                <div className="flex items-center gap-2 border-b border-gray-100 pb-2 capitalize">
                  <Calendar className="w-5 h-5 text-gray-400" />
                  <span className="text-sm font-extrabold text-brand-dark">{day.formattedDate}</span>
                </div>

                {/* Métricas Numéricas / Emojis */}
                {day.record && (
                  <div className="grid grid-cols-3 gap-2 py-1.5 bg-gray-50 rounded-2xl border border-gray-150 text-center">
                    <div className="flex flex-col items-center">
                      <span className="text-xs font-bold text-gray-500">Humor</span>
                      <span className="text-2xl mt-0.5" role="img" aria-label={`Nota ${day.record.mood}`}>
                        {MOOD_EMOJIS[day.record.mood - 1]}
                      </span>
                    </div>
                    <div className="flex flex-col items-center border-x border-gray-200">
                      <span className="text-xs font-bold text-gray-500">Cognição</span>
                      <span className="text-sm font-extrabold text-emerald-950 mt-1">
                        {COGNITION_LABELS[day.record.cognition - 1]}
                      </span>
                    </div>
                    <div className="flex flex-col items-center">
                      <span className="text-xs font-bold text-gray-500">Mobilidade</span>
                      <span className="text-sm font-extrabold text-blue-950 mt-1">
                        {MOBILITY_LABELS[day.record.mobility - 1]}
                      </span>
                    </div>
                  </div>
                )}

                {/* Checklist de Sintomas */}
                {day.record && day.record.symptoms.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {day.record.symptoms.map((symId) => {
                      const opt = SYMPTOM_OPTIONS.find(o => o.id === symId);
                      return (
                        <span key={symId} className="text-xs font-bold px-2.5 py-1 bg-red-50 text-red-700 border border-red-200 rounded-full">
                          ⚠️ {opt?.label || symId}
                        </span>
                      );
                    })}
                  </div>
                )}

                {/* Comentário Livre (Funcionalidade 3: Campo de Observação do Diário) */}
                {day.obs && day.obs.text && (
                  <div className="bg-amber-50/20 border-2 border-amber-100 p-4 rounded-2xl flex gap-2.5 items-start">
                    <FileText className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-bold text-amber-900">Observações Diárias</span>
                      <p className="text-base text-brand-dark m-0 font-medium leading-relaxed whitespace-pre-line">
                        {day.obs.text}
                      </p>
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* FORMULÁRIO DE CADASTRO / EDIÇÃO DIÁRIA (MODAL) */}
      <Dialog
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title="Registrar Estado do Paciente"
      >
        <form onSubmit={handleSave} className="flex flex-col gap-5 max-h-[75vh]">
          
          {/* Humor (Emoji) */}
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-bold text-gray-700">Estado de Humor / Calma</span>
            <div className="flex items-center justify-between border-2 border-gray-100 p-3 rounded-2xl bg-gray-50">
              {MOOD_EMOJIS.map((emoji, index) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setMood(index + 1)}
                  className={`w-12 h-12 text-3xl flex items-center justify-center rounded-xl transition-all border-2 ${
                    mood === index + 1 ? 'border-amber-500 bg-white scale-110 shadow-sm' : 'border-transparent hover:bg-gray-150'
                  }`}
                  aria-label={`Humor Nota ${index + 1}`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Cognição */}
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-bold text-gray-700">Estado de Alerta / Cognição</span>
            <div className="grid grid-cols-5 gap-1.5 border-2 border-gray-100 p-2.5 rounded-2xl bg-gray-50 text-center">
              {[1, 2, 3, 4, 5].map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setCognition(level)}
                  className={`py-3 rounded-xl text-sm font-extrabold transition-all border-2 ${
                    cognition === level ? 'bg-emerald-600 text-white border-emerald-600 scale-105 shadow-sm' : 'bg-white border-gray-200 text-brand-dark'
                  }`}
                >
                  {level}
                  <span className="block text-[8px] font-bold mt-0.5 leading-none">
                    {level === 1 ? 'Confuso' : level === 3 ? 'Estável' : level === 5 ? 'Excelente' : ''}
                  </span>
                </button>
              ))}
            </div>
            <p className="text-xs text-emerald-950 font-bold m-0 pl-1">
              Status selecionado: <span className="underline">{COGNITION_LABELS[cognition - 1]}</span>
            </p>
          </div>

          {/* Mobilidade */}
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-bold text-gray-700">Dificuldade de Locomoção / Mobilidade</span>
            <div className="grid grid-cols-5 gap-1.5 border-2 border-gray-100 p-2.5 rounded-2xl bg-gray-50 text-center">
              {[1, 2, 3, 4, 5].map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setMobility(level)}
                  className={`py-3 rounded-xl text-sm font-extrabold transition-all border-2 ${
                    mobility === level ? 'bg-blue-600 text-white border-blue-600 scale-105 shadow-sm' : 'bg-white border-gray-200 text-brand-dark'
                  }`}
                >
                  {level}
                  <span className="block text-[8px] font-bold mt-0.5 leading-none">
                    {level === 1 ? 'Limitada' : level === 3 ? 'Apoio' : level === 5 ? 'Livre' : ''}
                  </span>
                </button>
              ))}
            </div>
            <p className="text-xs text-blue-950 font-bold m-0 pl-1">
              Status selecionado: <span className="underline">{MOBILITY_LABELS[mobility - 1]}</span>
            </p>
          </div>

          {/* Sintomas Apresentados */}
          <div className="flex flex-col gap-2">
            <span className="text-sm font-bold text-gray-700">Sintomas Apresentados Hoje</span>
            <div className="grid grid-cols-2 gap-2 border-2 border-gray-100 p-3 rounded-2xl bg-gray-50">
              {SYMPTOM_OPTIONS.map((opt) => {
                const isSelected = selectedSymptoms.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSymptomToggle(opt.id)}
                    className={`p-2.5 text-xs font-bold text-left rounded-xl transition-all border-2 flex items-center justify-between gap-1.5 ${
                      isSelected 
                        ? 'bg-red-50 border-red-400 text-red-800' 
                        : 'bg-white border-gray-200 text-brand-dark hover:bg-gray-100'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {isSelected && <Check className="w-4 h-4 text-red-700" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Comentário Livre (Diário de Observações - Funcionalidade 3) */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="daily-obs" className="text-sm font-bold text-gray-700">
              Anotações Diárias (Campo de Observações Livre)
            </label>
            <textarea
              id="daily-obs"
              placeholder="Digite livremente sobre o dia (temperatura, comportamentos atípicos, dores relatadas, consultas realizadas, etc.)"
              value={observationText}
              onChange={(e) => setObservationText(e.target.value)}
              className="p-4 border-2 border-gray-200 rounded-2xl text-base font-medium outline-none h-28 resize-none focus:border-amber-500 focus:ring-4 focus:ring-amber-400"
            />
          </div>

          <Button type="submit" variant="success" fullWidth className="mt-2">
            Salvar Diário do Dia
          </Button>
        </form>
      </Dialog>

    </div>
  );
};
