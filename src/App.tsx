import { useCallback, useState } from 'react'
import type { Lesson } from './music/types'
import { COURSES, findLesson } from './content/courses'
import {
  loadActiveProfileId,
  loadProfiles,
  saveActiveProfileId,
  saveProfiles,
  type Profile,
} from './state/progress'
import type { InputMethod } from './audio/noteInput'
import { ProfilePicker } from './components/ProfilePicker'
import { CourseMap } from './components/CourseMap'
import { LessonPlayer } from './components/LessonPlayer'
import { SetupWizard } from './components/SetupWizard'

export default function App() {
  const [profiles, setProfiles] = useState<Profile[]>(loadProfiles)
  const [activeId, setActiveId] = useState<string | null>(loadActiveProfileId)
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [showSetup, setShowSetup] = useState(false)

  const profile = profiles.find((p) => p.id === activeId) ?? null

  const persist = useCallback((next: Profile[]) => {
    setProfiles(next)
    saveProfiles(next)
  }, [])

  const updateProfile = useCallback(
    (id: string, patch: Partial<Profile>) => {
      setProfiles((prev) => {
        const next = prev.map((p) => (p.id === id ? { ...p, ...patch } : p))
        saveProfiles(next)
        return next
      })
    },
    [],
  )

  const pickProfile = (p: Profile) => {
    setActiveId(p.id)
    saveActiveProfileId(p.id)
  }

  const earnStars = useCallback(
    (lessonId: string, stars: number) => {
      if (!profile) return
      const best = Math.max(profile.stars[lessonId] ?? 0, stars)
      updateProfile(profile.id, { stars: { ...profile.stars, [lessonId]: best } })
    },
    [profile, updateProfile],
  )

  if (!profile) {
    return (
      <ProfilePicker
        profiles={profiles}
        onPick={pickProfile}
        onCreate={(p) => {
          persist([...profiles, p])
          pickProfile(p)
          setShowSetup(true)
        }}
      />
    )
  }

  if (lesson) {
    const found = findLesson(lesson.id)
    const course = found?.course ?? COURSES[0]
    return (
      <LessonPlayer
        course={course}
        lesson={lesson}
        profile={profile}
        onEarnStars={earnStars}
        onExit={() => setLesson(null)}
      />
    )
  }

  return (
    <>
      <CourseMap
        profile={profile}
        onOpenLesson={setLesson}
        onSwitchProfile={() => {
          setActiveId(null)
          saveActiveProfileId(null)
        }}
        onOpenSetup={() => setShowSetup(true)}
      />
      {showSetup && (
        <SetupWizard
          current={profile.input}
          onClose={() => setShowSetup(false)}
          onDone={(method: InputMethod) => {
            updateProfile(profile.id, { input: method })
            setShowSetup(false)
          }}
        />
      )}
    </>
  )
}
