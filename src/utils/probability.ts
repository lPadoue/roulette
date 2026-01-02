import { BASE_WEIGHT, MIN_WEIGHT, VOTE_WEIGHTS } from '@/lib/constants'
import type { Choice, Vote, ChoiceWithWeight } from '@/lib/types'

export function calculateWeights(choices: Choice[], votes: Vote[]): ChoiceWithWeight[] {
  const choicesWithWeight = choices.map(choice => {
    const choiceVotes = votes.filter(v => v.choice_id === choice.id)

    let weight = BASE_WEIGHT
    const voteCount = {
      plus_plus: 0,
      plus: 0,
      minus: 0,
    }

    choiceVotes.forEach(vote => {
      weight += VOTE_WEIGHTS[vote.vote_type]
      voteCount[vote.vote_type]++
    })

    weight = Math.max(MIN_WEIGHT, weight)

    return {
      ...choice,
      weight,
      percentage: 0,
      voteCount,
    }
  })

  const totalWeight = choicesWithWeight.reduce((sum, c) => sum + c.weight, 0)

  return choicesWithWeight.map(c => ({
    ...c,
    percentage: totalWeight > 0 ? (c.weight / totalWeight) * 100 : 0,
  }))
}

export function selectWeightedRandom(weights: ChoiceWithWeight[]): ChoiceWithWeight {
  const totalWeight = weights.reduce((sum, w) => sum + w.weight, 0)
  let random = Math.random() * totalWeight

  for (const choice of weights) {
    random -= choice.weight
    if (random <= 0) return choice
  }

  return weights[weights.length - 1]
}

export function getRotationForChoice(
  weights: ChoiceWithWeight[],
  winnerId: string,
  extraSpins: number = 5
): number {
  let startAngle = 0
  let targetAngle = 0

  for (const choice of weights) {
    const sweepAngle = (choice.percentage / 100) * 360

    if (choice.id === winnerId) {
      targetAngle = startAngle + sweepAngle / 2
      break
    }

    startAngle += sweepAngle
  }

  const baseRotation = extraSpins * 360
  const finalRotation = baseRotation + (360 - targetAngle)

  return finalRotation
}
