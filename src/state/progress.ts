import type { InputMethod } from '../audio/noteInput'
import { COURSES } from '../content/courses'

export interface Profile {
  id: string
  name: string
  avatar: string
  input: InputMethod
  /** lessonId -> best stars earned (1-3) */
  stars: Record<string, number>
}

const PROFILES_KEY = 'pianotutor.profiles.v1'
const ACTIVE_KEY = 'pianotutor.activeProfile.v1'

export function loadProfiles(): Profile[] {
  try {
    const raw = localStorage.getItem(PROFILES_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveProfiles(profiles: Profile[]): void {
  localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles))
}

export function loadActiveProfileId(): string | null {
  return localStorage.getItem(ACTIVE_KEY)
}

export function saveActiveProfileId(id: string | null): void {
  if (id === null) localStorage.removeItem(ACTIVE_KEY)
  else localStorage.setItem(ACTIVE_KEY, id)
}

export function createProfile(name: string, avatar: string): Profile {
  return {
    id: `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    name,
    avatar,
    input: 'touch',
    stars: {},
  }
}

/** Flattened lesson order across all courses, used for unlock progression. */
const LESSON_ORDER: string[] = COURSES.flatMap((c) => c.lessons.map((l) => l.id))

/** A lesson is unlocked when it's the very first, or the previous one has a star. */
export function isLessonUnlocked(profile: Profile, lessonId: string): boolean {
  const idx = LESSON_ORDER.indexOf(lessonId)
  if (idx <= 0) return true
  return (profile.stars[LESSON_ORDER[idx - 1]] ?? 0) >= 1
}

export function courseStars(profile: Profile, courseId: string): { earned: number; possible: number } {
  const course = COURSES.find((c) => c.id === courseId)
  if (!course) return { earned: 0, possible: 0 }
  return {
    earned: course.lessons.reduce((sum, l) => sum + (profile.stars[l.id] ?? 0), 0),
    possible: course.lessons.length * 3,
  }
}
