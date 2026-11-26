import React from 'react';

const VARIANTS = {
  white: 'bg-white border-slate-100/80 shadow-pastel-card',
  blue: 'bg-[#F0F6FF] border-[#BDE0FE]/60 shadow-pastel text-slate-800',
  pink: 'bg-[#FFF0F6] border-[#FFCCD5]/70 shadow-pastel-pink text-slate-800',
  green: 'bg-[#F2FBF0] border-[#CAFFBF]/80 text-slate-800',
  yellow: 'bg-[#FEFDE8] border-[#FDFFB6] text-slate-800',
  purple: 'bg-[#F7F0FF] border-[#E8D4FF] text-slate-800'
};

export const Card = ({
  variant = 'white',
  title,
  subtitle,
  icon: Icon,
  action,
  children,
  className = '',
  onClick
}) => {
  const variantClass = VARIANTS[variant] || VARIANTS.white;

  return (
    <div
      onClick={onClick}
      className={`rounded-3xl p-6 border transition-all duration-200 ${variantClass} ${
        onClick ? 'cursor-pointer hover:shadow-md hover:-translate-y-0.5' : ''
      } ${className}`}
    >
      {(title || subtitle || Icon || action) && (
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            {Icon && (
              <div className="p-3 rounded-2xl bg-white/80 shadow-sm text-slate-700 flex items-center justify-center">
                {React.isValidElement(Icon) ? Icon : <Icon size={22} />}
              </div>
            )}
            <div>
              {title && <h4 className="text-lg font-bold text-slate-800">{title}</h4>}
              {subtitle && <p className="text-xs text-slate-500 font-medium mt-0.5">{subtitle}</p>}
            </div>
          </div>
          {action && <div className="flex items-center">{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
};

export default Card;

