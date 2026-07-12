export type Hand = 'R' | 'L'

export interface SongNote {
  /** MIDI note number (60 = middle C) */
  midi: number
  /** Start time in beats from the beginning of the song */
  start: number
  /** Length in beats */
  duration: number
  hand: Hand
  /** Suggested finger number 1-5, shown as a hint */
  finger?: number
}

export interface Song {
  id: string
  title: string
  bpm: number
  beatsPerBar: number
  notes: SongNote[]
}

export interface Lesson {
  id: string
  title: string
  subtitle: string
  song: Song
  /** Show letter names inside note heads (early lessons) */
  showLetters: boolean
}

export interface Course {
  id: string
  title: string
  subtitle: string
  emoji: string
  /** Accent color for the course card */
  color: string
  lessons: Lesson[]
}
