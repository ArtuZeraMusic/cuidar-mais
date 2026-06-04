import React, { useState } from 'react';
import { useAppStore } from '../store/appStore';
import type { MedicationConfig, RoutineConfig } from '../models/types';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Dialog } from '../components/ui/Dialog';
import { Trash2, Edit, Plus, Pill, Calendar, Lock, User, Camera } from 'lucide-react';

const EMOJI_OPTIONS = ['⏰', '🍲', '🍎', '🛏️', '🚶', '🧼', '🦷', '🩺', '📞', '💧', '☀️', '🌙'];

export const Config: React.FC = () => {
  const {
    medications,
    routines,
    addMedication,
    updateMedication,
    deleteMedication,
    addRoutine,
    updateRoutine,
    deleteRoutine,
    setPin,
    userProfile,
    updateUserProfile
  } = useAppStore();

  const [activeSubTab, setActiveSubTab] = useState<'meds' | 'routines' | 'pin'>('meds');

  // Ajustes de Perfil do Paciente
  const [profileName, setProfileName] = useState(userProfile?.name || '');
  const [profilePhotoUrl, setProfilePhotoUrl] = useState(userProfile?.photoUrl || '');
  const [profileSuccessMsg, setProfileSuccessMsg] = useState('');

  // Modais de Criação/Edição - Medicamento
  const [isMedModalOpen, setIsMedModalOpen] = useState(false);
  const [editingMed, setEditingMed] = useState<MedicationConfig | null>(null);
  const [medName, setMedName] = useState('');
  const [medDosage, setMedDosage] = useState('');
  const [medTime, setMedTime] = useState('08:00');
  const [medNotes, setMedNotes] = useState('');

  // Modais de Criação/Edição - Rotina
  const [isRotModalOpen, setIsRotModalOpen] = useState(false);
  const [editingRot, setEditingRot] = useState<RoutineConfig | null>(null);
  const [rotName, setRotName] = useState('');
  const [rotTime, setRotTime] = useState('08:00');
  const [rotIcon, setRotIcon] = useState('⏰');

  // Alteração de PIN
  const [newPin, setNewPin] = useState('');
  const [pinSuccessMsg, setPinSuccessMsg] = useState('');

  // Handlers Medicamento
  const handleOpenAddMed = () => {
    setEditingMed(null);
    setMedName('');
    setMedDosage('');
    setMedTime('08:00');
    setMedNotes('');
    setIsMedModalOpen(true);
  };

  const handleOpenEditMed = (med: MedicationConfig) => {
    setEditingMed(med);
    setMedName(med.name);
    setMedDosage(med.dosage);
    setMedTime(med.time);
    setMedNotes(med.notes || '');
    setIsMedModalOpen(true);
  };

  const handleSaveMed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!medName || !medDosage || !medTime) return;

    const medData = {
      name: medName,
      dosage: medDosage,
      time: medTime,
      notes: medNotes
    };

    if (editingMed) {
      updateMedication(editingMed.id, medData);
    } else {
      addMedication(medData);
    }
    setIsMedModalOpen(false);
  };

  // Handlers Rotina
  const handleOpenAddRot = () => {
    setEditingRot(null);
    setRotName('');
    setRotTime('08:00');
    setRotIcon('⏰');
    setIsRotModalOpen(true);
  };

  const handleOpenEditRot = (rot: RoutineConfig) => {
    setEditingRot(rot);
    setRotName(rot.name);
    setRotTime(rot.time);
    setRotIcon(rot.icon);
    setIsRotModalOpen(true);
  };

  const handleSaveRot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rotName || !rotTime) return;

    const rotData = {
      name: rotName,
      time: rotTime,
      icon: rotIcon
    };

    if (editingRot) {
      updateRoutine(editingRot.id, rotData);
    } else {
      addRoutine(rotData);
    }
    setIsRotModalOpen(false);
  };

  // Handlers Perfil do Paciente
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setProfilePhotoUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim()) return;
    updateUserProfile({
      name: profileName,
      photoUrl: profilePhotoUrl
    });
    setProfileSuccessMsg('Perfil do paciente atualizado com sucesso!');
    setTimeout(() => setProfileSuccessMsg(''), 3000);
  };

  // Handler Alteração de PIN
  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.length !== 4 || isNaN(Number(newPin))) {
      alert('O PIN deve conter exatamente 4 números!');
      return;
    }
    setPin(newPin);
    setPinSuccessMsg('Senha PIN alterada com sucesso!');
    setNewPin('');
    setTimeout(() => setPinSuccessMsg(''), 3000);
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Cabeçalho da Área */}
      <section className="flex flex-col gap-1">
        <h2 className="text-xl font-extrabold text-brand-dark m-0 leading-tight">
          Painel de Configuração
        </h2>
        <p className="text-sm font-medium text-gray-500 m-0">
          Gerencie os alertas e a rotina do paciente.
        </p>
      </section>

      {/* Navegação entre Categorias (Abas Secundárias de Toque Largo) */}
      <div className="flex bg-gray-100 p-1.5 rounded-2xl border border-gray-200">
        <button
          onClick={() => setActiveSubTab('meds')}
          className={`flex-1 py-3 px-2 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-1.5 ${
            activeSubTab === 'meds' ? 'bg-white text-brand-dark shadow-sm' : 'text-gray-500'
          }`}
        >
          <Pill className="w-5 h-5" />
          Remédios
        </button>
        <button
          onClick={() => setActiveSubTab('routines')}
          className={`flex-1 py-3 px-2 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-1.5 ${
            activeSubTab === 'routines' ? 'bg-white text-brand-dark shadow-sm' : 'text-gray-500'
          }`}
        >
          <Calendar className="w-5 h-5" />
          Rotina
        </button>
        <button
          onClick={() => setActiveSubTab('pin')}
          className={`flex-1 py-3 px-2 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-1.5 ${
            activeSubTab === 'pin' ? 'bg-white text-brand-dark shadow-sm' : 'text-gray-500'
          }`}
        >
          <Lock className="w-5 h-5" />
          Ajustes
        </button>
      </div>

      {/* ABA 1: CRUD Medicamentos */}
      {activeSubTab === 'meds' && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-brand-dark m-0">Medicamentos</h3>
            <Button variant="primary" onClick={handleOpenAddMed} className="h-12 text-sm rounded-xl">
              <Plus className="w-5 h-5 mr-1" /> Novo Remédio
            </Button>
          </div>

          <div className="flex flex-col gap-3">
            {medications.length === 0 ? (
              <Card className="p-8 text-center text-gray-500 text-sm">
                Nenhum medicamento cadastrado ainda.
              </Card>
            ) : (
              medications.map((med) => (
                <Card key={med.id} className="p-4 border-gray-200 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl select-none" role="img" aria-hidden="true">💊</span>
                    <div className="flex flex-col">
                      <span className="text-sm font-extrabold text-brand-dark">{med.time}</span>
                      <span className="text-base font-bold text-brand-dark">{med.name} - {med.dosage}</span>
                      {med.notes && <span className="text-xs text-gray-500 italic mt-0.5">{med.notes}</span>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleOpenEditMed(med)}
                      className="p-3 bg-gray-50 text-gray-700 hover:bg-gray-100 rounded-xl border border-gray-200 focus:ring-4 focus:ring-amber-400"
                      aria-label={`Editar ${med.name}`}
                    >
                      <Edit className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => deleteMedication(med.id)}
                      className="p-3 bg-red-50 text-brand-red hover:bg-red-100 rounded-xl border border-red-200 focus:ring-4 focus:ring-red-400"
                      aria-label={`Excluir ${med.name}`}
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </Card>
              ))
            )}
          </div>
        </section>
      )}

      {/* ABA 2: CRUD Rotinas */}
      {activeSubTab === 'routines' && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-brand-dark m-0">Atividades</h3>
            <Button variant="primary" onClick={handleOpenAddRot} className="h-12 text-sm rounded-xl">
              <Plus className="w-5 h-5 mr-1" /> Nova Atividade
            </Button>
          </div>

          <div className="flex flex-col gap-3">
            {routines.length === 0 ? (
              <Card className="p-8 text-center text-gray-500 text-sm">
                Nenhuma atividade de rotina cadastrada ainda.
              </Card>
            ) : (
              routines.map((rot) => (
                <Card key={rot.id} className="p-4 border-gray-200 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl select-none" role="img" aria-hidden="true">{rot.icon}</span>
                    <div className="flex flex-col">
                      <span className="text-sm font-extrabold text-brand-dark">{rot.time}</span>
                      <span className="text-base font-bold text-brand-dark">{rot.name}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleOpenEditRot(rot)}
                      className="p-3 bg-gray-50 text-gray-700 hover:bg-gray-100 rounded-xl border border-gray-200 focus:ring-4 focus:ring-amber-400"
                      aria-label={`Editar ${rot.name}`}
                    >
                      <Edit className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => deleteRoutine(rot.id)}
                      className="p-3 bg-red-50 text-brand-red hover:bg-red-100 rounded-xl border border-red-200 focus:ring-4 focus:ring-red-400"
                      aria-label={`Excluir ${rot.name}`}
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </Card>
              ))
            )}
          </div>
        </section>
      )}

      {/* ABA 3: Configurações Gerais (PIN e Perfil) */}
      {activeSubTab === 'pin' && (
        <section className="flex flex-col gap-6">
          
          {/* Card 1: Perfil do Paciente */}
          <Card className="p-6 border-gray-200">
            <h3 className="text-base font-extrabold text-brand-dark mt-0 mb-4 flex items-center gap-2">
              <User className="w-6 h-6 text-brand-green" />
              Perfil do Paciente
            </h3>
            
            <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label htmlFor="profile-name" className="text-sm font-bold text-gray-700">
                  Nome do Paciente
                </label>
                <input
                  id="profile-name"
                  type="text"
                  placeholder="Nome do Paciente"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full h-14 px-4 text-base font-medium border-2 border-gray-200 rounded-2xl focus:border-amber-500 focus:ring-4 focus:ring-amber-400 outline-none"
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-sm font-bold text-gray-700">Foto do Paciente</span>
                <div className="flex items-center gap-4">
                  {profilePhotoUrl ? (
                    <img 
                      src={profilePhotoUrl} 
                      alt="Previsualização do perfil" 
                      className="w-16 h-16 rounded-full object-cover border-2 border-brand-green shrink-0 shadow-sm"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50 shrink-0">
                      <User className="w-8 h-8 text-gray-400" />
                    </div>
                  )}
                  <label className="flex-1 h-14 border-2 border-dashed border-gray-300 rounded-2xl flex items-center justify-center gap-2 bg-gray-50 cursor-pointer hover:bg-gray-100 transition focus-within:ring-4 focus-within:ring-amber-400">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="sr-only"
                    />
                    <Camera className="w-5 h-5 text-gray-400" />
                    <span className="text-xs font-bold text-brand-dark">Escolher Foto</span>
                  </label>
                </div>
              </div>

              {profileSuccessMsg && (
                <p className="text-sm font-bold text-brand-green m-0 animate-pulse">
                  {profileSuccessMsg}
                </p>
              )}

              <Button type="submit" variant="success" fullWidth>
                Salvar Informações do Paciente
              </Button>
            </form>
          </Card>

          {/* Card 2: Senha de Acesso do Cuidador */}
          <Card className="p-6 border-gray-200">
            <h3 className="text-base font-extrabold text-brand-dark mt-0 mb-4 flex items-center gap-2">
              <Lock className="w-6 h-6 text-amber-500" />
              Senha de Acesso do Cuidador
            </h3>
            
            <form onSubmit={handleSavePin} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label htmlFor="pin-input" className="text-sm font-bold text-gray-700">
                  Novo PIN (4 dígitos numéricos)
                </label>
                <input
                  id="pin-input"
                  type="text"
                  maxLength={4}
                  placeholder="Ex: 1234"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                  className="w-full h-14 px-4 text-base font-bold border-2 border-gray-200 rounded-2xl focus:border-amber-500 focus:ring-4 focus:ring-amber-400 outline-none"
                  required
                />
              </div>

              {pinSuccessMsg && (
                <p className="text-sm font-bold text-brand-green m-0 animate-pulse">
                  {pinSuccessMsg}
                </p>
              )}

              <Button type="submit" variant="primary" fullWidth>
                Salvar Novo PIN
              </Button>
            </form>
          </Card>
        </section>
      )}

      {/* DIALOG DE CRIAR/EDITAR MEDICAMENTO */}
      <Dialog
        isOpen={isMedModalOpen}
        onClose={() => setIsMedModalOpen(false)}
        title={editingMed ? 'Editar Medicamento' : 'Adicionar Medicamento'}
      >
        <form onSubmit={handleSaveMed} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="med-name" className="text-sm font-bold text-gray-700">Nome do Remédio</label>
            <input
              id="med-name"
              type="text"
              placeholder="Ex: Tamoxifeno"
              value={medName}
              onChange={(e) => setMedName(e.target.value)}
              className="h-14 px-4 border-2 border-gray-200 rounded-2xl text-base font-medium outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-400"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="med-dosage" className="text-sm font-bold text-gray-700">Dosagem</label>
            <input
              id="med-dosage"
              type="text"
              placeholder="Ex: 20mg, 1 comprimido, 10 gotas"
              value={medDosage}
              onChange={(e) => setMedDosage(e.target.value)}
              className="h-14 px-4 border-2 border-gray-200 rounded-2xl text-base font-medium outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-400"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="med-time" className="text-sm font-bold text-gray-700">Horário</label>
            <input
              id="med-time"
              type="time"
              value={medTime}
              onChange={(e) => setMedTime(e.target.value)}
              className="h-14 px-4 border-2 border-gray-200 rounded-2xl text-base font-medium outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-400"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="med-notes" className="text-sm font-bold text-gray-700">Observações (Opcional)</label>
            <textarea
              id="med-notes"
              placeholder="Ex: Tomar após o almoço, com bastante água"
              value={medNotes}
              onChange={(e) => setMedNotes(e.target.value)}
              className="p-4 border-2 border-gray-200 rounded-2xl text-base font-medium outline-none h-24 resize-none focus:border-amber-500 focus:ring-4 focus:ring-amber-400"
            />
          </div>

          <Button type="submit" variant="success" fullWidth>
            Salvar Medicamento
          </Button>
        </form>
      </Dialog>

      {/* DIALOG DE CRIAR/EDITAR ATIVIDADE DE ROTINA */}
      <Dialog
        isOpen={isRotModalOpen}
        onClose={() => setIsRotModalOpen(false)}
        title={editingRot ? 'Editar Atividade' : 'Adicionar Atividade'}
      >
        <form onSubmit={handleSaveRot} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="rot-name" className="text-sm font-bold text-gray-700">Nome da Atividade</label>
            <input
              id="rot-name"
              type="text"
              placeholder="Ex: Café da manhã, Fisioterapia"
              value={rotName}
              onChange={(e) => setRotName(e.target.value)}
              className="h-14 px-4 border-2 border-gray-200 rounded-2xl text-base font-medium outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-400"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="rot-time" className="text-sm font-bold text-gray-700">Horário</label>
            <input
              id="rot-time"
              type="time"
              value={rotTime}
              onChange={(e) => setRotTime(e.target.value)}
              className="h-14 px-4 border-2 border-gray-200 rounded-2xl text-base font-medium outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-400"
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-bold text-gray-700">Escolha um Ícone (Emoji)</span>
            <div className="grid grid-cols-6 gap-2 border-2 border-gray-100 p-3 rounded-2xl bg-gray-50">
              {EMOJI_OPTIONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setRotIcon(emoji)}
                  className={`h-12 text-2xl flex items-center justify-center rounded-xl transition-all border-2 ${
                    rotIcon === emoji ? 'border-amber-500 bg-white scale-110 shadow-sm' : 'border-transparent hover:bg-gray-150'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" variant="success" fullWidth>
            Salvar Atividade
          </Button>
        </form>
      </Dialog>

    </div>
  );
};
