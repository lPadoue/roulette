import { motion } from 'framer-motion'
import { pageTransition } from '@/utils/animations'

interface PageContainerProps {
  children: React.ReactNode
  className?: string
  centered?: boolean
}

export function PageContainer({
  children,
  className = '',
  centered = false,
}: PageContainerProps) {
  return (
    <motion.div
      variants={pageTransition}
      initial="initial"
      animate="animate"
      exit="exit"
      className={`
        min-h-screen w-full px-4 py-8 md:px-8 md:py-12
        ${centered ? 'flex flex-col items-center justify-center' : ''}
        ${className}
      `}
    >
      <div className="w-full max-w-4xl mx-auto">
        {children}
      </div>
      <div className="noise-overlay" />
    </motion.div>
  )
}
