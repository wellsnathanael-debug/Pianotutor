import { describe, expect, it } from 'vitest'
import { melody } from './builder'
import { COURSES } from './courses'

describe('melody builder', () => {
  it('parses notes with default octave and duration', () => {
    const notes = melody('R', 4, 'C D E')
    expect(notes).toEqual([
      { midi: 60, start: 0, duration: 1, hand: 'R' },
      { midi: 62, start: 1, duration: 1, hand: 'R' },
      { midi: 64, start: 2, duration: 1, hand: 'R' },
    ])
  })

  it('parses explicit octaves, durations, fingers, sharps and rests', () => {
    const notes = melody('L', 3, 'G2:2 R:1 F#:0.5/2')
    expect(notes).toEqual([
      { midi: 43, start: 0, duration: 2, hand: 'L' },
      { midi: 54, start: 3, duration: 0.5, hand: 'L', finger: 2 },
    ])
  })

  it('ignores bar separators', () => {
    expect(melody('R', 4, 'C | D')).toHaveLength(2)
  })

  it('rejects malformed tokens', () => {
    expect(() => melody('R', 4, 'C X9')).toThrow()
  })
})

describe('course content', () => {
  it('has courses with lessons', () => {
    expect(COURSES.length).toBeGreaterThanOrEqual(4)
    for (const course of COURSES) {
      expect(course.lessons.length).toBeGreaterThan(0)
    }
  })

  it('has unique lesson and song ids', () => {
    const ids = COURSES.flatMap((c) => c.lessons.map((l) => l.id))
    expect(new Set(ids).size).toBe(ids.length)
    const songIds = COURSES.flatMap((c) => c.lessons.map((l) => l.song.id))
    expect(new Set(songIds).size).toBe(songIds.length)
  })

  it('keeps every song inside a playable range (A0..C8)', () => {
    for (const course of COURSES) {
      for (const lesson of course.lessons) {
        for (const note of lesson.song.notes) {
          expect(note.midi).toBeGreaterThanOrEqual(21)
          expect(note.midi).toBeLessThanOrEqual(108)
          expect(note.duration).toBeGreaterThan(0)
          expect(note.start).toBeGreaterThanOrEqual(0)
        }
      }
    }
  })

  it('never asks two notes of the same pitch to sound at the same time', () => {
    for (const course of COURSES) {
      for (const lesson of course.lessons) {
        const seen = new Set<string>()
        for (const note of lesson.song.notes) {
          const key = `${note.start}:${note.midi}`
          expect(seen.has(key), `${lesson.id} duplicates ${key}`).toBe(false)
          seen.add(key)
        }
      }
    }
  })
})
