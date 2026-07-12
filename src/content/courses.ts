import type { Course } from '../music/types'
import { melody, song } from './builder'

// ---------------------------------------------------------------------------
// Course 1 — First Notes (right hand: C D E)
// ---------------------------------------------------------------------------

const meetMiddleC = song(
  'meet-middle-c',
  'Meet Middle C',
  70,
  4,
  melody('R', 4, 'C/1:2 R C:2 R | C C:2 R C:4'),
)

const cAndD = song(
  'c-and-d',
  'C and D',
  75,
  4,
  melody('R', 4, 'C/1 C D/2 D | C C D:2 | C D C D | C:2 D:2 | C:4'),
)

const threeNotes = song(
  'three-notes',
  'Three Note March',
  80,
  4,
  melody('R', 4, 'C/1 D/2 E/3 E | E D C:2 | E E D D | C:4 | C D E D | C:4'),
)

const hotCrossBuns = song(
  'hot-cross-buns',
  'Hot Cross Buns',
  85,
  4,
  melody('R', 4, 'E/3 D C:2 | E D C:2 | C:0.5 C:0.5 C:0.5 C:0.5 D:0.5 D:0.5 D:0.5 D:0.5 | E D C:2'),
)

const maryLamb = song(
  'mary-lamb',
  'Mary Had a Little Lamb',
  95,
  4,
  melody(
    'R',
    4,
    'E/3 D C D | E E E:2 | D D D:2 | E E E:2 | E D C D | E E E E | D D E D | C:4',
  ),
)

// ---------------------------------------------------------------------------
// Course 2 — Five Fingers (right hand: C D E F G)
// ---------------------------------------------------------------------------

const fAndG = song(
  'f-and-g',
  'F and G Join In',
  85,
  4,
  melody('R', 4, 'C/1 D/2 E/3 F/4 | G/5:2 G:2 | G F E D | C:4 | C E G E | C:4'),
)

const fiveFingerFun = song(
  'five-finger-fun',
  'Five Finger Fun',
  95,
  4,
  melody('R', 4, 'C/1 E/3 G/5 E | C E G:2 | D/2 F/4 G F | D F G:2 | G F E D | C:4'),
)

const odeToJoy = song(
  'ode-to-joy',
  'Ode to Joy',
  100,
  4,
  melody(
    'R',
    4,
    'E/3 E F G | G F E D | C C D E | E:1.5 D:0.5 D:2 | E E F G | G F E D | C C D E | D:1.5 C:0.5 C:2',
  ),
)

const londonBridge = song(
  'london-bridge',
  'London Bridge',
  100,
  4,
  melody(
    'R',
    4,
    'G/5:1.5 A:0.5 G F | E F G:2 | D/2 E F:2 | E F G:2 | G:1.5 A:0.5 G F | E F G:2 | D:2 G:2 | E C:3',
  ),
)

const rowYourBoat = song(
  'row-your-boat',
  'Row, Row, Row Your Boat',
  90,
  6,
  melody(
    'R',
    4,
    'C/1:2 C:2 C:1.5 D:0.5 E:2 | E:1.5 D:0.5 E:1.5 F:0.5 G:4 R:2 | C5:1 C5:1 C5:1 G:1 G:1 G:1 | E:1 E:1 E:1 C:1 C:1 C:1 | G:1.5 F:0.5 E:1.5 D:0.5 C:4',
  ),
)

const theSaints = song(
  'the-saints',
  'When the Saints Go Marching In',
  110,
  4,
  melody(
    'R',
    4,
    'C/1 E F | G:4 | R C E F | G:4 | R C E F | G:2 E:2 | C:2 E:2 | D:4 | R E E D | C:2 C:2 | E:2 G:2 G:1 F:3 | E F | G:2 E:2 C:2 D:2 | C:4',
    1,
  ),
)

// ---------------------------------------------------------------------------
// Course 3 — Left Hand (bass clef: C3 position, fingers 5..1 = C..G)
// ---------------------------------------------------------------------------

const leftHello = song(
  'left-hello',
  'Left Hand Says Hello',
  75,
  4,
  melody('L', 3, 'C/5 D/4 E/3 F/2 | G/1:2 G:2 | G F E D | C:4'),
)

const bassPatterns = song(
  'bass-patterns',
  'Bass Cat Patterns',
  85,
  4,
  melody('L', 3, 'C/5 E/3 G/1 E | C E G:2 | G E C E | G:2 C:2 | C E G E | C:4'),
)

const frereJacques = song(
  'frere-jacques',
  'Frère Jacques',
  95,
  4,
  melody(
    'L',
    3,
    'C/5 D E C | C D E C | E F G:2 | E F G:2 | G:0.5 A:0.5 G:0.5 F:0.5 E C | G:0.5 A:0.5 G:0.5 F:0.5 E C | C G2 C:2 | C G2 C:2',
  ),
)

const odeToJoyLeft = song(
  'ode-to-joy-left',
  'Ode to Joy (Left Hand)',
  95,
  4,
  melody(
    'L',
    3,
    'E/3 E F G | G F E D | C C D E | E:1.5 D:0.5 D:2 | E E F G | G F E D | C C D E | D:1.5 C:0.5 C:2',
  ),
)

// ---------------------------------------------------------------------------
// Course 4 — Big Songs (full songs, some with both hands)
// ---------------------------------------------------------------------------

const jingleBells = song(
  'jingle-bells',
  'Jingle Bells',
  110,
  4,
  melody(
    'R',
    4,
    'E/3 E E:2 | E E E:2 | E G C:1.5 D:0.5 | E:4 | F F F:1.5 F:0.5 | F E E E:0.5 E:0.5 | G G F D | C:4',
  ),
)

