import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import type { SongPlayer, PlayerNote } from '../engine/songPlayer'
import { diatonicStep, noteLetter } from '../music/theory'

// Visual constants (CSS pixels)
const S = 14 // staff line spacing
const PX_PER_BEAT = 96
const PLAY_LINE_X = 150
const TREBLE_BOTTOM_STEP = diatonicStep(64) // E4, bottom line of treble staff
const BASS_BOTTOM_STEP = diatonicStep(43) // G2, bottom line of bass staff

const COLORS = {
  staffLine: 'rgba(255,255,255,0.28)',
  barLine: 'rgba(255,255,255,0.15)',
  playLine: '#ffd166',
  right: '#4dabff',
  left: '#ff9f43',
  hit: '#36d399',
  missed: 'rgba(255,255,255,0.25)',
  letter: '#0b1035',
}

export interface StaffEffects {
  /** timestamp (performance.now) of the last wrong press, for a red flash */
  wrongAt: number
  /** timestamp + midi of the last hit, for a green pulse at the play line */
  hitAt: number
  hitMidi: number
}

export interface StaffHandle {
  draw: () => void
}

interface Props {
  player: SongPlayer
  showLetters: boolean
  effects: React.MutableRefObject<StaffEffects>
}

/**
 * Canvas that draws the scrolling staff, Simply Piano style: notes travel
 * right-to-left toward a fixed play line. The parent owns the animation
 * loop and calls handle.draw() each frame after ticking the SongPlayer.
 */
