import { getAllDays } from './curriculum'
import type { DiagramConfig, Question, WorkedStep } from './types'

export const CLEARS_AFTER_STREAK = 2

export interface MisconceptionDef {
  id: string
  title: string
  trap: string
  topicMatch: string[]
  reteach: {
    blurb: string
    trick: string
    diagram: DiagramConfig
    steps: WorkedStep[]
  }
}

/** Topic-keyword → misconception catalog. First match wins. */
export const MISCONCEPTION_CATALOG: MisconceptionDef[] = [
  {
    id: 'make-ten-pair',
    title: 'Make-10 Buddy Miss',
    trap: 'Adding left-to-right and missing a make-10 pair',
    topicMatch: ['Making 10', 'Making Tens', 'Friends of 10', 'make-10', 'Make-10'],
    reteach: {
      blurb: 'Champions hunt for buddy pairs that make 10 before they add anything else.',
      trick: 'Circle a make-10 pair first, glue it into a 10, then add what is left.',
      diagram: { kind: 'pairing', values: [10], caption: 'Find the 10-buddies!' },
      steps: [
        { title: 'Scan', body: 'Look at every number. Do any two make exactly 10?' },
        { title: 'Glue', body: 'Put those buddies together to make one neat 10.' },
        { title: 'Finish', body: 'Add the leftover numbers to that 10.' },
      ],
    },
  },
  {
    id: 'hundred-buddy',
    title: 'Hundred Buddy Miss',
    trap: 'Forgetting the tens/ones buddy rule to make 100',
    topicMatch: ['Making Hundred', 'Making 100', 'Hundred'],
    reteach: {
      blurb: 'A hundred-buddy fills the gap to 100. Ones make 10; tens make 9.',
      trick: 'Ones digits add to 10, tens digits add to 9 (unless ones are 0).',
      diagram: { kind: 'number-line', values: [0, 37, 100], highlight: [100] },
      steps: [
        { title: 'Ones', body: 'What ones digit makes 10 with the ones you have?' },
        { title: 'Tens', body: 'What tens digit makes 9 with the tens you have?' },
        { title: 'Check', body: 'Add your number + buddy. Do you land on 100?' },
      ],
    },
  },
  {
    id: 'number-line-jump',
    title: 'Jump Direction Mix-Up',
    trap: 'Mixing + and − jumps or skipping the tens hop',
    topicMatch: ['Number Line', 'Jumps'],
    reteach: {
      blurb: 'Big tens jumps first, then tiny ones hops — and watch the sign!',
      trick: 'Break the jump into ±10s, then ±ones. Do one hop at a time.',
      diagram: { kind: 'number-line', values: [20, 30, 34], highlight: [30, 34] },
      steps: [
        { title: 'Split', body: 'Split the jump into tens and ones.' },
        { title: 'Tens hop', body: 'Jump the tens first to a friendly landmark.' },
        { title: 'Ones hop', body: 'Finish with the ones. Check the direction (+ or −).' },
      ],
    },
  },
  {
    id: 'parity-flip',
    title: 'Odd/Even Mix-Up',
    trap: 'Thinking three odds make even, or ignoring the ones digit',
    topicMatch: ['Odd', 'Even', 'Parity'],
    reteach: {
      blurb: 'Only the ones digit decides odd/even. Odd+Odd=Even. Even+Odd=Odd.',
      trick: 'Look at the ones digit. Track parity after every add or subtract.',
      diagram: { kind: 'pairing', values: [7], caption: '3 pairs + 1 left = odd' },
      steps: [
        { title: 'Ones digit', body: '0,2,4,6,8 even · 1,3,5,7,9 odd.' },
        { title: 'Combine', body: 'Odd+Odd=Even. Even+Odd=Odd. Even+Even=Even.' },
        { title: 'Story check', body: 'After each story action, ask: still even or now odd?' },
      ],
    },
  },
  {
    id: 'cycle-remainder',
    title: 'Cycle Remainder Trap',
    trap: 'Forgetting remainder 0 means the LAST item in the cycle',
    topicMatch: ['Cycle', 'Repeating', 'Bead', 'Remainder', 'Sequence', 'Pattern'],
    reteach: {
      blurb: 'Repeating patterns use remainder thinking — rem 0 is the last color!',
      trick: 'Divide the position by cycle length. Rem 0 → last item; rem 1 → first.',
      diagram: { kind: 'cycle-beads', labels: ['R', 'G', 'B'], highlight: [6] },
      steps: [
        { title: 'Length', body: 'Count how many items are in one full cycle.' },
        { title: 'Divide', body: 'Divide the position by that length. Note the remainder.' },
        { title: 'Map', body: 'Rem 1 = first, rem 2 = second, … rem 0 = LAST.' },
      ],
    },
  },
  {
    id: 'place-value-house',
    title: 'Place Value House Mix-Up',
    trap: 'Confusing digit with value, or allowing a leading zero',
    topicMatch: ['Place Value', 'Digit', 'Greatest', 'Smallest', 'Ordering'],
    reteach: {
      blurb: 'A digit’s value depends on its house: hundreds, tens, or ones.',
      trick: 'Say expanded form out loud. Never start a 3-digit number with 0.',
      diagram: { kind: 'place-value', labels: ['4', '0', '5'] },
      steps: [
        { title: 'Houses', body: 'Hundreds · Tens · Ones — each digit has a job.' },
        { title: 'Value', body: 'Digit × place = value (7 in tens = 70).' },
        { title: 'Build', body: 'Greatest = big digits left. Smallest = tiny nonzero hundreds.' },
      ],
    },
  },
  {
    id: 'working-backward',
    title: 'Reverse Order Mix-Up',
    trap: 'Undoing steps in the wrong order',
    topicMatch: ['Working Backward', 'Reverse', 'Backward'],
    reteach: {
      blurb: 'To undo a machine, reverse the steps and use opposite operations.',
      trick: 'Last step first: undo × with ÷, undo + with −.',
      diagram: { kind: 'reverse-machine', labels: ['+3', '×2'], values: [5, 16] },
      steps: [
        { title: 'List forward', body: 'Write the machine steps in order.' },
        { title: 'Flip', body: 'Start from the output. Undo the LAST step first.' },
        { title: 'Check', body: 'Run forward again to confirm you got the input.' },
      ],
    },
  },
  {
    id: 'excess-shortage',
    title: 'Excess/Shortage Gap Miss',
    trap: 'Treating excess and shortage as the same direction',
    topicMatch: ['Excess', 'Shortage', 'Sharing', 'Giving'],
    reteach: {
      blurb: 'Extra and short are opposite sides of fair share — add them for the gap.',
      trick: 'Difference ≈ excess + shortage. Undo gifts by sending them back.',
      diagram: { kind: 'grid', rows: 1, cols: 2, labels: ['+3', '−2'], highlight: [0] },
      steps: [
        { title: 'Fair line', body: 'Imagine the fair equal amount.' },
        { title: 'Gap', body: 'Excess is above; shortage is below. Gap = excess + shortage.' },
        { title: 'Gifts', body: 'If someone gave k, undo by giving k back.' },
      ],
    },
  },
  {
    id: 'paper-fold-holes',
    title: 'Fold Hole Double-Count',
    trap: 'Counting folds instead of layers, or forgetting mirrors',
    topicMatch: ['Paper Fold', 'Folding', 'Symmetry', 'Hole'],
    reteach: {
      blurb: 'A punch through every layer makes one hole per layer when you unfold.',
      trick: 'Holes ≈ punches × layers (when the punch goes through all layers).',
      diagram: { kind: 'paper-fold', values: [1] },
      steps: [
        { title: 'Layers', body: 'How many layers did the punch go through?' },
        { title: 'Punch', body: 'Each punch through all layers makes that many holes.' },
        { title: 'Unfold', body: 'Unfold carefully — mirrors appear across each fold.' },
      ],
    },
  },
  {
    id: 'cube-hidden',
    title: 'Hidden Cube Miss',
    trap: 'Counting only visible faces instead of all cubes',
    topicMatch: ['Cube', 'Hidden', '3D', 'Stack'],
    reteach: {
      blurb: 'Hidden cubes still count! Add column heights — don’t only count faces.',
      trick: 'Total cubes = sum of each column’s height (or footprint × height).',
      diagram: { kind: 'cube-stack', values: [1, 2, 3] },
      steps: [
        { title: 'Columns', body: 'Read the height of every stack column.' },
        { title: 'Add', body: 'Add those heights. Hidden cubes are included.' },
        { title: 'Check', body: 'Visible faces ≠ number of cubes.' },
      ],
    },
  },
  {
    id: 'dice-opposite',
    title: 'Dice Opposite Miss',
    trap: 'Adding tops instead of using opposites sum to 7',
    topicMatch: ['Dice'],
    reteach: {
      blurb: 'On a standard die, opposite faces always add to 7.',
      trick: 'Bottom = 7 − top. 1↔6, 2↔5, 3↔4.',
      diagram: { kind: 'dice', values: [3] },
      steps: [
        { title: 'Rule', body: 'Opposites sum to 7.' },
        { title: 'Compute', body: 'If top is showing, bottom is 7 minus top.' },
        { title: 'Trap', body: 'You never see true opposites on the same view of a real die.' },
      ],
    },
  },
  {
    id: 'perimeter-shared',
    title: 'Perimeter Shared-Side Trap',
    trap: 'Forgetting joined sides disappear from the outline',
    topicMatch: ['Perimeter', 'Staircase', 'L-shape', 'L-Shape'],
    reteach: {
      blurb: 'Perimeter is the outer fence. Joined sides are inside — they don’t count.',
      trick: 'Trace the outline with your finger. Shared edges cancel in pairs.',
      diagram: { kind: 'staircase', values: [1, 2, 3] },
      steps: [
        { title: 'Separate', body: 'Alone, a unit square has perimeter 4.' },
        { title: 'Join', body: 'When two squares share a side, remove 2 from the total.' },
        { title: 'Trace', body: 'Walk the outer path once to confirm.' },
      ],
    },
  },
  {
    id: 'venn-double-count',
    title: 'Venn Double-Count',
    trap: 'Adding both totals and counting the overlap twice',
    topicMatch: ['Venn', 'Overlap'],
    reteach: {
      blurb: 'The middle is shared — count it once when finding the total unique kids.',
      trick: 'Total = onlyA + both + onlyB · or · A + B − both.',
      diagram: { kind: 'venn', labels: ['A', 'Both', 'B'], values: [4, 2, 5] },
      steps: [
        { title: 'Three boxes', body: 'Fill only-A, both, and only-B.' },
        { title: 'Union', body: 'Add those three. Do not add A-total + B-total raw.' },
        { title: 'Neither', body: 'If class size is given: neither = class − union.' },
      ],
    },
  },
  {
    id: 'queue-double-count',
    title: 'Line-Up Double-Count',
    trap: 'Adding front + back positions without subtracting 1',
    topicMatch: ['Line-Up', 'Queue', 'Line Up', 'line'],
    reteach: {
      blurb: 'You are in BOTH counts — front position and back position share YOU.',
      trick: 'Total kids = front position + back position − 1.',
      diagram: { kind: 'queue', labels: ['1', '2', 'YOU', '4', '5'], highlight: [2] },
      steps: [
        { title: 'Front', body: 'How many from the front, including you?' },
        { title: 'Back', body: 'How many from the back, including you?' },
        { title: 'Subtract you', body: 'Add them, then subtract 1 so you are not counted twice.' },
      ],
    },
  },
  {
    id: 'handshake-double',
    title: 'Handshake Double-Count',
    trap: 'Using n×(n−1) without dividing by 2',
    topicMatch: ['Handshake', 'Tournament', 'Combinator'],
    reteach: {
      blurb: 'Each handshake has two people — counting A→B and B→A double-counts.',
      trick: 'Handshakes = n × (n − 1) ÷ 2.',
      diagram: { kind: 'pairing', values: [5], caption: 'Pairs, not arrows' },
      steps: [
        { title: 'Pairs', body: 'A handshake is an unordered pair.' },
        { title: 'Formula', body: 'n people → n×(n−1)/2 handshakes.' },
        { title: 'Trap', body: 'If you forget ÷2 you counted each handshake twice.' },
      ],
    },
  },
  {
    id: 'grid-paths',
    title: 'Grid Path Miss',
    trap: 'Counting non-shortest paths or missing arrangements',
    topicMatch: ['Grid Path', 'Path', 'Shortest'],
    reteach: {
      blurb: 'Shortest grid paths only move toward the goal — arrange the required steps.',
      trick: 'If you need R rights and U ups, count distinct sequences of those moves.',
      diagram: { kind: 'path-grid', rows: 3, cols: 3 },
      steps: [
        { title: 'Moves', body: 'List exactly how many right and up moves you need.' },
        { title: 'Arrange', body: 'Different orders of the same moves are different paths.' },
        { title: 'No wander', body: 'Shortest paths never move away from the goal.' },
      ],
    },
  },
  {
    id: 'balance-scale',
    title: 'Balance Swap Miss',
    trap: 'Forgetting equal things can replace each other',
    topicMatch: ['Balance', 'Scale'],
    reteach: {
      blurb: 'A balanced scale means equal weight — swap equals freely.',
      trick: 'Replace stars with moons (or vice versa) until you can count.',
      diagram: { kind: 'balance-scale', labels: ['★', '☾☾'] },
      steps: [
        { title: 'Equal', body: 'If the scale is level, both sides weigh the same.' },
        { title: 'Replace', body: 'Swap any piece for its equal from the clue.' },
        { title: 'Count', body: 'Keep swapping until one side is only the unit you want.' },
      ],
    },
  },
  {
    id: 'clock-base60',
    title: 'Clock Base-60 Trap',
    trap: 'Treating time like base-100 instead of 60 minutes per hour',
    topicMatch: ['Clock', 'Time', 'Minute'],
    reteach: {
      blurb: 'Clocks use 60 minutes in an hour — not 100!',
      trick: 'Jump to the next hour, then add leftover minutes.',
      diagram: { kind: 'clock', values: [2, 50] },
      steps: [
        { title: 'To the hour', body: 'How many minutes until the next o’clock?' },
        { title: 'Add rest', body: 'Add any minutes past that hour.' },
        { title: 'Trap', body: 'Never subtract times like normal 2-digit numbers.' },
      ],
    },
  },
  {
    id: 'coin-constraints',
    title: 'Coin Constraint Miss',
    trap: 'Ignoring “exact coins” or “fewest coins” constraints',
    topicMatch: ['Coin', 'Money', '¢'],
    reteach: {
      blurb: 'Read the coin rule: fewest coins vs exact types vs exact count.',
      trick: 'Start with largest coins unless the problem forbids it.',
      diagram: { kind: 'coins', labels: ['25¢', '10¢', '5¢', '1¢'], values: [1, 1, 1, 1] },
      steps: [
        { title: 'Rule', body: 'Underline fewest / only nickels / exactly 5 coins…' },
        { title: 'Build', body: 'Use largest allowed coins first when seeking fewest.' },
        { title: 'Check', body: 'Totals and coin counts must both match the rule.' },
      ],
    },
  },
  {
    id: 'calendar-mod7',
    title: 'Calendar +7 Miss',
    trap: 'Forgetting same weekday means date differs by a multiple of 7',
    topicMatch: ['Calendar', 'Weekday', 'Week Cycle'],
    reteach: {
      blurb: 'Calendars repeat every 7 days — same weekday ↔ +7, +14, +21…',
      trick: 'Add days, then take remainder mod 7 to find the new weekday.',
      diagram: { kind: 'calendar', highlight: [3, 10, 17] },
      steps: [
        { title: '+7', body: 'Date + 7 keeps the weekday.' },
        { title: 'Mod 7', body: 'For bigger jumps, divide by 7 and use the remainder.' },
        { title: 'Count', body: 'Walk the remainder days forward from the known weekday.' },
      ],
    },
  },
  {
    id: 'logic-liar',
    title: 'Truth/Liar Contradiction',
    trap: 'Not testing both assumptions for consistency',
    topicMatch: ['Logic', 'Liar', 'Truth', 'Cryptarithm', 'Magic'],
    reteach: {
      blurb: 'Assume one type, check for contradiction, then flip if needed.',
      trick: 'Truth-tellers only say true things; liars only say false things.',
      diagram: { kind: 'queue', labels: ['T?', 'L?', '?'], highlight: [0] },
      steps: [
        { title: 'Assume', body: 'Pick one person as truthful (or lying).' },
        { title: 'Follow', body: 'See what that forces about everyone else.' },
        { title: 'Consistency', body: 'If you get a contradiction, your assume was wrong — flip it.' },
      ],
    },
  },
  {
    id: 'general-strategy',
    title: 'Strategy Skip',
    trap: 'Rushing without naming the strategy',
    topicMatch: [],
    reteach: {
      blurb: 'Slow down: name the trick, then compute.',
      trick: 'Read once → name the tool → solve → check the trap.',
      diagram: { kind: 'grid', rows: 2, cols: 2, labels: ['Read', 'Name', 'Solve', 'Check'], highlight: [1] },
      steps: [
        { title: 'Read', body: 'What is the question really asking?' },
        { title: 'Name', body: 'Which champion trick fits?' },
        { title: 'Check', body: 'Does your answer dodge the trap note?' },
      ],
    },
  },
]

