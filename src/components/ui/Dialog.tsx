import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';

interface DialogProps {
  isOpen: boolean;
  onClose?: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  preventCloseOnOverlayClick?: boolean;
}

export const Dialog: React.FC<DialogProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  preventCloseOnOverlayClick = false,
}) => {
  // Impede rolagem da página ao fundo com o modal aberto
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Fecha o modal ao pressionar a tecla Escape (se permitido)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && onClose && !preventCloseOnOverlayClick) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, preventCloseOnOverlayClick]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-dark/70 backdrop-blur-sm transition-opacity"
      onClick={() => {
        if (onClose && !preventCloseOnOverlayClick) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
    >
      <div
        className="bg-white rounded-3xl w-full max-w-lg p-6 md:p-8 border-2 border-gray-200 shadow-2xl flex flex-col gap-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-gray-100 pb-4">
          <h2 id="dialog-title" className="text-lg font-bold text-brand-dark m-0 leading-none">
            {title}
          </h2>
          {onClose && !preventCloseOnOverlayClick && (
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-brand-dark text-xl p-2 rounded-xl focus-visible:ring-4 focus-visible:ring-amber-500 select-none touch-target"
              aria-label="Fechar modal"
            >
              ✕
            </button>
          )}
        </div>
        
        <div className="text-base text-brand-dark overflow-y-auto">
          {children}
        </div>

        {footer && (
          <div className="flex flex-col sm:flex-row gap-4 border-t-2 border-gray-100 pt-4">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