export const StaffRenderer = forwardRef<StaffHandle, Props>(function StaffRenderer(
  { player, showLetters, effects },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hasBass = player.notes.some((n) => n.hand === 'L')
  const hasTreble = player.notes.some((n) => n.hand === 'R') || !hasBass

  const cssHeight = hasBass && hasTreble ? 300 : 200

  const draw = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    const cssWidth = canvas.clientWidth
    if (canvas.width !== Math.round(cssWidth * dpr) || canvas.height !== Math.round(cssHeight * dpr)) {
      canvas.width = Math.round(cssWidth * dpr)
      canvas.height = Math.round(cssHeight * dpr)
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, cssWidth, cssHeight)

    // Vertical layout: one or two staves centered in the canvas
    const staffHeight = 4 * S
    const gap = 5 * S
    let trebleBottomY: number
    let bassBottomY: number
    if (hasBass && hasTreble) {
      const totalH = staffHeight * 2 + gap
      const top = (cssHeight - totalH) / 2
      trebleBottomY = top + staffHeight
      bassBottomY = top + staffHeight + gap + staffHeight
    } else {
      const top = (cssHeight - staffHeight) / 2
      trebleBottomY = top + staffHeight
      bassBottomY = trebleBottomY // single staff: same lines, bass clef drawn instead
    }

    const staves: Array<{ bottomY: number; bottomStep: number; clef: 'treble' | 'bass' }> = []
    if (hasTreble) staves.push({ bottomY: trebleBottomY, bottomStep: TREBLE_BOTTOM_STEP, clef: 'treble' })
    if (hasBass) staves.push({ bottomY: bassBottomY, bottomStep: BASS_BOTTOM_STEP, clef: 'bass' })

    // Staff lines
    ctx.lineWidth = 1.5
    ctx.strokeStyle = COLORS.staffLine
    for (const st of staves) {
      for (let i = 0; i < 5; i++) {
        const y = st.bottomY - i * S
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(cssWidth, y)
        ctx.stroke()
      }
    }

    // Bar lines scroll with the music
    const pos = player.position
    const bpb = player.song.beatsPerBar
    const firstVisibleBeat = Math.floor((pos - PLAY_LINE_X / PX_PER_BEAT) / bpb) * bpb
    ctx.strokeStyle = COLORS.barLine
    ctx.lineWidth = 1.5
    for (let beat = Math.max(0, firstVisibleBeat); ; beat += bpb) {
      const x = PLAY_LINE_X + (beat - pos) * PX_PER_BEAT
      if (x > cssWidth + 20) break
      for (const st of staves) {
        ctx.beginPath()
        ctx.moveTo(x, st.bottomY - staffHeight)
        ctx.lineTo(x, st.bottomY)
        ctx.stroke()
      }
    }

    // Clefs (static, far left)
    ctx.fillStyle = 'rgba(255,255,255,0.75)'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    for (const st of staves) {
      if (st.clef === 'treble') {
        ctx.font = `${S * 5.4}px serif`
        ctx.fillText('\u{1D11E}', 26, st.bottomY - S) // centered on the G line
      } else {
        ctx.font = `${S * 3.6}px serif`
        ctx.fillText('\u{1D122}', 26, st.bottomY - 2.5 * S)
      }
    }

    // Play line with a soft glow
    const now = performance.now()
    const wrongAge = now - effects.current.wrongAt
    const hitAge = now - effects.current.hitAt
    ctx.save()
    if (wrongAge < 300) {
      ctx.strokeStyle = `rgba(255,90,90,${1 - wrongAge / 300})`
      ctx.lineWidth = 5
    } else {
      ctx.strokeStyle = COLORS.playLine
      ctx.lineWidth = 3
    }
    ctx.shadowColor = wrongAge < 300 ? '#ff5a5a' : COLORS.playLine
    ctx.shadowBlur = 12
    ctx.beginPath()
    ctx.moveTo(PLAY_LINE_X, 14)
    ctx.lineTo(PLAY_LINE_X, cssHeight - 14)
    ctx.stroke()
    ctx.restore()

    // Notes
    const targets = player.mode === 'wait' ? player.targetNotes : []
    for (const n of player.notes) {
      const x = PLAY_LINE_X + (n.start - pos) * PX_PER_BEAT
      if (x < -60 || x > cssWidth + 60) continue
      const st = n.hand === 'L' && hasBass ? staves[staves.length - 1] : staves[0]
      drawNote(ctx, n, x, st.bottomY, st.bottomStep, {
        showLetters,
        isTarget: targets.some((t) => t.index === n.index),
        waiting: player.waiting,
        now,
      })
    }

    // Green pulse at the play line on a hit
    if (hitAge < 350) {
      const p = hitAge / 350
      const st = staves[0]
      const y = yForMidi(effects.current.hitMidi, st.bottomY, st.bottomStep)
      ctx.beginPath()
      ctx.arc(PLAY_LINE_X, y, 14 + p * 26, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(54,211,153,${0.8 * (1 - p)})`
      ctx.lineWidth = 4
      ctx.stroke()
    }
  }

  useImperativeHandle(ref, () => ({ draw }))

  useEffect(() => {
    draw()
    const onResize = () => draw()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player])

  return <canvas ref={canvasRef} className="staff-canvas" style={{ height: cssHeight }} />
})

function yForMidi(midi: number, bottomY: number, bottomStep: number): number {
  return bottomY - ((diatonicStep(midi) - bottomStep) * S) / 2
}

interface NoteDrawOpts {
  showLetters: boolean
  isTarget: boolean
  waiting: boolean
  now: number
}

function drawNote(
  ctx: CanvasRenderingContext2D,
  n: PlayerNote,
  x: number,
  bottomY: number,
  bottomStep: number,
  opts: NoteDrawOpts,
): void {
  const y = yForMidi(n.midi, bottomY, bottomStep)
  const letter = noteLetter(n.midi)
  const sharp = letter.includes('#')

  let color = n.hand === 'L' ? COLORS.left : COLORS.right
  if (n.state === 'hit') color = COLORS.hit
  if (n.state === 'missed') color = COLORS.missed

  // Fade notes out after they pass the play line
  let alpha = 1
  if (x < PLAY_LINE_X) alpha = Math.max(0, (x - 20) / (PLAY_LINE_X - 20))
  ctx.save()
  ctx.globalAlpha = alpha

  // Ledger lines
  const offset = diatonicStep(n.midi) - bottomStep // in half-spaces from bottom line
  ctx.strokeStyle = COLORS.staffLine
  ctx.lineWidth = 1.5
  for (let o = -2; o >= offset; o -= 2) drawLedger(ctx, x, bottomY - (o * S) / 2)
  for (let o = 10; o <= offset; o += 2) drawLedger(ctx, x, bottomY - (o * S) / 2)

  // Target pulse ring while waiting
  if (opts.isTarget && opts.waiting) {
    const p = (opts.now % 900) / 900
    ctx.beginPath()
    ctx.arc(x, y, S * 0.9 + p * 8, 0, Math.PI * 2)
    ctx.strokeStyle = `rgba(255,209,102,${0.7 * (1 - p)})`
    ctx.lineWidth = 3
    ctx.stroke()
  }

  const hollow = n.duration >= 2
  const wholeNote = n.duration >= 4

  // Stem
  if (!wholeNote) {
    const stemUp = y >= bottomY - 2 * S
    ctx.strokeStyle = color
    ctx.lineWidth = 2.2
    ctx.beginPath()
    if (stemUp) {
      ctx.moveTo(x + S * 0.6, y - 2)
      ctx.lineTo(x + S * 0.6, y - S * 3)
    } else {
      ctx.moveTo(x - S * 0.6, y + 2)
      ctx.lineTo(x - S * 0.6, y + S * 3)
    }
    ctx.stroke()
  }

  // Head
  ctx.beginPath()
  ctx.ellipse(x, y, S * 0.68, S * 0.55, -0.3, 0, Math.PI * 2)
  ctx.fillStyle = color
  if (hollow) {
    ctx.lineWidth = 2.5
    ctx.strokeStyle = color
    ctx.stroke()
    // faint fill so the letter stays readable
    ctx.globalAlpha = alpha * 0.25
    ctx.fill()
    ctx.globalAlpha = alpha
  } else {
    ctx.fill()
  }

  // Dotted notes
  const frac = n.duration % 1
  if (Math.abs(n.duration - 1.5) < 0.01 || Math.abs(n.duration - 3) < 0.01 || Math.abs(frac - 0.5) < 0.01) {
    ctx.beginPath()
    ctx.arc(x + S * 1.1, y - S * 0.25, 2.5, 0, Math.PI * 2)
    ctx.fill()
  }

  // Sharp sign
  if (sharp) {
    ctx.fillStyle = color
    ctx.font = `bold ${S * 1.3}px serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('♯', x - S * 1.5, y)
  }

  // Letter inside the head
  if (opts.showLetters) {
    ctx.fillStyle = hollow ? '#ffffff' : COLORS.letter
    ctx.font = `bold ${S * 0.85}px system-ui, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(letter[0], x, y + 0.5)
  }

  // Finger hint
  if (n.finger && n.state === 'upcoming') {
    ctx.fillStyle = 'rgba(255,255,255,0.6)'
    ctx.font = `${S * 0.8}px system-ui, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const stemUp = y >= bottomY - 2 * S
    ctx.fillText(String(n.finger), x, stemUp ? y - S * 3.9 : y + S * 3.9)
  }

  ctx.restore()
}

function drawLedger(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.beginPath()
  ctx.moveTo(x - S * 1.1, y)
  ctx.lineTo(x + S * 1.1, y)
  ctx.stroke()
}
