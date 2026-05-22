import React from 'react';
import { Loader2 } from 'lucide-react';

const Button = ({ 
  children, 
  loading = false, 
  disabled = false, 
  type = 'button', 
  className = '', 
  onClick,
  ...props 
}) => {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      className={`flex items-center justify-center gap-2 transition-all duration-200 ${
        isDisabled ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'
      } ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
};

export default Button;
