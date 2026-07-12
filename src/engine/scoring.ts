export interface PlayStats {
  /** Notes played correctly */
  hit: number
  /** Notes that scrolled past unplayed (tempo mode only) */
  missed: number
  /** Wrong keys pressed */
  wrong: number
}

export interface LessonResult extends PlayStats {
  /** 0-100 */
  accuracy: number
  /** 1-3. Finishing a lesson always earns at least 1 star. */
  stars: number
}

export function computeResult(stats: PlayStats): LessonResult {
  const total = stats.hit + stats.missed
  const hitRatio = total > 0 ? stats.hit / total : 0
  // Wrong presses dilute accuracy but each costs at most one hit's worth
  const attempts = stats.hit + stats.missed + stats.wrong
  const accuracy = attempts > 0 ? Math.round((stats.hit / attempts) * 100) : 0

  let stars = 1
  if (hitRatio >= 0.7 && accuracy >= 60) stars = 2
  if (hitRatio >= 0.95 && accuracy >= 85) stars = 3
  return { ...stats, accuracy, stars }
}
