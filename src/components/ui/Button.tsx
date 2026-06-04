import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'success' | 'danger' | 'secondary' | 'outline';
  fullWidth?: boolean;
  size?: 'normal' | 'large';
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  fullWidth = false,
  size = 'normal',
  className = '',
  ...props
}) => {
  // Estilo base com transições suaves e anéis de foco acessíveis
  const baseStyles = 'inline-flex items-center justify-center font-bold rounded-2xl transition-all duration-200 border-2 active:scale-95 disabled:opacity-50 disabled:pointer-events-none select-none';
  
  // Cores de alto contraste semânticas para idosos
  const variantStyles = {
    primary: 'bg-brand-dark text-white border-brand-dark hover:bg-slate-800',
    success: 'bg-brand-green text-white border-brand-green hover:bg-emerald-700',
    danger: 'bg-brand-red text-white border-brand-red hover:bg-red-700',
    secondary: 'bg-gray-200 text-brand-dark border-gray-200 hover:bg-gray-300',
    outline: 'bg-transparent text-brand-dark border-brand-dark hover:bg-gray-100',
  };

  // Tamanhos grandes que garantem touch target (mínimo 56px de altura)
  const sizeStyles = {
    normal: 'touch-target text-base px-6 py-3', // min-height: 56px
    large: 'min-h-[72px] text-lg px-8 py-4',   // min-height: 72px (usado para o botão de confirmação de alarme)
  };

  const widthStyle = fullWidth ? 'w-full' : '';

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${widthStyle} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
