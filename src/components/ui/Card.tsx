import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  bordered?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  bordered = true,
  className = '',
  ...props
}) => {
  return (
    <div
      className={`bg-white rounded-3xl p-6 shadow-sm border-2 ${
        bordered ? 'border-gray-200' : 'border-transparent'
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
