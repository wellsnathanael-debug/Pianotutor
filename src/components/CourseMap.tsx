import { COURSES } from '../content/courses'
import type { Lesson } from '../music/types'
import { courseStars, isLessonUnlocked, type Profile } from '../state/progress'
import { Stars } from './Stars'

const INPUT_LABELS = { touch: '👆 Touch', mic: '🎤 Microphone', midi: '🎹 MIDI' } as const

interface Props {
  profile: Profile
  onOpenLesson: (lesson: Lesson) => void
  onSwitchProfile: () => void
  onOpenSetup: () => void
}

export function CourseMap({ profile, onOpenLesson, onSwitchProfile, onOpenSetup }: Props) {
  const totalStars = Object.values(profile.stars).reduce((a, b) => a + b, 0)

  return (
    <div className="screen map-screen">
      <header className="map-header">
        <button className="profile-chip" onClick={onSwitchProfile} data-testid="switch-profile">
          <span className="profile-avatar small">{profile.avatar}</span>
          <span>{profile.name}</span>
        </button>
        <div className="map-title">
          <span className="logo-inline">🎹 PianoTutor</span>
        </div>
        <div className="map-header-right">
          <span className="total-stars">⭐ {totalStars}</span>
          <button className="btn ghost input-chip" onClick={onOpenSetup} data-testid="open-setup">
            {INPUT_LABELS[profile.input]}
          </button>
        </div>
      </header>

      <div className="course-list">
        {COURSES.map((course) => {
          const { earned, possible } = courseStars(profile, course.id)
          const unlocked = isLessonUnlocked(profile, course.lessons[0].id)
          return (
            <section
              key={course.id}
              className={`course-card ${unlocked ? '' : 'locked'}`}
              style={{ borderColor: course.color }}
            >
              <div className="course-info">
                <div className="course-emoji" style={{ background: `${course.color}33` }}>
                  {unlocked ? course.emoji : '🔒'}
                </div>
                <div>
                  <h2 style={{ color: course.color }}>{course.title}</h2>
                  <p className="muted">{course.subtitle}</p>
                  <p className="course-progress">
                    ⭐ {earned}/{possible}
                  </p>
                </div>
              </div>
              <div className="lesson-row">
                {course.lessons.map((lesson) => {
                  const lessonUnlocked = isLessonUnlocked(profile, lesson.id)
                  const stars = profile.stars[lesson.id] ?? 0
                  return (
                    <button
                      key={lesson.id}
                      className={`lesson-node ${lessonUnlocked ? '' : 'locked'} ${stars > 0 ? 'started' : ''}`}
                      style={lessonUnlocked ? { borderColor: course.color } : undefined}
                      disabled={!lessonUnlocked}
                      onClick={() => onOpenLesson(lesson)}
                      data-testid={`lesson-${lesson.id}`}
                    >
                      <span className="lesson-node-title">{lessonUnlocked ? lesson.title : '🔒'}</span>
                      {lessonUnlocked && <Stars count={stars} size={13} />}
                    </button>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>

      <footer className="map-footer muted">Free & open source · no ads · no subscriptions · made with 💛</footer>
    </div>
  )
}
