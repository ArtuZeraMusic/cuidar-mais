import React, { useState } from 'react';
import { useAppStore } from '../store/appStore';
import { Dialog } from './ui/Dialog';
import { ShieldAlert, Delete } from 'lucide-react';

interface CaregiverGateProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const CaregiverGate: React.FC<CaregiverGateProps> = ({ isOpen, onClose, onSuccess }) => {
  const { caregiverPin } = useAppStore();
  const [pinInput, setPinInput] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleNumberClick = (num: string) => {
    setErrorMsg('');
    if (pinInput.length < 4) {
      const nextPin = pinInput + num;
      setPinInput(nextPin);
      
      // Auto-valida se atingiu os 4 dígitos
      if (nextPin.length === 4) {
        if (nextPin === caregiverPin) {
          onSuccess();
          setPinInput('');
        } else {
          setErrorMsg('Senha incorreta. Tente novamente!');
          setPinInput('');
        }
      }
    }
  };

  const handleBackspace = () => {
    setPinInput(pinInput.slice(0, -1));
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Acesso Restrito ao Cuidador"
    >
      <div className="flex flex-col items-center gap-6 py-2">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="bg-amber-100 p-3 rounded-full text-amber-700">
            <ShieldAlert className="w-10 h-10" />
          </div>
          <p className="text-sm font-bold text-brand-dark m-0">
            Esta área é destinada apenas a cuidadores e familiares.
          </p>
          <p className="text-sm text-gray-500 m-0">
            Digite a senha de 4 dígitos para continuar.
          </p>
        </div>

        {/* Display do PIN (Bolinhas) */}
        <div className="flex gap-4 items-center justify-center py-2">
          {[0, 1, 2, 3].map((index) => (
            <div
              key={index}
              className={`w-6 h-6 rounded-full border-2 border-gray-300 transition-all duration-150 ${
                index < pinInput.length ? 'bg-brand-dark border-brand-dark scale-110' : 'bg-transparent'
              }`}
            />
          ))}
        </div>

        {/* Mensagem de Erro */}
        {errorMsg && (
          <p className="text-sm font-bold text-brand-red m-0 text-center animate-bounce">
            {errorMsg}
          </p>
        )}

        {/* Teclado Numérico Virtual Grande (Touch targets gigantescos) */}
        <div className="grid grid-cols-3 gap-3 w-full max-w-[280px]">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              onClick={() => handleNumberClick(num)}
              className="h-16 rounded-2xl bg-gray-50 border-2 border-gray-200 text-base font-extrabold text-brand-dark hover:bg-gray-100 active:scale-95 transition-all focus:outline-none focus:ring-4 focus:ring-amber-400 select-none flex items-center justify-center"
            >
              {num}
            </button>
          ))}
          
          {/* Botão Cancelar */}
          <button
            onClick={onClose}
            className="h-16 rounded-2xl bg-red-50 border-2 border-red-200 text-sm font-bold text-brand-red hover:bg-red-100 active:scale-95 transition-all focus:outline-none focus:ring-4 focus:ring-red-400 select-none flex items-center justify-center"
          >
            Sair
          </button>
          
          {/* Botão Zero */}
          <button
            onClick={() => handleNumberClick('0')}
            className="h-16 rounded-2xl bg-gray-50 border-2 border-gray-200 text-base font-extrabold text-brand-dark hover:bg-gray-100 active:scale-95 transition-all focus:outline-none focus:ring-4 focus:ring-amber-400 select-none flex items-center justify-center"
          >
            0
          </button>

          {/* Botão Corrigir (Backspace) */}
          <button
            onClick={handleBackspace}
            className="h-16 rounded-2xl bg-amber-50 border-2 border-amber-200 text-brand-dark hover:bg-amber-100 active:scale-95 transition-all focus:outline-none focus:ring-4 focus:ring-amber-400 select-none flex items-center justify-center"
            aria-label="Apagar último número"
          >
            <Delete className="w-6 h-6" />
          </button>
        </div>
      </div>
    </Dialog>
  );
};
