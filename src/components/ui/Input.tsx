import { forwardRef } from 'react'
import { motion } from 'framer-motion'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, className = '', id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-cream-200 mb-2"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`
            w-full px-4 py-3 bg-surface-800 border rounded-xl
            text-cream-100 placeholder:text-cream-400/40
            focus:outline-none focus:ring-2 focus:ring-offset-0
            transition-all duration-200
            ${error
              ? 'border-rose-500/50 focus:border-rose-500 focus:ring-rose-500/20'
              : 'border-surface-600 focus:border-accent/50 focus:ring-accent/20'
            }
            ${className}
          `}
          {...props}
        />
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 text-sm text-rose-400"
          >
            {error}
          </motion.p>
        )}
        {hint && !error && (
          <p className="mt-2 text-sm text-cream-400/60">{hint}</p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'
