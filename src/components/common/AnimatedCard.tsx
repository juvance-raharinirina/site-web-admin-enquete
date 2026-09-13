import React from 'react';

interface AnimatedCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  interactive?: boolean;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
}

export const AnimatedCard: React.FC<AnimatedCardProps> = ({
  children,
  interactive = true,
  className = '',
  onClick,
  ...props
}) => {
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl border border-slate-200 shadow-xs ${
        interactive
          ? 'transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md hover:border-slate-300 active:scale-[0.99] cursor-pointer'
          : 'transition-all duration-200 ease-out'
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