const happyBirthday = song(
  'happy-birthday',
  'Happy Birthday',
  100,
  3,
  melody(
    'R',
    4,
    'G/2:0.75 G:0.25 | A G C5 | B:2 G:0.75 G:0.25 | A G D5 | C5:2 G:0.75 G:0.25 | G5 E5 C5 | B A F5:0.75 F5:0.25 | E5 C5 D5 | C5:2',
  ),
)

const twinkleBoth = song(
  'twinkle-both',
  'Twinkle Twinkle (Both Hands)',
  85,
  4,
  melody(
    'R',
    4,
    'C/1 C G G | A A G:2 | F F E E | D D C:2 | G G F F | E E D:2 | G G F F | E E D:2 | C C G G | A A G:2 | F F E E | D D C:2',
  ),
  melody(
    'L',
    3,
    'C:4 | F:2 C:2 | F:2 C:2 | G2:2 C:2 | C:2 G2:2 | C:2 G2:2 | C:2 G2:2 | C:2 G2:2 | C:4 | F:2 C:2 | F:2 C:2 | G2:2 C:2',
  ),
)

const saintsBoth = song(
  'saints-both',
  'Saints Finale (Both Hands)',
  110,
  4,
  melody(
    'R',
    4,
    'C E F | G:4 | R C E F | G:4 | R C E F | G:2 E:2 | C:2 E:2 | D:4 | R E E D | C:2 C:2 | E:2 G:2 G:1 F:3 | E F | G:2 E:2 C:2 D:2 | C:4',
    1,
  ),
  melody('L', 3, 'R:4 | C:2 G2:2 | R:4 | C:2 G2:2 | R:12 | G2:2 B2:2 | R:12 | F:4 | R:2 | C:2 G2:2 C:2 G2:2 | C:4', 0),
)

// ---------------------------------------------------------------------------

export const COURSES: Course[] = [
  {
    id: 'first-notes',
    title: 'First Notes',
    subtitle: 'Middle C, D and E with your right hand',
    emoji: '🐣',
    color: '#5ec8f8',
    lessons: [
      { id: 'l1-1', title: 'Meet Middle C', subtitle: 'Find C and make it sing', song: meetMiddleC, showLetters: true },
      { id: 'l1-2', title: 'C and D', subtitle: 'Two fingers, two notes', song: cAndD, showLetters: true },
      { id: 'l1-3', title: 'Three Note March', subtitle: 'C, D and E together', song: threeNotes, showLetters: true },
      { id: 'l1-4', title: 'Hot Cross Buns', subtitle: 'Your first real song!', song: hotCrossBuns, showLetters: true },
      { id: 'l1-5', title: 'Mary Had a Little Lamb', subtitle: 'A classic favorite', song: maryLamb, showLetters: true },
    ],
  },
  {
    id: 'five-fingers',
    title: 'Five Fingers',
    subtitle: 'The whole C position: C D E F G',
    emoji: '🖐️',
    color: '#8f7bff',
    lessons: [
      { id: 'l2-1', title: 'F and G Join In', subtitle: 'Five notes under five fingers', song: fAndG, showLetters: true },
      { id: 'l2-2', title: 'Five Finger Fun', subtitle: 'Skips and steps', song: fiveFingerFun, showLetters: true },
      { id: 'l2-3', title: 'Ode to Joy', subtitle: 'Beethoven, no less!', song: odeToJoy, showLetters: true },
      { id: 'l2-4', title: 'London Bridge', subtitle: 'Falling down in C major', song: londonBridge, showLetters: false },
      { id: 'l2-5', title: 'Row, Row, Row Your Boat', subtitle: 'Gently down the stream', song: rowYourBoat, showLetters: false },
      { id: 'l2-6', title: 'When the Saints', subtitle: 'March those fingers in', song: theSaints, showLetters: false },
    ],
  },
  {
    id: 'left-hand',
    title: 'Left Hand',
    subtitle: 'Reading the bass clef',
    emoji: '🐻',
    color: '#ff9f43',
    lessons: [
      { id: 'l3-1', title: 'Left Hand Says Hello', subtitle: 'Pinky on C, one note per finger', song: leftHello, showLetters: true },
      { id: 'l3-2', title: 'Bass Cat Patterns', subtitle: 'Jumping between C, E and G', song: bassPatterns, showLetters: true },
      { id: 'l3-3', title: 'Frère Jacques', subtitle: 'Are you sleeping, left hand?', song: frereJacques, showLetters: true },
      { id: 'l3-4', title: 'Ode to Joy (Left Hand)', subtitle: 'Beethoven for the bass', song: odeToJoyLeft, showLetters: false },
    ],
  },
  {
    id: 'big-songs',
    title: 'Big Songs',
    subtitle: 'Full songs — some use both hands!',
    emoji: '🌟',
    color: '#ff6b9d',
    lessons: [
      { id: 'l4-1', title: 'Jingle Bells', subtitle: 'All the way!', song: jingleBells, showLetters: false },
      { id: 'l4-2', title: 'Happy Birthday', subtitle: 'Never pay for this song again', song: happyBirthday, showLetters: false },
      { id: 'l4-3', title: 'Twinkle Twinkle (Both Hands)', subtitle: 'Left hand joins the melody', song: twinkleBoth, showLetters: false },
      { id: 'l4-4', title: 'Saints Finale (Both Hands)', subtitle: 'The graduation song', song: saintsBoth, showLetters: false },
    ],
  },
]

export function findLesson(lessonId: string): { course: Course; lesson: Course['lessons'][number] } | null {
  for (const course of COURSES) {
    const lesson = course.lessons.find((l) => l.id === lessonId)
    if (lesson) return { course, lesson }
  }
  return null
}
