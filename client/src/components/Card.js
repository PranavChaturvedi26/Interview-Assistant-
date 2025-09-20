import React from 'react';

const Card = ({ 
  children, 
  variant = 'default',
  padding = 'md',
  shadow = 'md',
  className = '',
  header,
  footer,
  ...props 
}) => {
  const baseClasses = 'bg-white rounded-xl border border-gray-200';
  
  const variants = {
    default: '',
    highlight: 'border-l-4 border-indigo-500',
    success: 'border-l-4 border-green-500',
    warning: 'border-l-4 border-orange-500',
    danger: 'border-l-4 border-red-500',
    gradient: 'bg-gradient-primary text-white border-none',
  };

  const paddings = {
    none: '',
    sm: 'p-3',
    md: 'p-6',
    lg: 'p-8',
  };

  const shadows = {
    none: '',
    sm: 'shadow-sm',
    md: 'shadow-md',
    lg: 'shadow-lg',
    xl: 'shadow-xl',
    '2xl': 'shadow-2xl',
  };

  const classes = `${baseClasses} ${variants[variant]} ${paddings[padding]} ${shadows[shadow]} ${className}`;

  return (
    <div className={classes} {...props}>
      {header && (
        <div className="border-b border-gray-200 pb-4 mb-4">
          {header}
        </div>
      )}
      
      <div className="flex-1">
        {children}
      </div>
      
      {footer && (
        <div className="border-t border-gray-200 pt-4 mt-4">
          {footer}
        </div>
      )}
    </div>
  );
};

export default Card;