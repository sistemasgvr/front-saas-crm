import React, { FC, ReactNode } from 'react';
import { cn } from '@/src/lib/cn';

interface LabelProps {
  htmlFor?: string;
  children: ReactNode;
  className?: string;
  /** Campo obligatorio: agrega el asterisco rojo estándar. */
  required?: boolean;
}

const Label: FC<LabelProps> = ({ htmlFor, children, className, required = false }) => {
  return (
    <label
      htmlFor={htmlFor}
      className={cn('mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400', className)}
    >
      {children}
      {required ? (
        <span className="ml-0.5 text-error-500" aria-hidden="true">
          *
        </span>
      ) : null}
    </label>
  );
};

export default Label;
