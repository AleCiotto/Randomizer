export interface Player {
  id: number
  name: string
  score: number | null
  seeded: boolean
}

export type AdvancedStrategy = 'balanced' | 'seeded'
export type GenerationMode = 'random' | AdvancedStrategy

export interface TeamResult {
  teams: Player[][]
  mode: GenerationMode
}