export function inferMisconceptionId(topic: string, trapNote?: string): string {
  const hay = `${topic} ${trapNote ?? ''}`.toLowerCase()
  for (const def of MISCONCEPTION_CATALOG) {
    if (def.id === 'general-strategy') continue
    if (def.topicMatch.some((k) => hay.includes(k.toLowerCase()))) return def.id
  }
  return 'general-strategy'
}

export function getMisconceptionDef(id: string): MisconceptionDef {
  return MISCONCEPTION_CATALOG.find((d) => d.id === id) ?? MISCONCEPTION_CATALOG[MISCONCEPTION_CATALOG.length - 1]!
}

export function misconceptionForQuestion(question: Question): MisconceptionDef {
  const id = question.misconceptionId ?? inferMisconceptionId(question.topic, question.trapNote)
  return getMisconceptionDef(id)
}

export function drillQuestionsFor(
  misconceptionId: string,
  opts?: { preferExcludeId?: string; limit?: number },
): Question[] {
  const limit = opts?.limit ?? 8
  const all = getAllDays().flatMap((d) => d.questions)
  const matched = all.filter((q) => {
    const id = q.misconceptionId ?? inferMisconceptionId(q.topic, q.trapNote)
    return id === misconceptionId
  })
  const preferred = matched.filter((q) => q.id !== opts?.preferExcludeId)
  const pool = preferred.length >= 2 ? preferred : matched
  // Stable shuffle by id char codes
  const sorted = [...pool].sort((a, b) => {
    const ha = [...a.id].reduce((s, c) => s + c.charCodeAt(0), 0)
    const hb = [...b.id].reduce((s, c) => s + c.charCodeAt(0), 0)
    return ha - hb
  })
  return sorted.slice(0, limit)
}
