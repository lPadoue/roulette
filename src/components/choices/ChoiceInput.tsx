import { useState } from 'react'
import { motion } from 'framer-motion'
import { Button, Input } from '@/components/ui'
import { useChoices } from '@/hooks/useChoices'

export function ChoiceInput() {
  const [label, setLabel] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { createChoice } = useChoices()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!label.trim() || isSubmitting) return

    setIsSubmitting(true)
    const success = await createChoice(label.trim())
    if (success) {
      setLabel('')
    }
    setIsSubmitting(false)
  }

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-3"
    >
      <div className="flex-1">
        <Input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Ajouter un choix..."
          maxLength={100}
          disabled={isSubmitting}
        />
      </div>
      <Button
        type="submit"
        variant="primary"
        isLoading={isSubmitting}
        disabled={!label.trim()}
      >
        Ajouter
      </Button>
    </motion.form>
  )
}
