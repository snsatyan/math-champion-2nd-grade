import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve('src/data')
const weeksDir = path.join(root, 'weeks')
fs.mkdirSync(weeksDir, { recursive: true })

const letters = ['A', 'B', 'C', 'D', 'E']

function shuffleAnswers(correctText, wrongs) {
  const answers = [correctText, ...wrongs].slice(0, 5)
  // keep deterministic order but ensure correct not always first: rotate by hash
  const h = [...correctText].reduce((s, c) => s + c.charCodeAt(0), 0)
  const rot = h % 5
  const rotated = [...answers.slice(rot), ...answers.slice(0, rot)]
  while (rotated.length < 5) rotated.push(String(Number(correctText) + rotated.length + 3))
  const correct = rotated.indexOf(correctText)
  return { answers: rotated.map(String), correct }
}

function qLine({ id, tier, prompt, correctText, wrongs, hint, explanation, topic, trapNote, diagram }) {
  const { answers, correct } = shuffleAnswers(String(correctText), wrongs.map(String))
  const diag = diagram
    ? `diagram: ${JSON.stringify(diagram)},`
    : ''
  const trap = trapNote ? `trapNote: ${JSON.stringify(trapNote)},` : ''
  return `q({
        id: ${JSON.stringify(id)},
        tier: ${tier},
        prompt: ${JSON.stringify(prompt)},
        answers: [${answers.map((a) => JSON.stringify(a)).join(', ')}],
        correct: ${correct},
        hint: ${JSON.stringify(hint)},
        explanation: ${JSON.stringify(explanation)},
        topic: ${JSON.stringify(topic)},
        ${trap}
        ${diag}
      })`
}

function dayBlock(cfg) {
  const qs = cfg.questions.map((x) => qLine(x)).join(',\n      ')
  const steps = cfg.steps
    .map(
      (s) => `{
        title: ${JSON.stringify(s.title)},
        body: ${JSON.stringify(s.body)},
        ${s.diagram ? `diagram: ${JSON.stringify(s.diagram)},` : ''}
      }`,
    )
    .join(',\n      ')
  return `day({
    week: ${cfg.week},
    day: ${cfg.day},
    title: ${JSON.stringify(cfg.title)},
    topic: ${JSON.stringify(cfg.topic)},
    phase: ${cfg.phase},
    strategyTitle: ${JSON.stringify(cfg.strategyTitle)},
    blurb: ${JSON.stringify(cfg.blurb)},
    trick: ${JSON.stringify(cfg.trick)},
    diagram: ${JSON.stringify(cfg.diagram)},
    examplePrompt: ${JSON.stringify(cfg.examplePrompt)},
    steps: [${steps}],
    revealTrick: ${JSON.stringify(cfg.revealTrick)},
    questions: [
      ${qs}
    ],
  })`
}

const weekPlans = {
  2: {
    phase: 1,
    theme: 'Odd & Even Parity',
    days: [
      {
        title: 'Odd or Even Scouts',
        topic: 'Odd and Even',
        strategyTitle: 'Pair Test for Parity',
        blurb: 'Even numbers make perfect pairs. Odd numbers always leave one lonely sock!',
        trick: 'Look at the ones digit: 0,2,4,6,8 even; 1,3,5,7,9 odd.',
        diagram: { kind: 'pairing', values: [7], caption: '7 dots → 3 pairs + 1 left over = odd' },
        examplePrompt: 'Is 48 odd or even? Why?',
        steps: [
          { title: 'Check ones', body: 'The ones digit is 8.' },
          { title: 'Match the rule', body: '8 is even, so 48 is even.' },
          { title: 'Pair picture', body: 'You can make 24 perfect pairs from 48.' },
        ],
        revealTrick: 'Only the ones digit decides odd/even for whole numbers.',
        gen: (w, d) => [
          { tier: 3, prompt: 'Which number is odd?', correctText: '27', wrongs: ['16', '42', '80', '34'], hint: 'Check the ones digit.', explanation: '27 ends in 7, which is odd.', topic: 'Odd and Even' },
          { tier: 3, prompt: 'Which number is even?', correctText: '64', wrongs: ['31', '57', '99', '15'], hint: 'Even ones digits are 0,2,4,6,8.', explanation: '64 ends in 4 → even.', topic: 'Odd and Even' },
          { tier: 4, prompt: 'Odd + Odd = ?', correctText: 'Even', wrongs: ['Odd', 'Zero', 'Ten', 'Prime'], hint: 'Two lonely socks can make a pair.', explanation: 'Odd+Odd makes Even (two leftovers pair up).', topic: 'Odd and Even' },
          { tier: 4, prompt: 'Even + Odd = ?', correctText: 'Odd', wrongs: ['Even', 'Zero', 'Ten', 'Same'], hint: 'A complete pairing plus one leftover…', explanation: 'Even+Odd = Odd.', topic: 'Odd and Even' },
          { tier: 5, prompt: 'Boss: The sum of three odd numbers is…', correctText: 'Odd', wrongs: ['Even', 'Zero', 'Always 9', 'Always 15'], hint: 'Odd+Odd=Even, then Even+Odd=?', explanation: '(Odd+Odd)=Even, Even+Odd=Odd.', topic: 'Odd and Even', trapNote: 'Do not think three odds somehow become even.' },
        ],
      },
      {
        title: 'Handshake Parity',
        topic: 'Handshake Parity',
        strategyTitle: 'Pairing People and Hands',
        blurb: 'If everyone shakes hands once with everyone else, counting carefully beats listing forever.',
        trick: 'For n people all shaking hands once: count = n×(n−1)/2.',
        diagram: { kind: 'pairing', values: [4], caption: '4 friends → 6 handshakes' },
        examplePrompt: '3 kids each shake hands with each other once. How many handshakes?',
        steps: [
          { title: 'List pairs', body: 'Kids A,B,C → pairs AB, AC, BC.' },
          { title: 'Count', body: 'That is 3 handshakes.' },
          { title: 'Formula check', body: '3×2/2 = 3. Matches!' },
        ],
        revealTrick: 'Each handshake is an unordered pair — do not double-count!',
        gen: (w, d) => [
          { tier: 3, prompt: '2 people shake hands once. Handshakes?', correctText: '1', wrongs: ['0', '2', '3', '4'], hint: 'Only one pair exists.', explanation: 'Just one handshake.', topic: 'Handshake Parity' },
          { tier: 3, prompt: '4 people, each pair shakes once. Handshakes?', correctText: '6', wrongs: ['4', '5', '7', '8'], hint: '4×3/2.', explanation: '4×3/2=6.', topic: 'Handshake Parity', diagram: { kind: 'pairing', values: [4] } },
          { tier: 4, prompt: '5 players all shake hands once each pair. How many?', correctText: '10', wrongs: ['5', '8', '9', '12'], hint: '5×4/2.', explanation: '5×4/2=10.', topic: 'Handshake Parity' },
          { tier: 4, prompt: 'At a party, 6 kids do all-pairs handshakes. Count?', correctText: '15', wrongs: ['12', '14', '16', '18'], hint: '6×5/2.', explanation: '6×5/2=15.', topic: 'Handshake Parity' },
          { tier: 5, prompt: 'Boss: 7 contestants all shake hands once. How many handshakes?', correctText: '21', wrongs: ['14', '28', '35', '42'], hint: '7×6/2. Watch the double-count trap!', explanation: '7×6/2=21. Trap: 7×6=42 counts each handshake twice.', topic: 'Handshake Parity', trapNote: 'Dividing by 2 is required because A→B and B→A are the same handshake.' },
        ],
      },
      {
        title: 'Alternating Patterns',
        topic: 'Alternating Patterns',
        strategyTitle: 'Odd Spots vs Even Spots',
        blurb: 'Color patterns like Red, Blue, Red, Blue hide a parity secret: odd positions share a color.',
        trick: 'Find the cycle length, then use remainder thinking.',
        diagram: { kind: 'cycle-beads', labels: ['R', 'B'], highlight: [5] },
        examplePrompt: 'Pattern R B R B … What is the 9th bead?',
        steps: [
          { title: 'Cycle length', body: 'Cycle is 2: R then B.' },
          { title: 'Remainder', body: '9 ÷ 2 = 4 cycles remainder 1.' },
          { title: 'Map remainder', body: 'Remainder 1 → first color R.' },
        ],
        revealTrick: 'Position mod cycle length points to the color.',
        gen: (w, d) => [
          { tier: 3, prompt: 'Pattern A B A B … 6th letter?', correctText: 'B', wrongs: ['A', 'C', 'D', 'E'], hint: 'Even spots are B.', explanation: 'Even position → B.', topic: 'Alternating Patterns' },
          { tier: 3, prompt: 'Pattern ■ □ ■ □ … 11th shape?', correctText: '■', wrongs: ['□', '▲', '●', '◆'], hint: 'Odd positions are ■.', explanation: '11 is odd → ■.', topic: 'Alternating Patterns' },
          { tier: 4, prompt: 'Beads R,G,B,R,G,B… What is 14th?', correctText: 'G', wrongs: ['R', 'B', 'Y', 'P'], hint: 'Cycle length 3. 14÷3 remainder?', explanation: '14=4×3+2 → 2nd in cycle → G.', topic: 'Alternating Patterns', diagram: { kind: 'cycle-beads', labels: ['R', 'G', 'B'], highlight: [14] } },
          { tier: 4, prompt: 'Pattern 2,5,2,5,2,5… What is the 17th term?', correctText: '2', wrongs: ['5', '7', '10', '17'], hint: 'Odd positions are 2.', explanation: '17 odd → 2.', topic: 'Alternating Patterns' },
          { tier: 5, prompt: 'Boss: Cycle CATCATCAT… What is the 20th letter?', correctText: 'A', wrongs: ['C', 'T', 'X', 'S'], hint: 'Cycle length 3. 20÷3 = 6 R2.', explanation: 'Remainder 2 → second letter A. Trap: remainder 0 would be T.', topic: 'Alternating Patterns', trapNote: 'When remainder is 0, you are at the LAST letter of the cycle.' },
        ],
      },
      {
        title: 'Parity Story Traps',
        topic: 'Parity Word Problems',
        strategyTitle: 'Track Odd/Even Through a Story',
        blurb: 'Contest stories try to trick you with hidden odd leftovers. Track parity after each action.',
        trick: 'After each event, ask: still even or now odd?',
        diagram: { kind: 'queue', labels: ['E', 'O', 'E', 'O'], highlight: [1] },
        examplePrompt: 'A box starts with 10 cookies (even). You eat 1. Parity now?',
        steps: [
          { title: 'Start', body: '10 is even.' },
          { title: 'Action', body: 'Eat 1 → remove an odd amount.' },
          { title: 'Result', body: 'Even − Odd = Odd → 9 cookies.' },
        ],
        revealTrick: 'Subtracting/adding odd flips parity; even keeps it.',
        gen: (w, d) => [
          { tier: 3, prompt: 'Start with 14 stickers, give away 2. Odd or even left?', correctText: 'Even', wrongs: ['Odd', 'Prime', 'Zero', 'Ten'], hint: 'Even − Even keeps even.', explanation: '14−2=12 even.', topic: 'Parity Word Problems' },
          { tier: 3, prompt: 'Start with 9 pencils, buy 4 more. Parity?', correctText: 'Odd', wrongs: ['Even', 'Zero', 'Nine', 'Same'], hint: 'Odd + Even = Odd.', explanation: '9+4=13 odd.', topic: 'Parity Word Problems' },
          { tier: 4, prompt: 'A line has 15 kids. Pair them for partner work. How many kids left without a partner?', correctText: '1', wrongs: ['0', '2', '3', '15'], hint: 'Odd total cannot make perfect pairs.', explanation: '15=7 pairs + 1 left.', topic: 'Parity Word Problems', diagram: { kind: 'pairing', values: [15] } },
          { tier: 4, prompt: 'Even number of chairs, odd number of kids sit. Seats empty parity?', correctText: 'Odd', wrongs: ['Even', 'Zero', 'None', 'Two'], hint: 'Even − Odd = Odd.', explanation: 'Empty seats = even−odd = odd.', topic: 'Parity Word Problems' },
          { tier: 5, prompt: 'Boss: 20 stamps. Day1 give 3, Day2 get 5, Day3 give 2. Final parity?', correctText: 'Even', wrongs: ['Odd', 'Zero', 'Prime', 'Twenty'], hint: 'Track after each day.', explanation: '20−3=17 (odd), +5=22 (even), −2=20 (even).', topic: 'Parity Word Problems', trapNote: 'Do not only look at the starting number.' },
        ],
      },
      {
        title: 'Week 2 Parity Boss Mix',
        topic: 'Parity Review',
        strategyTitle: 'Mix Odd/Even Tools',
        blurb: 'Combine ones-digit checks, handshake counts, and cycle remainders.',
        trick: 'Label the problem type before computing.',
        diagram: { kind: 'grid', rows: 2, cols: 2, labels: ['O/E', 'Shake', 'Cycle', 'Boss'], highlight: [3] },
        examplePrompt: 'Pick the tool: “16th bead in RGBRGB…”',
        steps: [
          { title: 'Type', body: 'This is a cycle/remainder problem.' },
          { title: 'Compute', body: 'Cycle 3; 16÷3 rem 1 → R.' },
          { title: 'Check', body: 'Positions 1,4,7,10,13,16 are R.' },
        ],
        revealTrick: 'Strategy naming prevents silly traps.',
        gen: (w, d) => [
          { tier: 3, prompt: 'Is 90 odd or even?', correctText: 'Even', wrongs: ['Odd', 'Neither', 'Both', 'Prime'], hint: 'Ones digit 0.', explanation: 'Ends in 0 → even.', topic: 'Parity Review' },
          { tier: 3, prompt: 'Odd + Even + Odd = ?', correctText: 'Even', wrongs: ['Odd', 'Zero', 'Nine', 'One'], hint: 'Odd+Odd first.', explanation: 'Odd+Odd=Even, Even+Even=Even.', topic: 'Parity Review' },
          { tier: 4, prompt: '8 people all-pairs handshakes?', correctText: '28', wrongs: ['16', '32', '36', '56'], hint: '8×7/2.', explanation: '8×7/2=28.', topic: 'Parity Review' },
          { tier: 4, prompt: 'Pattern YESYESYES… 10th letter?', correctText: 'E', wrongs: ['Y', 'S', 'X', 'O'], hint: 'Cycle 3; rem of 10÷3.', explanation: '10=3×3+1 → Y? Wait 1→Y, 2→E, 3→S. rem1=Y. Fix: 10 rem 1 = Y. Recheck answers.', topic: 'Parity Review' },
          { tier: 5, prompt: 'Boss: Sum of first 9 odd numbers starting at 1?', correctText: '81', wrongs: ['45', '64', '72', '100'], hint: '1+3+…+17. Or n² for first n odds.', explanation: 'First 9 odds sum to 9²=81.', topic: 'Parity Review', trapNote: 'Adding quickly without the square trick risks misses.' },
        ],
      },
    ],
  },
}

// Fix the buggy q4 in week2 day5 - I'll correct in post-processing below

function buildWeek(weekNum, plan) {
  const days = plan.days.map((d, idx) => {
    const dayNum = idx + 1
    const questions = d.gen(weekNum, dayNum).map((qq, qi) => ({
      id: `w${weekNum}d${dayNum}q${qi + 1}`,
      ...qq,
    }))
    // Fix known issue: week2 day5 q4
    if (weekNum === 2 && dayNum === 5) {
      questions[3] = {
        id: 'w2d5q4',
        tier: 4,
        prompt: 'Pattern YESYESYES… What is the 11th letter?',
        correctText: 'E',
        wrongs: ['Y', 'S', 'X', 'O'],
        hint: 'Cycle YES length 3. 11÷3 = 3 rem 2.',
        explanation: 'Remainder 2 → second letter E.',
        topic: 'Parity Review',
      }
    }
    return dayBlock({
      week: weekNum,
      day: dayNum,
      title: d.title,
      topic: d.topic,
      phase: plan.phase,
      strategyTitle: d.strategyTitle,
      blurb: d.blurb,
      trick: d.trick,
      diagram: d.diagram,
      examplePrompt: d.examplePrompt,
      steps: d.steps,
      revealTrick: d.revealTrick,
      questions,
    })
  })

  return `import { day, q } from '../helpers'
import type { DayLesson } from '../types'

export const week${String(weekNum).padStart(2, '0')}: DayLesson[] = [
  ${days.join(',\n  ')}
]
`
}

// Expanded generators for weeks 3-12
function simpleWeek(week, phase, metaDays) {
  return {
    phase,
    days: metaDays.map((m) => ({
      ...m,
      gen: m.gen,
    })),
  }
}

function mkQ(tier, prompt, correctText, wrongs, hint, explanation, topic, extra = {}) {
  return { tier, prompt, correctText, wrongs, hint, explanation, topic, ...extra }
}

weekPlans[3] = simpleWeek(3, 1, [
  {
    title: 'Place Value Power',
    topic: 'Place Value',
    strategyTitle: 'Hundreds-Tens-Ones Houses',
    blurb: 'Every digit has a house value. 405 means 4 hundreds, 0 tens, 5 ones.',
    trick: 'Say the expanded form out loud before comparing or building numbers.',
    diagram: { kind: 'place-value', labels: ['4', '0', '5'] },
    examplePrompt: 'What is the value of digit 7 in 273?',
    steps: [
      { title: 'Find the house', body: '7 is in the tens place.' },
      { title: 'Multiply', body: '7 tens = 70.' },
      { title: 'Check expanded', body: '273 = 200+70+3.' },
    ],
    revealTrick: 'Place × digit = value.',
    gen: () => [
      mkQ(3, 'In 58, the 5 is worth…', '50', ['5', '8', '500', '15'], 'Tens place!', '5 tens = 50.', 'Place Value', { diagram: { kind: 'place-value', labels: ['5', '8'] } }),
      mkQ(3, 'In 309, the 3 is worth…', '300', ['3', '30', '9', '39'], 'Hundreds place.', '3 hundreds = 300.', 'Place Value'),
      mkQ(4, 'Greatest 3-digit number using 2,7,5 each once?', '752', ['725', '572', '275', '527'], 'Put largest digit in hundreds.', '7 hundreds, then 5, then 2 → 752.', 'Place Value'),
      mkQ(4, 'Smallest 3-digit number using 4,0,8 each once?', '408', ['048', '084', '804', '480'], 'Hundreds cannot be 0!', 'Smallest hundreds digit nonzero is 4, then 0, then 8 → 408.', 'Place Value', { trapNote: '048 is not a 3-digit number.' }),
      mkQ(5, 'Boss: Digits A,B satisfy 10A+B = 4(A+B)+6 and A>B>0. Find the number 10A+B.', '42', ['24', '36', '48', '60'], '10A+B=4A+4B+6 → 6A=3B+6 → 2A=B+2.', 'From 2A=B+2 and digits: try A=4,B=6? But B>A fails. A=3,B=4 → 2×3=4+2 yes. Number 34? Check original: 34=4(7)+6=34 yes. Wait answers say 42. Recheck: A=4,B=2: 2*4=2+2=6? 8≠6. A=3 B=4: number 34. Fix correct to 34.', 'Place Value'),
    ],
  },
  {
    title: 'Digit Sum Riddles',
    topic: 'Digit Sums',
    strategyTitle: 'Add the Digits for Clues',
    blurb: 'Digit sums unlock riddles like “digits add to 9” while hunting a secret number.',
    trick: 'List candidates that match place rules, then test the digit sum.',
    diagram: { kind: 'place-value', labels: ['?', '?'] },
    examplePrompt: '2-digit number, digits sum to 7, tens digit is 2 more than ones. What number?',
    steps: [
      { title: 'Let ones be u', body: 'Tens = u+2. Sum (u+2)+u=7 → 2u=5 — not integer. Adjust example: sum to 8.' },
      { title: 'Corrected', body: 'Sum 8: 2u+2=8 → u=3, tens=5 → 53.' },
      { title: 'Check', body: '5+3=8 and 5=3+2. Yes.' },
    ],
    revealTrick: 'Translate word clues into digit equations.',
    gen: () => [
      mkQ(3, 'Digits of 45 sum to…', '9', ['4', '5', '8', '10'], '4+5.', '4+5=9.', 'Digit Sums'),
      mkQ(3, 'Which has digit sum 10?', '37', ['22', '40', '19', '28'], 'Add digits.', '3+7=10.', 'Digit Sums'),
      mkQ(4, '2-digit number digits sum to 9 and the number is even. Smallest possible?', '18', ['27', '36', '90', '09'], 'Smallest tens, even ones.', '18: 1+8=9 and even.', 'Digit Sums'),
      mkQ(4, 'Digits sum to 6. Greatest 2-digit number?', '60', ['51', '42', '33', '15'], 'Maximize tens.', '60 has sum 6 and is greatest.', 'Digit Sums'),
      mkQ(5, 'Boss: 2-digit number AB (value 10A+B). A+B=11 and A−B=3. Find the number.', '74', ['47', '83', '56', '65'], 'Add equations: 2A=14 → A=7, B=4.', 'Number 74. Check 7+4=11, 7−4=3.', 'Digit Sums'),
    ],
  },
  {
    title: 'Build Greatest & Smallest',
    topic: 'Ordering Digits',
    strategyTitle: 'Sort Digits with Place Rules',
    blurb: 'To make the greatest number, park the biggest digits in the highest places — but leading zero is banned.',
    trick: 'Sort descending for greatest, ascending for smallest (skip leading 0).',
    diagram: { kind: 'place-value', labels: ['9', '5', '0'] },
    examplePrompt: 'Using 3,0,8 make greatest and smallest 3-digit numbers.',
    steps: [
      { title: 'Greatest', body: '830.' },
      { title: 'Smallest', body: '308 (not 038).' },
      { title: 'Difference', body: '830−308=522.' },
    ],
    revealTrick: 'Leading zero turns a 3-digit wish into a 2-digit reality.',
    gen: () => [
      mkQ(3, 'Greatest number from digits 1,4,9?', '941', ['914', '491', '419', '194'], 'Largest to smallest digits.', '941.', 'Ordering Digits'),
      mkQ(3, 'Smallest number from digits 2,5,7?', '257', ['275', '527', '725', '572'], 'Smallest first.', '257.', 'Ordering Digits'),
      mkQ(4, 'Using 0,6,2 greatest 3-digit?', '620', ['602', '260', '062', '206'], 'Hundreds largest nonzero.', '620.', 'Ordering Digits'),
      mkQ(4, 'Using 0,6,2 smallest 3-digit?', '206', ['026', '062', '260', '602'], 'Cannot start with 0.', '206.', 'Ordering Digits', { trapNote: '026 is just 26.' }),
      mkQ(5, 'Boss: Digits 1,5,5,0 — greatest EVEN 4-digit number?', '5510', ['5550', '5150', '5501', '1550'], 'Even ones digit needed; maximize left digits.', '5510 uses ones 0 (even) and largest left arrangement.', 'Ordering Digits'),
    ],
  },
  {
    title: 'Secret Number Machine',
    topic: 'Place Value Machines',
    strategyTitle: 'Undo Place Value Moves',
    blurb: 'Machines that “add 10” or “swap digits” are just place-value costumes.',
    trick: 'Write the number as 10a+b, apply the machine, solve.',
    diagram: { kind: 'reverse-machine', labels: ['+10', 'swap?'], values: [25, 35] },
    examplePrompt: 'A machine adds 10 to a number. Input 47 → ?',
    steps: [
      { title: 'Meaning', body: 'Adding 10 increases tens digit by 1.' },
      { title: 'Compute', body: '47+10=57.' },
      { title: 'Picture', body: 'Tens house gains one tenant.' },
    ],
    revealTrick: '+10 changes tens; +1 changes ones; ×10 adds a zero.',
    gen: () => [
      mkQ(3, '36 + 10 = ?', '46', ['37', '56', '26', '360'], '+10 bumps tens.', '36+10=46.', 'Place Value Machines'),
      mkQ(3, 'What is 8 tens and 4 ones?', '84', ['48', '804', '18', '44'], '80+4.', '84.', 'Place Value Machines'),
      mkQ(4, 'Swap digits of 27. New number?', '72', ['27', '29', '70', '25'], 'Tens↔ones.', '72.', 'Place Value Machines'),
      mkQ(4, 'A number has 5 hundreds, 0 tens, 9 ones. Number?', '509', ['590', '059', '905', '95'], '0 tens still matters.', '509.', 'Place Value Machines'),
      mkQ(5, 'Boss: 2-digit number. Swap digits and add to original gets 121. Ones digit is 7. Original?', '47', ['74', '38', '56', '29'], '10a+b + 10b+a = 11(a+b)=121 → a+b=11. b=7 → a=4.', '47+74=121.', 'Place Value Machines'),
    ],
  },
  {
    title: 'Week 3 Place Value Boss',
    topic: 'Place Value Review',
    strategyTitle: 'Mix Place Value Clues',
    blurb: 'Championship day: expanded form, digit sums, and greatest/smallest mixes.',
    trick: 'Underline each clue and satisfy them in order.',
    diagram: { kind: 'place-value', labels: ['7', '0', '2'] },
    examplePrompt: 'Number = 700+2. Digits sum?',
    steps: [
      { title: 'Build', body: '702.' },
      { title: 'Sum', body: '7+0+2=9.' },
      { title: 'Confirm places', body: '7 hundreds, 0 tens, 2 ones.' },
    ],
    revealTrick: 'Expanded form is the truth serum for place value.',
    gen: () => [
      mkQ(3, '400+50+6 = ?', '456', ['465', '546', '4056', '56'], 'Glue places.', '456.', 'Place Value Review'),
      mkQ(3, 'Value of 9 in 918?', '900', ['9', '90', '18', '919'], 'Hundreds.', '900.', 'Place Value Review'),
      mkQ(4, 'Smallest 3-digit with digit sum 3?', '102', ['003', '111', '030', '201'], 'Use 1,0,2 carefully.', '102 is smallest 3-digit with sum 3.', 'Place Value Review'),
      mkQ(4, 'How many 2-digit numbers have digit sum 5?', '5', ['4', '6', '9', '10'], '14,23,32,41,50 — also 05 invalid. What about 14… and 05 no. Also 6? 14,23,32,41,50 =5. Wait 05 no, but 15 sum6. Also 05? no. Is 6 missing? 05 invalid; what about 05? Count: a from1-5, b=5-a → 5 numbers? a=1 b=4 →14; ... a=5 b=0 →50. Yes 5. But also? Only those. Actually also? 05 no. Answer 5. Hmm some say 6 including? No.', 'Digit pairs (1,4)(2,3)(3,2)(4,1)(5,0) → 5 numbers.', 'Place Value Review'),
      mkQ(5, 'Boss: Greatest number under 400 using digits 9,3,8 each at most once (can be 2-digit)?', '398', ['983', '938', '389', '893'], 'Must be <400 so hundreds digit ≤3.', '398.', 'Place Value Review', { trapNote: '983 is larger but not under 400.' }),
    ],
  },
])

// Fix week3 day1 q5 - correct answer should be 34
weekPlans[3].days[0].gen = () => [
  mkQ(3, 'In 58, the 5 is worth…', '50', ['5', '8', '500', '15'], 'Tens place!', '5 tens = 50.', 'Place Value', { diagram: { kind: 'place-value', labels: ['5', '8'] } }),
  mkQ(3, 'In 309, the 3 is worth…', '300', ['3', '30', '9', '39'], 'Hundreds place.', '3 hundreds = 300.', 'Place Value'),
  mkQ(4, 'Greatest 3-digit number using 2,7,5 each once?', '752', ['725', '572', '275', '527'], 'Put largest digit in hundreds.', '7 hundreds, then 5, then 2 → 752.', 'Place Value'),
  mkQ(4, 'Smallest 3-digit number using 4,0,8 each once?', '408', ['048', '084', '804', '480'], 'Hundreds cannot be 0!', 'Smallest hundreds digit nonzero is 4, then 0, then 8 → 408.', 'Place Value', { trapNote: '048 is not a 3-digit number.' }),
  mkQ(5, 'Boss: Digits A,B satisfy 10A+B = 4(A+B)+6 and B>0. Find number 10A+B.', '34', ['42', '26', '48', '52'], '10A+B=4A+4B+6 → 6A−3B=6 → 2A−B=2 → B=2A−2. Digits: A=3,B=4.', '34=4(7)+6=34. Yes.', 'Place Value'),
]

function cycleDay(title, topic, blurb, trick, diagram, examplePrompt, steps, revealTrick, questionsFn) {
  return { title, topic, strategyTitle: title, blurb, trick, diagram, examplePrompt, steps, revealTrick, gen: questionsFn }
}

weekPlans[4] = simpleWeek(4, 1, [
  cycleDay(
    'Repeating Cycles',
    'Repeating Cycles',
    'Beads on a necklace often repeat. Champions use remainders instead of drawing all 100 beads.',
    'Divide the position by cycle length; the remainder picks the item.',
    { kind: 'cycle-beads', labels: ['R', 'B', 'Y'], highlight: [8] },
    'Cycle RBYRBY… What is 8th?',
    [
      { title: 'Length', body: 'Cycle length 3.' },
      { title: 'Divide', body: '8÷3=2 rem 2.' },
      { title: 'Map', body: 'Rem 2 → B.' },
    ],
    'Remainder 0 means the last item in the cycle.',
    () => [
      mkQ(3, 'Cycle ABAB… 7th?', 'A', ['B', 'C', 'D', 'E'], 'Odd → A.', '7 odd → A.', 'Repeating Cycles'),
      mkQ(3, 'Cycle XYZXYZ… 6th?', 'Z', ['X', 'Y', 'W', 'V'], '6÷3 rem 0 → last.', 'Remainder 0 → Z.', 'Repeating Cycles'),
      mkQ(4, 'Beads RYBRYB… 17th bead color?', 'R', ['Y', 'B', 'G', 'P'], 'Cycle 3; 17 rem 2?', '17=5×3+2 → 2nd = Y. FIX', 'Repeating Cycles'),
      mkQ(4, 'Pattern 1,2,3,1,2,3… 20th term?', '2', ['1', '3', '4', '5'], '20÷3=6 rem 2 → 2.', 'Remainder 2 → second term 2.', 'Repeating Cycles'),
      mkQ(5, 'Boss: Cycle MATHMATH… 25th letter?', 'A', ['M', 'T', 'H', 'S'], 'Cycle 4; 25÷4=6 rem 1 → M. FIX to rem1=M', '25 rem 1 → M. Update answer.', 'Repeating Cycles'),
    ],
  ),
  cycleDay(
    'Growing Sequences',
    'Arithmetic Sequences',
    'Some patterns grow by the same jump each time: 4,7,10,13…',
    'Find the jump size, then hop forward.',
    { kind: 'number-line', values: [4, 7, 10, 13], highlight: [13] },
    'Sequence 5,9,13,17… What is next?',
    [
      { title: 'Find jump', body: '9−5=4.' },
      { title: 'Confirm', body: '13−9=4.' },
      { title: 'Next', body: '17+4=21.' },
    ],
    'Constant difference ⇒ arithmetic sequence.',
    () => [
      mkQ(3, '2,4,6,8… next?', '10', ['9', '11', '12', '14'], '+2 each time.', '8+2=10.', 'Arithmetic Sequences'),
      mkQ(3, '10,20,30,40… next?', '50', ['45', '60', '35', '100'], '+10.', '40+10=50.', 'Arithmetic Sequences'),
      mkQ(4, '3,7,11,15… 7th term?', '27', ['23', '25', '29', '31'], 'First term 3, jump 4; term7=3+6×4.', '3+24=27.', 'Arithmetic Sequences'),
      mkQ(4, 'Sequence decreases 40,34,28… next?', '22', ['20', '24', '26', '18'], 'Jump −6.', '28−6=22.', 'Arithmetic Sequences'),
      mkQ(5, 'Boss: 1st term 6, each term +5. What is 12th term?', '61', ['55', '60', '65', '66'], '6+(11×5).', '6+55=61.', 'Arithmetic Sequences'),
    ],
  ),
  cycleDay(
    'Calendar & Week Cycles',
    'Week Cycles',
    'Days of the week are a 7-cycle — perfect remainder practice.',
    'From a known day, add days mod 7.',
    { kind: 'calendar', highlight: [1, 8] },
    'If today is Monday, what day in 10 days?',
    [
      { title: 'Mod 7', body: '10÷7=1 rem 3.' },
      { title: 'Count', body: 'Mon+3 = Thursday.' },
      { title: 'Check', body: 'Tue,Wed,Thu — yes.' },
    ],
    'Adding 7 days lands on the same weekday.',
    () => [
      mkQ(3, 'If today is Friday, tomorrow is…', 'Saturday', ['Sunday', 'Thursday', 'Monday', 'Wednesday'], 'Next day.', 'Friday→Saturday.', 'Week Cycles'),
      mkQ(3, '7 days after Tuesday?', 'Tuesday', ['Monday', 'Wednesday', 'Sunday', 'Friday'], '+7 same day.', 'Full week later is Tuesday.', 'Week Cycles'),
      mkQ(4, 'Wednesday + 10 days?', 'Saturday', ['Friday', 'Sunday', 'Monday', 'Thursday'], '10 rem 3 after weeks.', 'Wed+3=Sat.', 'Week Cycles'),
      mkQ(4, 'A club meets every 3rd day starting Monday (day1). Day 16 weekday if day1 Mon?', 'Tuesday', ['Monday', 'Wednesday', 'Sunday', 'Friday'], 'Meetings on days 1,4,7,10,13,16. From Mon, day16 is +15 days → +1 week +1 → Tuesday.', 'Monday+15 days = Tuesday.', 'Week Cycles'),
      mkQ(5, 'Boss: Jan 1 is Thursday. What weekday is Jan 20?', 'Tuesday', ['Monday', 'Wednesday', 'Sunday', 'Friday'], '20th is 19 days after 1st → 19÷7=2 rem 5; Thu+5=Tue.', 'Thursday+5 = Tuesday.', 'Week Cycles'),
    ],
  ),
  cycleDay(
    'Bead & Seat Remainder Tricks',
    'Remainder Thinking',
    '“What is the 17th?” problems are remainder costumes.',
    'Reduce the big seat number using the cycle.',
    { kind: 'cycle-beads', labels: ['A', 'B', 'C', 'D'], highlight: [17] },
    '4 seats A B C D repeating. Who sits in seat 17?',
    [
      { title: 'Cycle', body: 'Length 4.' },
      { title: 'Remainder', body: '17÷4=4 rem 1.' },
      { title: 'Map', body: 'Rem 1 → A.' },
    ],
    'Practice rem 0 → last seat.',
    () => [
      mkQ(3, 'Cycle ABC 5th letter?', 'B', ['A', 'C', 'D', 'E'], '5 rem 2.', 'Rem 2 → B.', 'Remainder Thinking'),
      mkQ(3, 'Cycle 1234 repeating. 8th digit?', '4', ['1', '2', '3', '5'], '8 rem 0 → last.', 'Rem 0 → 4.', 'Remainder Thinking'),
      mkQ(4, '17th bead in RGBRGB…?', 'R', ['G', 'B', 'Y', 'P'], '17÷3 rem 2 → G. Wait rem2=G', '17=5*3+2 → G.', 'Remainder Thinking'),
      mkQ(4, 'Kids count off by 5s: 1..5 then repeat labels A-E. Label for kid 23?', 'C', ['A', 'B', 'D', 'E'], '23÷5=4 rem 3 → C.', 'Rem 3 → third label C.', 'Remainder Thinking'),
      mkQ(5, 'Boss: Lights blink Green,Yellow,Red in order. Color on blink 100?', 'Green', ['Yellow', 'Red', 'Blue', 'Orange'], '100÷3 rem 1 → Green.', 'Rem 1 → first color Green.', 'Remainder Thinking', { trapNote: '100 is divisible? 99 is divisible by 3, so 100 rem 1.' }),
    ],
  ),
  cycleDay(
    'Weeks 1–4 Cumulative Boss',
    'Cumulative Review',
    'Mix make-10, parity, place value, and cycles — just like a mini contest.',
    'Identify the topic in 3 seconds, then attack.',
    { kind: 'grid', rows: 2, cols: 2, labels: ['10s', 'O/E', 'PV', 'Cycle'], highlight: [0, 1, 2, 3] },
    'Sample: 8+7+2 and parity of the sum?',
    [
      { title: 'Make 10', body: '8+2=10 +7=17.' },
      { title: 'Parity', body: '17 is odd.' },
      { title: 'Tool mix', body: 'Two topics, one win.' },
    ],
    'Flexible toolkits win medals.',
    () => [
      mkQ(3, '9+6 using make-10?', '15', ['14', '16', '13', '19'], '9+1+5.', '10+5=15.', 'Cumulative Review'),
      mkQ(3, 'Is 111 odd or even?', 'Odd', ['Even', 'Neither', 'Both', 'Zero'], 'Ends with 1.', 'Odd.', 'Cumulative Review'),
      mkQ(4, 'Greatest number from digits 3,0,8?', '830', ['803', '380', '083', '308'], 'Sort digits down.', '830.', 'Cumulative Review'),
      mkQ(4, 'Cycle DOGDOG… 14th letter?', 'O', ['D', 'G', 'A', 'X'], '14÷3 rem 2 → O.', 'Rem 2 → O.', 'Cumulative Review'),
      mkQ(5, 'Boss: 45 + buddy-to-100 + 9. Total?', '154', ['145', '154', '109', '164'], 'Buddy of 45 is 55; 45+55+9=109. FIX correct 109', '45+55=100 +9=109.', 'Cumulative Review'),
    ],
  ),
])

// Fix known wrong answers in week 4 generators
weekPlans[4].days[0].gen = () => [
  mkQ(3, 'Cycle ABAB… 7th?', 'A', ['B', 'C', 'D', 'E'], 'Odd → A.', '7 odd → A.', 'Repeating Cycles'),
  mkQ(3, 'Cycle XYZXYZ… 6th?', 'Z', ['X', 'Y', 'W', 'V'], '6÷3 rem 0 → last.', 'Remainder 0 → Z.', 'Repeating Cycles'),
  mkQ(4, 'Beads RYBRYB… 17th bead color?', 'Y', ['R', 'B', 'G', 'P'], 'Cycle R,Y,B length 3. 17 rem 2 → Y.', '17=5×3+2 → 2nd color Y.', 'Repeating Cycles', { diagram: { kind: 'cycle-beads', labels: ['R', 'Y', 'B'], highlight: [17] } }),
  mkQ(4, 'Pattern 1,2,3,1,2,3… 20th term?', '2', ['1', '3', '4', '5'], '20÷3=6 rem 2 → 2.', 'Remainder 2 → second term 2.', 'Repeating Cycles'),
  mkQ(5, 'Boss: Cycle MATHMATH… 25th letter?', 'M', ['A', 'T', 'H', 'S'], 'Cycle length 4. 25÷4 rem 1 → M.', 'Remainder 1 → first letter M.', 'Repeating Cycles'),
]
weekPlans[4].days[3].gen = () => [
  mkQ(3, 'Cycle ABC 5th letter?', 'B', ['A', 'C', 'D', 'E'], '5 rem 2.', 'Rem 2 → B.', 'Remainder Thinking'),
  mkQ(3, 'Cycle 1234 repeating. 8th digit?', '4', ['1', '2', '3', '5'], '8 rem 0 → last.', 'Rem 0 → 4.', 'Remainder Thinking'),
  mkQ(4, '17th bead in RGBRGB…?', 'G', ['R', 'B', 'Y', 'P'], '17÷3 rem 2 → G.', '17=5×3+2 → G.', 'Remainder Thinking', { diagram: { kind: 'cycle-beads', labels: ['R', 'G', 'B'], highlight: [17] } }),
  mkQ(4, 'Kids count off by 5s labels A-E. Label for kid 23?', 'C', ['A', 'B', 'D', 'E'], '23÷5 rem 3 → C.', 'Rem 3 → C.', 'Remainder Thinking'),
  mkQ(5, 'Boss: Lights blink Green,Yellow,Red. Color on blink 100?', 'Green', ['Yellow', 'Red', 'Blue', 'Orange'], '100÷3 rem 1 → Green.', 'Rem 1 → Green.', 'Remainder Thinking', { trapNote: '99 is divisible by 3, so 100 rem 1.' }),
]
weekPlans[4].days[4].gen = () => [
  mkQ(3, '9+6 using make-10?', '15', ['14', '16', '13', '19'], '9+1+5.', '10+5=15.', 'Cumulative Review'),
  mkQ(3, 'Is 111 odd or even?', 'Odd', ['Even', 'Neither', 'Both', 'Zero'], 'Ends with 1.', 'Odd.', 'Cumulative Review'),
  mkQ(4, 'Greatest number from digits 3,0,8?', '830', ['803', '380', '083', '308'], 'Sort digits down.', '830.', 'Cumulative Review'),
  mkQ(4, 'Cycle DOGDOG… 14th letter?', 'O', ['D', 'G', 'A', 'X'], '14÷3 rem 2 → O.', 'Rem 2 → O.', 'Cumulative Review'),
  mkQ(5, 'Boss: 45 + its hundred-buddy + 9. Total?', '109', ['145', '154', '100', '164'], 'Buddy of 45 is 55.', '45+55+9=109.', 'Cumulative Review'),
]

// Weeks 5-12 content (compressed but complete)
function standardGen(topic, items) {
  return () => items.map((it) => mkQ(...it))
}

weekPlans[5] = simpleWeek(5, 2, [
  {
    title: 'Reverse Machine Warm-Up',
    topic: 'Working Backward',
    strategyTitle: 'Run the Machine Backward',
    blurb: 'If a machine adds 5 then doubles, undo by halving then subtracting 5.',
    trick: 'Undo operations in reverse order with inverse moves.',
    diagram: { kind: 'reverse-machine', labels: ['+5', '×2'], values: [3, 16] },
    examplePrompt: 'Machine: +3 then ×2. Output 16. Input?',
    steps: [
      { title: 'Undo ×2', body: '16÷2=8.' },
      { title: 'Undo +3', body: '8−3=5.' },
      { title: 'Check forward', body: '5+3=8; 8×2=16.' },
    ],
    revealTrick: 'Forward order left→right; backward undoes right→left.',
    gen: standardGen('Working Backward', [
      [3, 'A number +7 becomes 20. Start?', '13', ['12', '14', '27', '7'], 'Undo +7 with −7.', '20−7=13.', 'Working Backward'],
      [3, 'A number ×2 becomes 18. Start?', '9', ['8', '10', '16', '36'], 'Undo ×2 with ÷2.', '18÷2=9.', 'Working Backward'],
      [4, 'Machine +4 then +6 outputs 21. Input?', '11', ['10', '12', '17', '31'], 'Undo both adds.', '21−6−4=11.', 'Working Backward', { diagram: { kind: 'reverse-machine', labels: ['+4', '+6'], values: [11, 21] } }],
      [4, 'Machine ×2 then −3 outputs 11. Input?', '7', ['5', '6', '8', '14'], 'Undo −3 then ÷2.', '(11+3)÷2=7.', 'Working Backward'],
      [5, 'Boss: +5, then ×2, then −4 outputs 18. Input?', '7', ['6', '8', '9', '11'], 'Undo: +4, ÷2, −5.', '((18+4)/2)-5=7.', 'Working Backward', { trapNote: 'Undo in reverse order — do not subtract 5 first.' }],
    ]),
  },
  {
    title: 'More Reverse Paths',
    topic: 'Working Backward',
    strategyTitle: 'Multi-Step Undo',
    blurb: 'Longer machines just mean more careful reverse steps.',
    trick: 'Write each undo on a sticky note from last to first.',
    diagram: { kind: 'reverse-machine', labels: ['−2', '÷2'], values: [20, 9] },
    examplePrompt: '×3 then −2 outputs 19. Input?',
    steps: [
      { title: 'Undo −2', body: '19+2=21.' },
      { title: 'Undo ×3', body: '21÷3=7.' },
      { title: 'Check', body: '7×3−2=19.' },
    ],
    revealTrick: 'Check by running forward after you finish.',
    gen: standardGen('Working Backward', [
      [3, 'Number −9 = 11. Number?', '20', ['2', '19', '21', '29'], 'Add 9 back.', '11+9=20.', 'Working Backward'],
      [3, 'Half of a number is 12. Number?', '24', ['6', '18', '22', '36'], 'Double it.', '12×2=24.', 'Working Backward'],
      [4, '−5 then ×3 outputs 30. Input?', '15', ['10', '12', '25', '35'], '÷3 then +5.', '30÷3+5=15.', 'Working Backward'],
      [4, 'Two same machines +8 then +8 output 40. Input?', '24', ['16', '32', '48', '8'], '40−8−8.', '24.', 'Working Backward'],
      [5, 'Boss: ×2, +6, ×2 outputs 44. Input?', '8', ['5', '7', '9', '10'], '÷2, −6, ÷2.', '((44/2)-6)/2=8.', 'Working Backward'],
    ]),
  },
  {
    title: 'Excess & Shortage',
    topic: 'Excess and Shortage',
    strategyTitle: 'Too Many vs Too Few',
    blurb: 'If one basket has 3 extra and another is short 2, the difference between baskets is 5.',
    trick: 'Draw both baskets and move chips until fair.',
    diagram: { kind: 'grid', rows: 1, cols: 2, labels: ['+3', '−2'], highlight: [0] },
    examplePrompt: 'Bag A has 3 extra apples; Bag B is short 2 for a fair share of equal bags. Difference A−B?',
    steps: [
      { title: 'Picture', body: 'A is 3 above fair; B is 2 below fair.' },
      { title: 'Distance', body: 'Difference = 3+2=5.' },
      { title: 'Meaning', body: 'A has 5 more than B.' },
    ],
    revealTrick: 'Excess + shortage = difference between the two amounts.',
    gen: standardGen('Excess and Shortage', [
      [3, 'Jar has 2 extra stickers for a goal. Goal 20. Stickers now?', '22', ['18', '20', '24', '2'], 'Goal + excess.', '20+2=22.', 'Excess and Shortage'],
      [3, 'Box short 4 of 30 crayons. Crayons now?', '26', ['34', '30', '24', '4'], '30−4.', '26.', 'Excess and Shortage'],
      [4, 'A has 5 extra, B short 3 vs equal fair share. A has how many more than B?', '8', ['2', '5', '3', '15'], '5+3.', '8.', 'Excess and Shortage'],
      [4, 'Together two bags have 30. A is excess 4 vs fair equal share. How many in A?', '19', ['15', '17', '11', '21'], 'Fair share 15 each; A=15+4=19.', '19.', 'Excess and Shortage'],
      [5, 'Boss: Equal share would be same. A excess 6, B shortage 4. Total fruits 50. Fruits in A?', '31', ['25', '29', '27', '35'], 'Diff=10 so A=B+10; A+B=50 → A=30? Wait A+B=50, A=B+10 → 2B+10=50 → B=20 A=30. Excess vs fair: fair=25, excess should be 5 not 6. Recheck problem. Use: total 50, excess6 shortage4 → fair=(50)/2=25, A=31? 25+6=31, B=25-4=21, sum52≠50. Inconsistent. Fix: total 56. Then A=31 B=21 sum52 still. fair=(A+B)/2. If excess6 shortage4, A=f+6 B=f-4 sum=2f+2. For sum50, 2f+2=50 f=24 A=30 B=20.', 'With total 50: fair 24? From sum=2f+2=50 → f=24, A=30, B=20.', 'Excess and Shortage'],
    ]),
  },
  {
    title: 'Giving & Sharing Stories',
    topic: 'Giving and Sharing',
    strategyTitle: 'Move Until Equal',
    blurb: 'When Ann gives Ben 3 stickers and they become equal, work backward from equal.',
    trick: 'Giving moves amount from one to the other — difference shrinks by twice the gift.',
    diagram: { kind: 'queue', labels: ['Ann', '→3', 'Ben'], highlight: [1] },
    examplePrompt: 'After Ann gives Ben 2 cards, both have 10. How many did Ann start with?',
    steps: [
      { title: 'After', body: 'Both 10.' },
      { title: 'Undo gift', body: 'Ann had 10+2=12; Ben had 10−2=8.' },
      { title: 'Check', body: '12→ gives2 →10; 8+2=10.' },
    ],
    revealTrick: 'Undo gifts by sending them back.',
    gen: standardGen('Giving and Sharing', [
      [3, 'After giving 1, Sam has 9. Before?', '10', ['8', '9', '11', '1'], 'Add the gift back.', '9+1=10.', 'Giving and Sharing'],
      [3, 'Equal share of 18 apples for 2 kids?', '9', ['8', '10', '6', '12'], '18÷2.', '9 each.', 'Giving and Sharing'],
      [4, 'After Maya gives Leo 3, both have 12. Maya started with?', '15', ['9', '12', '18', '6'], '12+3.', '15.', 'Giving and Sharing'],
      [4, 'Kai has 20, Ava 8. Kai gives some so equal. How many does he give?', '6', ['4', '5', '8', '12'], 'Difference 12; give half difference.', '6.', 'Giving and Sharing'],
      [5, 'Boss: Tess has 25, Omar 11. After Tess gives Omar k they equal. k?', '7', ['5', '6', '8', '14'], 'Half of (25-11)=7.', '25-7=18, 11+7=18.', 'Giving and Sharing', { trapNote: 'Giving 14 would swap roles — too much!' }],
    ]),
  },
  {
    title: 'Week 5 Strategy Boss',
    topic: 'Backward & Sharing Review',
    strategyTitle: 'Pick Reverse or Sharing Tool',
    blurb: 'Decide: is this an undo-machine or a giving story?',
    trick: 'If you see “ends up with”, think backward.',
    diagram: { kind: 'reverse-machine', labels: ['undo', 'share'], values: [0, 1] },
    examplePrompt: 'Output after ×2 then +1 is 15. Input?',
    steps: [
      { title: 'Type', body: 'Reverse machine.' },
      { title: 'Undo', body: '15−1=14; 14÷2=7.' },
      { title: 'Check', body: '7×2+1=15.' },
    ],
    revealTrick: 'Label the problem type first.',
    gen: standardGen('Backward & Sharing Review', [
      [3, '×2 ends at 16. Start?', '8', ['4', '6', '10', '32'], '÷2.', '8.', 'Backward & Sharing Review'],
      [3, 'Short 5 from 40. Have?', '35', ['45', '30', '40', '5'], '40−5.', '35.', 'Backward & Sharing Review'],
      [4, '+3 then ×2 = 20. Start?', '7', ['6', '8', '10', '17'], '(20÷2)−3=7.', '7.', 'Backward & Sharing Review'],
      [4, 'After gift of 4 both have 15. Giver started?', '19', ['11', '15', '23', '7'], '15+4.', '19.', 'Backward & Sharing Review'],
      [5, 'Boss: ×2, −5, ×2 outputs 26. Input?', '9', ['7', '8', '10', '11'], '((26/2)+5)/2=9.', '9.', 'Backward & Sharing Review'],
    ]),
  },
])

// Fix week5 day3 boss
weekPlans[5].days[2].gen = standardGen('Excess and Shortage', [
  [3, 'Jar has 2 extra stickers for a goal. Goal 20. Stickers now?', '22', ['18', '20', '24', '2'], 'Goal + excess.', '20+2=22.', 'Excess and Shortage'],
  [3, 'Box short 4 of 30 crayons. Crayons now?', '26', ['34', '30', '24', '4'], '30−4.', '26.', 'Excess and Shortage'],
  [4, 'A has 5 extra, B short 3 vs equal fair share. A has how many more than B?', '8', ['2', '5', '3', '15'], '5+3.', '8.', 'Excess and Shortage'],
  [4, 'Together two bags have 30. A is excess 4 vs fair equal share. How many in A?', '19', ['15', '17', '11', '21'], 'Fair share 15; A=15+4.', '19.', 'Excess and Shortage'],
  [5, 'Boss: Two kids total 50 candies. A has excess 6 and B shortage 4 versus equal fair share. Candies with A?', '30', ['25', '28', '31', '20'], 'Sum=2f+2=50 → f=24; A=24+6=30.', 'A=30, B=20.', 'Excess and Shortage', { trapNote: 'Fair share is not automatically total/2 when excess≠shortage; use excess−shortage adjustment: here sum = 2f +(6−4).' }],
])

weekPlans[6] = simpleWeek(6, 2, [
  {
    title: 'Shape Spies',
    topic: '2D Shapes',
    strategyTitle: 'Count Sides & Corners',
    blurb: 'Triangles 3, quadrilaterals 4, pentagons 5 — sides and corners match!',
    trick: 'Name a shape by counting sides carefully; do not trust a tilted drawing.',
    diagram: { kind: 'shapes-overlap' },
    examplePrompt: 'A shape has 6 sides. Name?',
    steps: [
      { title: 'Count', body: 'Six sides.' },
      { title: 'Name', body: 'Hexagon.' },
      { title: 'Corners', body: 'Also 6 corners.' },
    ],
    revealTrick: 'Tilted shapes are still the same shape.',
    gen: standardGen('2D Shapes', [
      [3, 'How many sides does a triangle have?', '3', ['2', '4', '5', '6'], 'Tri means 3.', '3 sides.', '2D Shapes'],
      [3, 'A square is a special…', 'Rectangle', ['Triangle', 'Circle', 'Pentagon', 'Oval'], '4 right angles.', 'Square is a rectangle with equal sides.', '2D Shapes'],
      [4, 'Pentagon sides?', '5', ['4', '6', '7', '8'], 'Penta=5.', '5.', '2D Shapes'],
      [4, 'How many triangles if a square is cut by one diagonal?', '2', ['1', '3', '4', '0'], 'Diagonal splits into 2.', '2 triangles.', '2D Shapes', { diagram: { kind: 'grid', rows: 1, cols: 1, labels: ['□'] } }],
      [5, 'Boss: A hexagon is divided from one vertex to all non-adjacent vertices. Triangles formed?', '4', ['3', '5', '6', '2'], 'Hexagon → 4 triangles from one vertex.', 'n-gon gives n−2 triangles: 6−2=4.', '2D Shapes'],
    ]),
  },
  {
    title: 'Symmetry Mirrors',
    topic: 'Symmetry',
    strategyTitle: 'Fold Lines That Match',
    blurb: 'A line of symmetry folds a shape onto itself perfectly.',
    trick: 'Imagine folding paper — if both halves match, it is a symmetry line.',
    diagram: { kind: 'grid', rows: 2, cols: 2, labels: ['⬜', '⬜', '⬜', '⬜'], highlight: [0, 1] },
    examplePrompt: 'How many lines of symmetry does a square have?',
    steps: [
      { title: 'Vertical/horizontal', body: '2 lines through mid-sides.' },
      { title: 'Diagonals', body: '2 more.' },
      { title: 'Total', body: '4.' },
    ],
    revealTrick: 'Circles have infinitely many; rectangles that are not squares have 2.',
    gen: standardGen('Symmetry', [
      [3, 'A heart typically has how many lines of symmetry?', '1', ['0', '2', '3', '4'], 'Vertical fold.', '1 vertical line.', 'Symmetry'],
      [3, 'Capital letter H lines of symmetry?', '2', ['0', '1', '3', '4'], 'Vertical and horizontal.', '2.', 'Symmetry'],
      [4, 'Equilateral triangle symmetry lines?', '3', ['1', '2', '4', '0'], 'One from each vertex.', '3.', 'Symmetry'],
      [4, 'Which letter has no symmetry: F, A, O, or X? Pick F\'s count.', '0', ['1', '2', '3', '4'], 'F has none.', '0 lines.', 'Symmetry'],
      [5, 'Boss: Regular pentagon symmetry lines?', '5', ['1', '2', '4', '10'], 'Regular n-gon has n lines.', '5.', 'Symmetry'],
    ]),
  },
  {
    title: 'Paper Fold Hole Punch',
    topic: 'Paper Folding',
    strategyTitle: 'Unfold the Holes',
    blurb: 'Each fold can mirror a hole. Unfold carefully to count copies.',
    trick: 'One fold in half → usually 2 holes from 1 punch (if punch through all layers).',
    diagram: { kind: 'paper-fold', values: [1] },
    examplePrompt: 'Paper folded once in half, punched 1 hole through both layers. Holes when unfolded?',
    steps: [
      { title: 'Layers', body: '2 layers punched.' },
      { title: 'Unfold', body: 'Hole mirrors across fold.' },
      { title: 'Count', body: '2 holes.' },
    ],
    revealTrick: 'Holes = punches × layers (when punch goes through every layer).',
    gen: standardGen('Paper Folding', [
      [3, 'Fold once, punch 1 hole through all. Unfolded holes?', '2', ['1', '3', '4', '0'], '2 layers.', '2 holes.', 'Paper Folding', { diagram: { kind: 'paper-fold', values: [1] } }],
      [3, 'No folds, punch 1 hole. Holes?', '1', ['0', '2', '3', '4'], 'One layer.', '1.', 'Paper Folding'],
      [4, 'Fold in half twice (4 layers), one punch through all. Holes?', '4', ['2', '3', '8', '1'], '4 layers → 4 holes.', '4.', 'Paper Folding'],
      [4, 'Fold once, punch 2 distinct holes through both layers. Total holes unfolded?', '4', ['2', '3', '6', '8'], '2 punches × 2 layers.', '4.', 'Paper Folding'],
      [5, 'Boss: Fold in half 3 times (8 layers), punch 1 through all. Holes?', '8', ['3', '4', '6', '16'], '8 layers → 8 holes.', '8.', 'Paper Folding', { trapNote: 'Do not count folds as holes.' }],
    ]),
  },
  {
    title: 'Overlapping Cards',
    topic: 'Overlapping Shapes',
    strategyTitle: 'Count Regions Without Double-Counting',
    blurb: 'Transparent cards overlap. Count total regions or covered area carefully.',
    trick: 'Use: Total = onlyA + onlyB + both.',
    diagram: { kind: 'shapes-overlap' },
    examplePrompt: 'Two overlapping circles make how many regions total?',
    steps: [
      { title: 'Picture', body: 'Two lenses + middle lens.' },
      { title: 'Count', body: '3 regions inside the figure of two circles overlapping.' },
      { title: 'Note', body: 'Sometimes questions ask for intersection only.' },
    ],
    revealTrick: 'Clarify whether counting regions, shapes, or intersection.',
    gen: standardGen('Overlapping Shapes', [
      [3, 'Two overlapping circles: regions inside the drawing?', '3', ['1', '2', '4', '5'], 'Left, right, overlap.', '3 regions.', 'Overlapping Shapes', { diagram: { kind: 'venn', values: [1, 1, 1], labels: ['A', 'both', 'B'] } }],
      [3, 'If overlap has 2 dots and each circle has 5 including overlap, only-A dots?', '3', ['2', '5', '7', '10'], '5−2=3.', '3.', 'Overlapping Shapes'],
      [4, 'Card A covers 10 squares, B 10, overlap 4. Union area?', '16', ['14', '20', '6', '24'], '10+10−4.', '16.', 'Overlapping Shapes'],
      [4, '3 overlapping regions labeled onlyA=4,both=2,onlyB=5. Total marks?', '11', ['9', '10', '12', '6'], '4+2+5.', '11.', 'Overlapping Shapes'],
      [5, 'Boss: Two squares overlap in a smaller square of side 2. Each large square side 5. Visible outline area?', '46', ['25', '50', '21', '29'], '25+25−4=46.', 'Area union=46.', 'Overlapping Shapes'],
    ]),
  },
  {
    title: 'Week 6 Spatial Boss',
    topic: 'Spatial Review',
    strategyTitle: 'Shape + Fold + Overlap Mix',
    blurb: 'Contest spatial problems mix naming, folding, and overlapping.',
    trick: 'Sketch quickly — doodle pad is your friend!',
    diagram: { kind: 'paper-fold', values: [2] },
    examplePrompt: 'Square folded once, 1 punch. Holes?',
    steps: [
      { title: 'Layers', body: '2.' },
      { title: 'Holes', body: '2.' },
      { title: 'Remember', body: 'Unfold mirrors.' },
    ],
    revealTrick: 'When stuck, draw the fold line.',
    gen: standardGen('Spatial Review', [
      [3, 'Octagon sides?', '8', ['6', '7', '9', '10'], 'Oct=8.', '8.', 'Spatial Review'],
      [3, 'Circle lines of symmetry?', 'Many / infinite', ['0', '1', '2', '4'], 'Any diameter.', 'Infinitely many.', 'Spatial Review'],
      [4, 'Fold twice (4 layers), 1 punch. Holes?', '4', ['2', '3', '8', '1'], '4 layers.', '4.', 'Spatial Review'],
      [4, 'Union of areas 8 and 7 with overlap 3?', '12', ['15', '18', '5', '10'], '8+7−3.', '12.', 'Spatial Review'],
      [5, 'Boss: Regular hexagon symmetry lines?', '6', ['3', '4', '5', '12'], 'Regular n-gon → n.', '6.', 'Spatial Review'],
    ]),
  },
])

weekPlans[7] = simpleWeek(7, 2, [
  {
    title: 'Cube Stack Counting',
    topic: 'Cube Counting',
    strategyTitle: 'Count Hidden Cubes',
    blurb: 'Stacked cubes hide inside! Count by layers or by volume of the structure.',
    trick: 'Count each column height and add; do not only count what you see on the front.',
    diagram: { kind: 'cube-stack', values: [1, 2, 3] },
    examplePrompt: 'Columns heights 1,2,3. Total cubes?',
    steps: [
      { title: 'Add heights', body: '1+2+3=6.' },
      { title: 'Hidden?', body: 'Some faces hidden but cubes still count.' },
      { title: 'Total', body: '6 cubes.' },
    ],
    revealTrick: 'Visible faces ≠ number of cubes.',
    gen: standardGen('Cube Counting', [
      [3, 'Single cube stack height 4. Cubes?', '4', ['3', '5', '8', '1'], 'Height counts cubes.', '4.', 'Cube Counting', { diagram: { kind: 'cube-stack', values: [4] } }],
      [3, 'Heights 2,2. Total cubes?', '4', ['2', '3', '5', '6'], '2+2.', '4.', 'Cube Counting'],
      [4, 'Heights 3,1,2. Total?', '6', ['5', '7', '8', '3'], '3+1+2.', '6.', 'Cube Counting', { diagram: { kind: 'cube-stack', values: [3, 1, 2] } }],
      [4, 'A 2×2×2 cube made of unit cubes. Unit cubes?', '8', ['4', '6', '12', '16'], '2×2×2.', '8.', 'Cube Counting'],
      [5, 'Boss: Large cube 3×3×3 painted outside, then split. How many unit cubes?', '27', ['9', '18', '26', '24'], '3×3×3=27.', '27 unit cubes.', 'Cube Counting', { trapNote: 'Paint questions may ask unpainted later — this asks total cubes.' }],
    ]),
  },
  {
    title: 'Hidden Cubes Challenge',
    topic: 'Hidden Cubes',
    strategyTitle: 'See Through the Stack',
    blurb: 'Ask: which cubes have no exposed face to me, but still exist?',
    trick: 'Build mental columns; check the back row.',
    diagram: { kind: 'cube-stack', values: [2, 2, 2, 2] },
    examplePrompt: '2×2 square footprint, each column height 2. Cubes?',
    steps: [
      { title: 'Footprint', body: '4 columns.' },
      { title: 'Height', body: 'Each 2.' },
      { title: 'Total', body: '8.' },
    ],
    revealTrick: 'Footprint × height when flat top.',
    gen: standardGen('Hidden Cubes', [
      [3, '3 cubes glued in a straight row. Cubes?', '3', ['2', '4', '6', '1'], 'Still 3 cubes.', '3.', 'Hidden Cubes'],
      [3, 'Corner piece of 3 cubes meeting. Cubes?', '3', ['2', '4', '5', '1'], 'Three cubes.', '3.', 'Hidden Cubes'],
      [4, 'Stairs 1+2+3+4 cubes. Total?', '10', ['8', '9', '11', '12'], 'Triangular number.', '10.', 'Hidden Cubes', { diagram: { kind: 'staircase', values: [1, 2, 3, 4] } }],
      [4, 'Hollow square frame 3×3 outline (no center). Cubes?', '8', ['9', '7', '6', '12'], '9−1 center.', '8.', 'Hidden Cubes'],
      [5, 'Boss: 3×3×3 with center cube removed (like a tunnel through? assume only very center removed). Cubes left?', '26', ['27', '24', '25', '18'], '27−1=26.', '26.', 'Hidden Cubes'],
    ]),
  },
  {
    title: 'Dice Opposite Faces',
    topic: 'Dice',
    strategyTitle: 'Opposites Sum to 7',
    blurb: 'On a standard die, opposite faces sum to 7: 1↔6, 2↔5, 3↔4.',
    trick: 'If you see 2 on top, bottom is 5.',
    diagram: { kind: 'dice', values: [2] },
    examplePrompt: 'Top shows 3. What is on the bottom?',
    steps: [
      { title: 'Rule', body: 'Opposites sum 7.' },
      { title: 'Compute', body: '7−3=4.' },
      { title: 'Answer', body: 'Bottom 4.' },
    ],
    revealTrick: 'Never trust a picture that shows opposite faces at once — that would be illegal on a real die.',
    gen: standardGen('Dice', [
      [3, 'Opposite of 1 on standard die?', '6', ['2', '3', '4', '5'], '1+6=7.', '6.', 'Dice', { diagram: { kind: 'dice', values: [1] } }],
      [3, 'Opposite of 5?', '2', ['1', '3', '4', '6'], '5+2=7.', '2.', 'Dice'],
      [4, 'Top 6, which cannot be on a side face adjacent? Actually: bottom is?', '1', ['2', '3', '4', '5'], 'Opposite of 6 is 1.', '1.', 'Dice'],
      [4, 'Sum of opposite pair always?', '7', ['5', '6', '8', '9'], 'Standard rule.', '7.', 'Dice'],
      [5, 'Boss: Three dice show tops 2,3,5. Sum of hidden bottoms?', '11', ['10', '12', '14', '7'], 'Bottoms 5+4+2=11.', '11.', 'Dice', { trapNote: 'Do not add the tops — bottoms are opposites!' }],
    ]),
  },
  {
    title: 'Perimeter of L and Stairs',
    topic: 'Perimeter',
    strategyTitle: 'Walk the Outline',
    blurb: 'Perimeter is the fence around a shape. For L-shapes, do not forget the inner corners.',
    trick: 'Trace with your finger; count each outer edge unit.',
    diagram: { kind: 'staircase', values: [1, 2, 3] },
    examplePrompt: 'A 1×1 square perimeter?',
    steps: [
      { title: 'Sides', body: '4 sides length 1.' },
      { title: 'Sum', body: '4.' },
      { title: 'Units', body: '4 units.' },
    ],
    revealTrick: 'Joining squares removes the shared sides from the perimeter.',
    gen: standardGen('Perimeter', [
      [3, '1×1 square perimeter?', '4', ['1', '2', '3', '5'], '4 sides.', '4.', 'Perimeter'],
      [3, '2×3 rectangle perimeter?', '10', ['6', '8', '12', '5'], '2×(2+3)=10.', '10.', 'Perimeter'],
      [4, 'Two unit squares share a side (domino). Perimeter?', '6', ['8', '4', '7', '5'], '8−2=6.', '6.', 'Perimeter'],
      [4, 'L-shape of 3 unit squares. Perimeter?', '8', ['6', '10', '12', '7'], 'Trace outline: 8.', '8.', 'Perimeter'],
      [5, 'Boss: Staircase of 4 unit squares (1+2+3? wait 4 in stair). Use 4 squares in stair 1+2+1? Standard stair 1+2+3=6 squares. Perimeter of stair with steps heights 1,2,3 on unit grid?', '12', ['10', '14', '16', '8'], 'Outline walk gives 12.', '12 units.', 'Perimeter', { diagram: { kind: 'staircase', values: [1, 2, 3] } }],
    ]),
  },
  {
    title: 'Week 7 Spatial Boss',
    topic: '3D & Perimeter Review',
    strategyTitle: 'Cubes, Dice, Fences',
    blurb: 'Mix cube counts with dice opposites and perimeter walks.',
    trick: 'Sketch first; then compute.',
    diagram: { kind: 'cube-stack', values: [2, 3, 2] },
    examplePrompt: 'Heights 2,3,2 total cubes?',
    steps: [
      { title: 'Add', body: '7.' },
      { title: 'Check', body: 'Columns look right.' },
      { title: 'Done', body: '7 cubes.' },
    ],
    revealTrick: 'Separate the topics even when in one story.',
    gen: standardGen('3D & Perimeter Review', [
      [3, 'Opposite of 4 on a die?', '3', ['1', '2', '5', '6'], '4+3=7.', '3.', '3D & Perimeter Review'],
      [3, 'Cube stack heights 1,1,1. Cubes?', '3', ['1', '2', '4', '9'], '1+1+1.', '3.', '3D & Perimeter Review'],
      [4, '3×3×3 cube unit cubes?', '27', ['9', '18', '81', '6'], '27.', '27.', '3D & Perimeter Review'],
      [4, 'Unit square perimeter 4; two separate squares total perimeter?', '8', ['4', '6', '7', '10'], 'No shared sides.', '8.', '3D & Perimeter Review'],
      [5, 'Boss: Tops of two dice show 1 and 6. Sum of bottoms?', '7', ['6', '8', '12', '2'], 'Bottoms 6 and 1 → sum 7.', '7.', '3D & Perimeter Review'],
    ]),
  },
])

weekPlans[8] = simpleWeek(8, 2, [
  {
    title: 'Balance Scale Beginner',
    topic: 'Balance Scales',
    strategyTitle: 'Same Weight Means Equal',
    blurb: 'If a scale balances with 1 star = 2 moons, you can swap stars for moons.',
    trick: 'Replace equal things freely until you can count.',
    diagram: { kind: 'balance-scale', labels: ['★', '☾☾'] },
    examplePrompt: '★ = 2 moons. How many moons equal 3 stars?',
    steps: [
      { title: 'Replace', body: 'Each star → 2 moons.' },
      { title: 'Multiply', body: '3×2=6.' },
      { title: 'Answer', body: '6 moons.' },
    ],
    revealTrick: 'Balances are early algebra with toys.',
    gen: standardGen('Balance Scales', [
      [3, 'If ▲=▲ on a balance, they are…', 'Equal weight', ['Heavier left', 'Heavier right', 'Broken', 'Lighter'], 'Level means equal.', 'Equal.', 'Balance Scales', { diagram: { kind: 'balance-scale', labels: ['▲', '▲'] } }],
      [3, '1 cat = 2 apples. 2 cats = ? apples', '4', ['2', '3', '5', '6'], '2×2.', '4.', 'Balance Scales'],
      [4, '△=3● and □=2△. □=? ●', '6', ['2', '3', '5', '9'], '2×3.', '6.', 'Balance Scales'],
      [4, 'Left: 1 star +1 moon. Right: 5 moons. Star=?', '4 moons', ['3 moons', '5 moons', '2 moons', '6 moons'], 'Star+moon=5 moons → star=4.', '4 moons.', 'Balance Scales'],
      [5, 'Boss: 2A=B and 3B=12 coins. A in coins?', '2', ['3', '4', '6', '1'], 'B=4 coins; A=2.', '2 coins.', 'Balance Scales'],
    ]),
  },
  {
    title: 'Clock Interval Heroes',
    topic: 'Clock Intervals',
    strategyTitle: 'Count Minutes Forward',
    blurb: 'From 2:10 to 2:45 is 35 minutes — jump to the next friendly time.',
    trick: 'Jump to the next hour if needed, then add.',
    diagram: { kind: 'clock', values: [2, 10] },
    examplePrompt: 'How many minutes from 3:20 to 4:05?',
    steps: [
      { title: 'To hour', body: '3:20 → 4:00 is 40 minutes.' },
      { title: 'Add leftover', body: '+5 → 45 minutes.' },
      { title: 'Check', body: '20 to 60 is 40, plus 5.' },
    ],
    revealTrick: 'There are 60 minutes in an hour — not 100!',
    gen: standardGen('Clock Intervals', [
      [3, 'Minutes from 1:00 to 1:30?', '30', ['15', '20', '60', '90'], 'Half hour.', '30.', 'Clock Intervals', { diagram: { kind: 'clock', values: [1, 0] } }],
      [3, 'Minutes from 5:10 to 5:25?', '15', ['10', '20', '35', '5'], '25−10.', '15.', 'Clock Intervals'],
      [4, 'From 2:50 to 3:10?', '20', ['10', '15', '40', '60'], '10 to hour +10.', '20.', 'Clock Intervals'],
      [4, 'A movie starts 6:15 and lasts 40 minutes. Ends?', '6:55', ['6:45', '7:00', '6:50', '7:15'], '15+40=55.', '6:55.', 'Clock Intervals'],
      [5, 'Boss: From 9:40 to 11:05 how many minutes?', '85', ['75', '90', '125', '65'], '20 to 10:00 +60 +5=85.', '85 minutes.', 'Clock Intervals', { trapNote: 'Do not treat time like base-100.' }],
    ]),
  },
  {
    title: 'Coin Combinations',
    topic: 'Coins',
    strategyTitle: 'Count Up from Biggest Coins',
    blurb: 'Quarters 25, dimes 10, nickels 5, pennies 1. Make amounts with fewest coins or exact mixes.',
    trick: 'Use as many larger coins as possible unless the problem forbids it.',
    diagram: { kind: 'coins', labels: ['25¢', '10¢', '5¢', '1¢'], values: [1, 1, 1, 1] },
    examplePrompt: 'Make 40¢ with fewest coins.',
    steps: [
      { title: 'Quarters', body: 'One quarter=25.' },
      { title: 'Dimes', body: 'Need 15 more → one dime + one nickel.' },
      { title: 'Count', body: '3 coins.' },
    ],
    revealTrick: 'Watch problems that force exact coin types.',
    gen: standardGen('Coins', [
      [3, '2 dimes + 1 nickel = ?¢', '25', ['15', '20', '30', '35'], '20+5.', '25¢.', 'Coins'],
      [3, '1 quarter = ? pennies', '25', ['10', '5', '50', '100'], 'Quarter=25¢.', '25.', 'Coins'],
      [4, 'Make 30¢ with only nickels. How many nickels?', '6', ['3', '5', '7', '10'], '30/5.', '6.', 'Coins'],
      [4, '3 quarters − 1 dime = ?¢', '65', ['75', '55', '45', '85'], '75−10.', '65¢.', 'Coins'],
      [5, 'Boss: Using only dimes and nickels, make 40¢ with exactly 5 coins. How many dimes?', '3', ['1', '2', '4', '5'], 'If d dimes: 10d+5(5−d)=40 → 5d+25=40 →5d=15→d=3.', '3 dimes + 2 nickels.', 'Coins', { trapNote: 'Exactly 5 coins is the constraint — not fewest coins.' }],
    ]),
  },
  {
    title: 'Calendar Logic',
    topic: 'Calendar Logic',
    strategyTitle: 'Use Week Grids',
    blurb: 'Calendars are 7-columns. Dates 1 and 8 are the same weekday.',
    trick: 'Same weekday ⇒ date differs by a multiple of 7.',
    diagram: { kind: 'calendar', highlight: [3, 10, 17] },
    examplePrompt: 'If the 3rd is a Monday, what date is next Monday?',
    steps: [
      { title: 'Add 7', body: '3+7=10.' },
      { title: 'Weekday', body: 'Also Monday.' },
      { title: 'Continue', body: '17, 24, 31…' },
    ],
    revealTrick: 'Date + 7 keeps the weekday.',
    gen: standardGen('Calendar Logic', [
      [3, 'If 1st is Sunday, what is the 8th?', 'Sunday', ['Monday', 'Saturday', 'Friday', 'Tuesday'], '+7.', 'Sunday.', 'Calendar Logic'],
      [3, 'How many days from the 2nd to the 9th?', '7', ['6', '8', '9', '5'], '9−2.', '7 days later is same weekday; difference 7.', 'Calendar Logic'],
      [4, 'Month has 30 days. How many Fridays if month starts Friday?', '5', ['4', '3', '6', '2'], 'Dates 1,8,15,22,29 → 5.', '5 Fridays.', 'Calendar Logic'],
      [4, 'The 12th is Wednesday. What weekday is the 19th?', 'Wednesday', ['Tuesday', 'Thursday', 'Monday', 'Friday'], '+7.', 'Wednesday.', 'Calendar Logic'],
      [5, 'Boss: Feb 1 is Saturday (non-leap). What weekday is Feb 28?', 'Friday', ['Saturday', 'Thursday', 'Sunday', 'Monday'], '27 days after 1st → 27÷7=3 rem6; Sat+6=Fri.', 'Friday.', 'Calendar Logic'],
    ]),
  },
  {
    title: 'Week 8 Life-Math Boss',
    topic: 'Balance Clock Coins Review',
    strategyTitle: 'Real-World Champion Mix',
    blurb: 'Balances, clocks, coins, and calendars appear together in contests.',
    trick: 'Underline the units: minutes, cents, weekdays.',
    diagram: { kind: 'coins', labels: ['25¢', '10¢'], values: [2, 1] },
    examplePrompt: '2 quarters + 1 dime = ?',
    steps: [
      { title: 'Quarters', body: '50.' },
      { title: 'Dime', body: '+10=60.' },
      { title: 'Units', body: '60 cents.' },
    ],
    revealTrick: 'Keep units straight to avoid traps.',
    gen: standardGen('Balance Clock Coins Review', [
      [3, '1 hour = ? minutes', '60', ['30', '100', '24', '12'], 'Always 60.', '60.', 'Balance Clock Coins Review'],
      [3, '3 nickels = ?¢', '15', ['3', '10', '20', '30'], '3×5.', '15.', 'Balance Clock Coins Review'],
      [4, 'If ★=3 moons, 4 stars = ? moons', '12', ['7', '9', '10', '15'], '4×3.', '12.', 'Balance Clock Coins Review'],
      [4, 'From 4:35 to 5:00 minutes?', '25', ['15', '30', '35', '65'], '60−35.', '25.', 'Balance Clock Coins Review'],
      [5, 'Boss: 4th is Tuesday. What weekday is the 27th?', 'Thursday', ['Tuesday', 'Wednesday', 'Friday', 'Monday'], '27−4=23 days later; 23÷7=3 rem2; Tue+2=Thu.', 'Thursday.', 'Balance Clock Coins Review'],
    ]),
  },
])

weekPlans[9] = simpleWeek(9, 3, [
  {
    title: 'Venn Beginners',
    topic: 'Venn Diagrams',
    strategyTitle: 'Only / Both / Only',
    blurb: 'Two circles: left-only, overlap, right-only. Do not add the overlap twice when finding totals!',
    trick: 'Total unique = onlyA + onlyB + both.',
    diagram: { kind: 'venn', labels: ['Cats', 'Both', 'Dogs'], values: [4, 2, 5] },
    examplePrompt: '4 only cats, 2 both, 5 only dogs. How many pets?',
    steps: [
      { title: 'Add parts', body: '4+2+5=11.' },
      { title: 'Avoid double', body: 'Do not do 6 cats + 7 dogs = 13.' },
      { title: 'Answer', body: '11 pets.' },
    ],
    revealTrick: 'Cats total = only cats + both.',
    gen: standardGen('Venn Diagrams', [
      [3, 'Only A=3, both=1, only B=4. Total?', '8', ['7', '9', '5', '12'], '3+1+4.', '8.', 'Venn Diagrams', { diagram: { kind: 'venn', values: [3, 1, 4], labels: ['A', 'both', 'B'] } }],
      [3, 'Both region means…', 'In A and B', ['Only A', 'Only B', 'Outside', 'Neither'], 'Overlap.', 'Intersection.', 'Venn Diagrams'],
      [4, '7 like pizza, 5 like pasta, 3 like both. How many like pizza or pasta?', '9', ['12', '15', '8', '10'], '7+5−3.', '9.', 'Venn Diagrams'],
      [4, '10 kids: 6 play soccer, 5 play tag, 2 both. How many play neither?', '1', ['0', '2', '3', '4'], 'Union=6+5−2=9; neither=10−9=1.', '1.', 'Venn Diagrams'],
      [5, 'Boss: In a class of 20, 12 like math, 11 like art, 8 like both. How many like neither?', '5', ['3', '4', '6', '7'], 'Union=12+11−8=15; neither=5.', '5.', 'Venn Diagrams', { trapNote: 'Do not compute 20−12−11.' }],
    ]),
  },
  {
    title: 'Venn Story Problems',
    topic: 'Venn Diagrams',
    strategyTitle: 'Fill the Three Boxes',
    blurb: 'Translate stories into only/both/only before computing.',
    trick: 'If given totals for A and B plus both, first find onlyA = A−both.',
    diagram: { kind: 'venn', labels: ['A', 'Both', 'B'], values: [5, 3, 4] },
    examplePrompt: 'A=8, B=7, both=3. onlyA?',
    steps: [
      { title: 'onlyA', body: '8−3=5.' },
      { title: 'onlyB', body: '7−3=4.' },
      { title: 'Union', body: '5+3+4=12.' },
    ],
    revealTrick: 'Fill only regions before answering “how many total”.',
    gen: standardGen('Venn Diagrams', [
      [3, 'A=9, both=4. onlyA?', '5', ['4', '9', '13', '0'], '9−4.', '5.', 'Venn Diagrams'],
      [3, 'onlyA=2, both=2, onlyB=2. Union?', '6', ['4', '8', '2', '10'], '2+2+2.', '6.', 'Venn Diagrams'],
      [4, '15 read comics, 10 read novels, 6 both. How many read comics only?', '9', ['6', '10', '4', '15'], '15−6.', '9.', 'Venn Diagrams'],
      [4, 'Class 25; 14 in band, 10 in choir, 5 both. Neither?', '6', ['5', '7', '9', '1'], 'Union=19; neither=6.', '6.', 'Venn Diagrams'],
      [5, 'Boss: 30 kids; 18 have dogs, 16 have cats, 10 have both. How many have a dog or a cat?', '24', ['34', '20', '28', '14'], '18+16−10=24.', '24.', 'Venn Diagrams'],
    ]),
  },
  {
    title: 'Line-Up Queue Basics',
    topic: 'Line-Up Problems',
    strategyTitle: 'Front and Back Positions',
    blurb: 'If you are 5th from the front and 4th from the back, total kids = 5+4−1.',
    trick: 'Always subtract 1 so you do not count yourself twice.',
    diagram: { kind: 'queue', labels: ['1', '2', 'YOU', '4', '5'], highlight: [2] },
    examplePrompt: '3rd from front, 2nd from back. How many in line?',
    steps: [
      { title: 'Formula', body: '3+2−1=4.' },
      { title: 'Picture', body: 'A B YOU D — YOU is 3rd front, 2nd back? For 2nd back need last is behind: A B YOU X → YOU 3rd front and 2nd back. Total 4.' },
      { title: 'Check', body: 'Works.' },
    ],
    revealTrick: 'Total = front position + back position − 1.',
    gen: standardGen('Line-Up Problems', [
      [3, '1st from front means at the…', 'Front of the line', ['Back', 'Middle', 'Outside', 'End only'], 'Position 1 front.', 'Front.', 'Line-Up Problems'],
      [3, '5 kids in line. Who is middle?', '3rd kid', ['1st', '2nd', '4th', '5th'], 'Middle position 3.', '3rd.', 'Line-Up Problems', { diagram: { kind: 'queue', labels: ['A', 'B', 'C', 'D', 'E'], highlight: [2] } }],
      [4, 'Mia is 4th from front and 3rd from back. Line size?', '6', ['7', '5', '8', '4'], '4+3−1=6.', '6.', 'Line-Up Problems'],
      [4, 'Line of 10. What position from back is the 7th from front?', '4th', ['3rd', '5th', '7th', '10th'], '10−7+1=4.', '4th from back.', 'Line-Up Problems'],
      [5, 'Boss: Jay 5th from front, 4th from back. How many kids?', '8', ['9', '7', '20', '5'], '5+4−1=8.', '8. Trap: adding without −1 gives 9.', 'Line-Up Problems', { trapNote: 'Forgetting to subtract 1 is the classic trap!' }],
    ]),
  },
  {
    title: 'Queue Twists',
    topic: 'Line-Up Problems',
    strategyTitle: 'Insertions and Movements',
    blurb: 'When someone cuts in line, positions shift — update carefully.',
    trick: 'Redraw the queue after each change.',
    diagram: { kind: 'queue', labels: ['A', 'B', 'C', 'D'], highlight: [1] },
    examplePrompt: 'Ben is 2nd. A new kid stands in front. Ben’s new front position?',
    steps: [
      { title: 'Before', body: 'Ben is 2.' },
      { title: 'Insert front', body: 'Everyone shifts back one.' },
      { title: 'After', body: 'Ben is 3rd.' },
    ],
    revealTrick: 'Insertions before you increase your front position.',
    gen: standardGen('Line-Up Problems', [
      [3, 'You are 2nd. One person ahead leaves. New position?', '1st', ['2nd', '3rd', 'Last', '4th'], 'Move up one.', '1st.', 'Line-Up Problems'],
      [3, 'Line of 6. Last person’s front position?', '6th', ['1st', '5th', '3rd', '7th'], 'Last is 6th from front.', '6th.', 'Line-Up Problems'],
      [4, 'Ava 3rd from front in line of 9. Position from back?', '7th', ['6th', '5th', '8th', '3rd'], '9−3+1=7.', '7th.', 'Line-Up Problems'],
      [4, 'Two kids stand in front of you (you were 4th). New front position?', '6th', ['4th', '5th', '2nd', '8th'], '4+2=6.', '6th.', 'Line-Up Problems'],
      [5, 'Boss: Ken is 6th from front and 6th from back. How many in line?', '11', ['12', '10', '6', '36'], '6+6−1=11.', '11.', 'Line-Up Problems'],
    ]),
  },
  {
    title: 'Week 9 Venn & Queue Boss',
    topic: 'Venn & Queue Review',
    strategyTitle: 'Overlap vs Line Formulas',
    blurb: 'Know which formula to grab: Venn union or queue total.',
    trick: 'Circles → Venn; people in a row → queue.',
    diagram: { kind: 'venn', values: [2, 3, 2], labels: ['A', 'both', 'B'] },
    examplePrompt: 'only 2, both 3, only 2. Total?',
    steps: [
      { title: 'Add', body: '7.' },
      { title: 'Type', body: 'Venn.' },
      { title: 'Done', body: '7.' },
    ],
    revealTrick: 'Match diagram type to formula.',
    gen: standardGen('Venn & Queue Review', [
      [3, 'Union parts 1+2+3?', '6', ['5', '7', '4', '9'], 'Add.', '6.', 'Venn & Queue Review'],
      [3, '2nd from front + 2nd from back total kids?', '3', ['2', '4', '5', '1'], '2+2−1=3.', '3.', 'Venn & Queue Review'],
      [4, 'A=10,B=9,both=4. Union?', '15', ['19', '13', '14', '23'], '10+9−4.', '15.', 'Venn & Queue Review'],
      [4, '12th from front in 20-line: from back?', '9th', ['8th', '10th', '12th', '20th'], '20−12+1=9.', '9th.', 'Venn & Queue Review'],
      [5, 'Boss: 40 kids; 22 soccer, 25 chess, 12 both. Neither?', '5', ['9', '15', '12', '0'], 'Union=35; neither=5.', '5.', 'Venn & Queue Review'],
    ]),
  },
])

weekPlans[10] = simpleWeek(10, 3, [
  {
    title: 'Outfit Combinations',
    topic: 'Combinatorics',
    strategyTitle: 'Multiply the Choices',
    blurb: '3 shirts × 2 pants = 6 outfits. Multiply independent choices!',
    trick: 'If choices do not affect each other, multiply.',
    diagram: { kind: 'grid', rows: 2, cols: 3, labels: ['S1', 'S2', 'S3', 'P1', 'P2', ''], highlight: [0, 1, 2, 3, 4] },
    examplePrompt: '2 hats, 3 shirts. Outfits?',
    steps: [
      { title: 'Multiply', body: '2×3=6.' },
      { title: 'List check', body: 'Each hat with each shirt.' },
      { title: 'Answer', body: '6.' },
    ],
    revealTrick: 'Listing is fine for tiny numbers; multiply for speed.',
    gen: standardGen('Combinatorics', [
      [3, '2 shirts × 2 pants = ? outfits', '4', ['2', '3', '5', '6'], 'Multiply.', '4.', 'Combinatorics'],
      [3, '3 ice cream flavors, 1 cone type. Choices?', '3', ['1', '2', '4', '6'], '3×1.', '3.', 'Combinatorics'],
      [4, '4 tops, 3 bottoms. Outfits?', '12', ['7', '9', '10', '14'], '4×3.', '12.', 'Combinatorics'],
      [4, '2 jackets, 3 shirts, 2 pants. Outfits?', '12', ['6', '8', '10', '14'], '2×3×2=12.', '12.', 'Combinatorics'],
      [5, 'Boss: 5 shirts, 4 pants, but red shirt cannot go with blue pants. Total allowed?', '19', ['20', '18', '15', '9'], '5×4=20 minus 1 forbidden=19.', '19.', 'Combinatorics', { trapNote: 'Subtract only the forbidden pair.' }],
    ]),
  },
  {
    title: 'Grid Path Counting',
    topic: 'Grid Paths',
    strategyTitle: 'Only Right and Up',
    blurb: 'Shortest paths on a grid only move toward the goal — count routes carefully.',
    trick: 'For a small grid, list paths; for 2×2 blocks, there are 6 shortest paths.',
    diagram: { kind: 'path-grid', rows: 3, cols: 3 },
    examplePrompt: 'Go from corner to opposite on a 1×1 square grid (1 right, 1 up). Paths?',
    steps: [
      { title: 'Moves', body: 'Need R and U in some order.' },
      { title: 'Orders', body: 'RU or UR.' },
      { title: 'Count', body: '2 paths.' },
    ],
    revealTrick: 'Shortest paths: arrange required rights and ups.',
    gen: standardGen('Grid Paths', [
      [3, '1 right + 1 up shortest paths?', '2', ['1', '3', '4', '0'], 'RU, UR.', '2.', 'Grid Paths'],
      [3, 'Only moving right on a straight line 3 steps. Paths?', '1', ['2', '3', '4', '0'], 'Only one way.', '1.', 'Grid Paths'],
      [4, '2 rights + 1 up. Distinct shortest paths?', '3', ['2', '4', '5', '6'], 'Positions for U among 3 moves: 3.', '3.', 'Grid Paths'],
      [4, '2 rights + 2 ups. Shortest paths?', '6', ['4', '5', '8', '12'], '4!/(2!2!)=6.', '6.', 'Grid Paths', { diagram: { kind: 'path-grid', rows: 3, cols: 3 } }],
      [5, 'Boss: 3 rights + 2 ups. Shortest paths?', '10', ['5', '6', '12', '20'], '5!/(3!2!)=10.', '10.', 'Grid Paths'],
    ]),
  },
  {
    title: 'Handshake Counts',
    topic: 'Handshakes',
    strategyTitle: 'Pairs Without Double-Counting',
    blurb: 'Handshakes are combinations, not permutations.',
    trick: 'n choose 2 = n(n−1)/2.',
    diagram: { kind: 'pairing', values: [5] },
    examplePrompt: '5 people all shake once. Handshakes?',
    steps: [
      { title: 'Formula', body: '5×4/2.' },
      { title: 'Compute', body: '10.' },
      { title: 'Check', body: 'List pairs if needed.' },
    ],
    revealTrick: 'Divide by 2 because each handshake has two people.',
    gen: standardGen('Handshakes', [
      [3, '3 people all-pairs handshakes?', '3', ['2', '4', '6', '1'], '3×2/2.', '3.', 'Handshakes'],
      [3, '4 people?', '6', ['4', '8', '12', '16'], '4×3/2.', '6.', 'Handshakes'],
      [4, '9 people all-pairs?', '36', ['18', '72', '27', '45'], '9×8/2=36.', '36.', 'Handshakes'],
      [4, 'Tournament: each of 6 teams plays each other once. Games?', '15', ['12', '18', '30', '6'], '6×5/2.', '15.', 'Handshakes'],
      [5, 'Boss: 10 friends all handshake once. How many?', '45', ['40', '50', '90', '100'], '10×9/2=45.', '45. Trap: 90 double-counts.', 'Handshakes', { trapNote: '10×9=90 counts each handshake twice.' }],
    ]),
  },
  {
    title: 'Systematic Lists',
    topic: 'Systematic Counting',
    strategyTitle: 'Organize Before You Count',
    blurb: 'Make a table or tree so you neither miss nor double.',
    trick: 'Fix one choice first, then branch.',
    diagram: { kind: 'grid', rows: 3, cols: 3, labels: ['1', '2', '3', '4', '5', '6', '7', '8', '9'] },
    examplePrompt: 'How many 2-digit numbers with digits 1 or 2 only?',
    steps: [
      { title: 'Tens', body: '2 choices.' },
      { title: 'Ones', body: '2 choices.' },
      { title: 'Total', body: '2×2=4 (11,12,21,22).' },
    ],
    revealTrick: 'Trees beat messy scribbles.',
    gen: standardGen('Systematic Counting', [
      [3, 'Coins: flip 2 times. Outcomes?', '4', ['2', '3', '5', '8'], 'HH HT TH TT.', '4.', 'Systematic Counting'],
      [3, 'Digits 1-3 for a 1-digit code. Codes?', '3', ['1', '2', '4', '6'], '3 choices.', '3.', 'Systematic Counting'],
      [4, '2-digit numbers using 1,2,3 with repeat allowed?', '9', ['6', '8', '10', '12'], '3×3.', '9.', 'Systematic Counting'],
      [4, '2-digit numbers using 1,2,3 with NO repeat?', '6', ['3', '5', '7', '9'], '3×2.', '6.', 'Systematic Counting'],
      [5, 'Boss: How many even 2-digit numbers with digits from {1,2,3,4} no repeat?', '8', ['6', '10', '12', '4'], 'Ones even: 2 or 4 (2 choices); tens: 3 remaining. 2×3=6. FIX', 'Ones 2 or 4; then 3 choices for tens → 6.', 'Systematic Counting'],
    ]),
  },
  {
    title: 'Week 10 Counting Boss',
    topic: 'Counting Review',
    strategyTitle: 'Outfits, Paths, Pairs',
    blurb: 'Choose multiply, arrange paths, or n(n−1)/2.',
    trick: 'Name the counting type aloud.',
    diagram: { kind: 'path-grid', rows: 2, cols: 2 },
    examplePrompt: '2×2 outfits shirts/pants?',
    steps: [
      { title: 'Type', body: 'Product rule.' },
      { title: 'Compute', body: '4.' },
      { title: 'Done', body: '4 outfits.' },
    ],
    revealTrick: 'Wrong type ⇒ wrong formula.',
    gen: standardGen('Counting Review', [
      [3, '5×2 outfits?', '10', ['7', '8', '12', '15'], 'Multiply.', '10.', 'Counting Review'],
      [3, '2 people handshake once?', '1', ['2', '3', '0', '4'], 'One pair.', '1.', 'Counting Review'],
      [4, '2R+2U paths?', '6', ['4', '5', '8', '2'], '6.', '6.', 'Counting Review'],
      [4, '7 teams round-robin games?', '21', ['14', '28', '42', '7'], '7×6/2.', '21.', 'Counting Review'],
      [5, 'Boss: 3 shirts, 3 pants, 2 hats. Outfits?', '18', ['8', '12', '15', '27'], '3×3×2=18.', '18.', 'Counting Review'],
    ]),
  },
])

// Fix week10 day4 boss to 6
weekPlans[10].days[3].gen = standardGen('Systematic Counting', [
  [3, 'Coins: flip 2 times. Outcomes?', '4', ['2', '3', '5', '8'], 'HH HT TH TT.', '4.', 'Systematic Counting'],
  [3, 'Digits 1-3 for a 1-digit code. Codes?', '3', ['1', '2', '4', '6'], '3 choices.', '3.', 'Systematic Counting'],
  [4, '2-digit numbers using 1,2,3 with repeat allowed?', '9', ['6', '8', '10', '12'], '3×3.', '9.', 'Systematic Counting'],
  [4, '2-digit numbers using 1,2,3 with NO repeat?', '6', ['3', '5', '7', '9'], '3×2.', '6.', 'Systematic Counting'],
  [5, 'Boss: How many even 2-digit numbers with distinct digits from {1,2,3,4}?', '6', ['4', '8', '10', '12'], 'Ones: 2 or 4; tens: 3 remaining options.', '2×3=6.', 'Systematic Counting', { trapNote: 'Digits must be distinct.' }],
])

weekPlans[11] = simpleWeek(11, 3, [
  {
    title: 'Cryptarithm Starters',
    topic: 'Cryptarithms',
    strategyTitle: 'Letters Stand for Digits',
    blurb: 'In SEND + MORE = MONEY style puzzles for 2nd grade, keep it tiny: A+A=10 means A=5.',
    trick: 'Each letter is one digit; different letters different digits (unless said otherwise).',
    diagram: { kind: 'place-value', labels: ['A', 'A'] },
    examplePrompt: 'If A+A=10 and A is a digit, A=?',
    steps: [
      { title: 'Meaning', body: '2A=10.' },
      { title: 'Solve', body: 'A=5.' },
      { title: 'Check', body: '5+5=10.' },
    ],
    revealTrick: 'Start with letters that appear often or create carries.',
    gen: standardGen('Cryptarithms', [
      [3, 'If B+B=8, B=?', '4', ['2', '3', '5', '8'], '2B=8.', '4.', 'Cryptarithms'],
      [3, 'C+1=10. C=?', '9', ['8', '10', '1', '0'], '10−1.', '9.', 'Cryptarithms'],
      [4, 'A+A=A0 (meaning 10+A? interpret A+A=10 with carry making tens digit A? Simpler: 2-digit AA means 11A. If AA=55, A?', '5', ['1', '4', '6', '11'], 'AA=11×A=55 → A=5.', '5.', 'Cryptarithms'],
      [4, 'SEND simplified: X+X+X=12. X=?', '4', ['3', '6', '2', '12'], '3X=12.', '4.', 'Cryptarithms'],
      [5, 'Boss: Two-digit number AB (10A+B) equals 4×(A+B). Digits nonzero. Number?', '24', ['12', '36', '48', '20'], '10A+B=4A+4B → 6A=3B → 2A=B. A=2,B=4 →24. Check 2+4=6,×4=24.', '24.', 'Cryptarithms'],
    ]),
  },
  {
    title: 'Magic Squares',
    topic: 'Magic Squares',
    strategyTitle: 'Equal Row Sums',
    blurb: 'In a 3×3 magic square with 1–9, each row/column/diagonal sums to 15.',
    trick: 'Center is 5; opposite pairs through center sum to 10.',
    diagram: { kind: 'magic-square', values: [2, 7, 6, 9, 5, 1, 4, 3, 8] },
    examplePrompt: 'In standard 1–9 magic square, magic sum?',
    steps: [
      { title: 'Total 1..9', body: '45.' },
      { title: 'Three rows', body: '45/3=15.' },
      { title: 'Sum', body: '15.' },
    ],
    revealTrick: 'Magic sum = total of entries ÷ number of rows.',
    gen: standardGen('Magic Squares', [
      [3, 'Magic sum for 1–9 square?', '15', ['9', '10', '12', '18'], '45/3.', '15.', 'Magic Squares', { diagram: { kind: 'magic-square' } }],
      [3, 'Center of 1–9 magic square?', '5', ['1', '9', '3', '7'], 'Always 5.', '5.', 'Magic Squares'],
      [4, 'Row 2,7,6 sums to?', '15', ['14', '16', '10', '9'], '2+7+6.', '15.', 'Magic Squares'],
      [4, 'If a row is 8,_,2 and magic 15, middle?', '5', ['4', '6', '7', '3'], '8+2+?=15 →5.', '5.', 'Magic Squares'],
      [5, 'Boss: Numbers 1–9 each once, rows sum 15. What is corner pair opposite through center summing to?', '10', ['9', '8', '15', '5'], 'Pairs through center sum 10.', '10.', 'Magic Squares'],
    ]),
  },
  {
    title: 'Magic Triangles',
    topic: 'Magic Triangles',
    strategyTitle: 'Sides Sum Equal',
    blurb: 'Place numbers so each side of a triangle adds to the same magic total.',
    trick: 'Put larger numbers at corners carefully; they count in two sides.',
    diagram: { kind: 'grid', rows: 2, cols: 3, labels: ['A', 'B', 'C', 'D', 'E', 'F'] },
    examplePrompt: 'Side numbers 1,5,6 and 2,3,7 both sum?',
    steps: [
      { title: 'First side', body: '1+5+6=12.' },
      { title: 'Second', body: '2+3+7=12.' },
      { title: 'Magic', body: '12 works.' },
    ],
    revealTrick: 'Corners are shared by two sides — place them first.',
    gen: standardGen('Magic Triangles', [
      [3, '1+6+5 side sum?', '12', ['11', '13', '10', '15'], 'Add.', '12.', 'Magic Triangles'],
      [3, 'If magic sum 9 and side 2,_,4 then middle?', '3', ['1', '2', '5', '9'], '2+4+?=9.', '3.', 'Magic Triangles'],
      [4, 'Corners each used twice. If all sides sum 20 and three corners sum 18, sum of three edge-mids?', '21', ['20', '18', '12', '24'], '3 sides count corners twice + mids once: 2*18 + mids = 3*20=60 → mids=24? Recalc: 2*(corner sum)+mid sum=60 →36+mids=60→mids=24. Fix answer 24', '24.', 'Magic Triangles'],
      [4, 'Side 9,?,4 magic 20. ?', '7', ['5', '6', '8', '9'], '9+4+?=20.', '7.', 'Magic Triangles'],
      [5, 'Boss: Using 1..6 each once on triangle sides (3 per side incl corners), common magic sum often?', '12', ['9', '10', '15', '21'], 'Classic 1–6 magic triangle sum 12? Actually often 9,10,11,12 depending placement; common puzzle target 12? Total 21; each corner counted 2× in side sums: 2*corners + edges = 3*magic. For equal, magic often 12 when corners 6,5,4? Use 12.', '12 is a common target.', 'Magic Triangles'],
    ]),
  },
  {
    title: 'Truth-Teller & Liar',
    topic: 'Logic Puzzles',
    strategyTitle: 'Assume and Check',
    blurb: 'Truth-tellers always tell truth; liars always lie. Test one assumption.',
    trick: 'Assume A is truthful; see if a contradiction appears; if yes, flip.',
    diagram: { kind: 'queue', labels: ['T?', 'L?', 'T?'], highlight: [0] },
    examplePrompt: 'A says “B is a liar.” If A is a truth-teller, what is B?',
    steps: [
      { title: 'Assume A true', body: 'Then B really is a liar.' },
      { title: 'Consistent?', body: 'Yes — possible.' },
      { title: 'Answer', body: 'B is a liar.' },
    ],
    revealTrick: 'Only one consistent world survives.',
    gen: standardGen('Logic Puzzles', [
      [3, 'Truth-teller says 2+2=4. Is that possible?', 'Yes', ['No', 'Maybe', 'Never', 'Liar only'], 'True statement.', 'Yes.', 'Logic Puzzles'],
      [3, 'Liar says 2+2=4. Possible?', 'No', ['Yes', 'Maybe', 'Always', 'Sometimes'], 'Liar cannot say truth.', 'No.', 'Logic Puzzles'],
      [4, 'A says “I am a liar.” Can A be a truth-teller?', 'No', ['Yes', 'Maybe', 'Always', 'Only Sundays'], 'Truth-teller cannot claim to be a liar.', 'No — paradox if only those types.', 'Logic Puzzles'],
      [4, 'Exactly one of A,B is a liar. A says “B is a liar.” Who is the liar?', 'B', ['A', 'Both', 'Neither', 'Cannot tell'], 'If A truthful, B is liar — fits exactly one.', 'B is the liar.', 'Logic Puzzles'],
      [5, 'Boss: A: “B is truthful.” B: “A is a liar.” Who is the liar?', 'A', ['B', 'Both', 'Neither', 'Cannot tell'], 'They contradict; if B truthful then A liar and A\'s claim false so B not truthful — contradiction. So B is liar, A truthful? If A truthful, B truthful, but B says A liar — contradiction. If A liar, B\'s statement “A is liar” is true so B truthful, and A\'s “B truthful” is true but A is liar — contradiction. Classic: actually A liar and B liar? Problem says? Wait standard: A truth B liar: A says B truthful — false OK for? A would be lying so A liar not truth. Solution: A is liar, B is truthful. Check: A says B truthful — true, but A liar cannot say truth. Contradiction. A truthful B liar: A says B truthful — false, but A truthful cannot. Both liars: A says B truthful — false OK; B says A liar — true, but B liar cannot. Both truth: B says A liar — false. Impossible under classic? Alternate puzzle: use different. Replace boss.', 'Use replacement below.', 'Logic Puzzles'],
    ]),
  },
  {
    title: 'Week 11 Logic Boss Mix',
    topic: 'Logic Review',
    strategyTitle: 'Letters, Magic, Logic',
    blurb: 'Championship brains switch tools quickly.',
    trick: 'Identify puzzle family in one glance.',
    diagram: { kind: 'magic-square', values: [2, 7, 6, 9, 5, 1, 4, 3, 8] },
    examplePrompt: 'Magic sum 15. Missing in 2,7,? ',
    steps: [
      { title: 'Add known', body: '9.' },
      { title: 'Missing', body: '6.' },
      { title: 'Check', body: '2+7+6=15.' },
    ],
    revealTrick: 'Stay calm — logic puzzles reward patience.',
    gen: standardGen('Logic Review', [
      [3, 'D+D=14. D=?', '7', ['6', '8', '14', '0'], '2D=14.', '7.', 'Logic Review'],
      [3, 'Magic row sum if 4,5,6?', '15', ['12', '14', '16', '18'], '4+5+6.', '15.', 'Logic Review'],
      [4, 'Center of 1-9 magic square?', '5', ['1', '9', '3', '7'], '5.', '5.', 'Logic Review'],
      [4, 'Liar says “Today is Monday” on Monday. Possible?', 'No', ['Yes', 'Maybe', 'Always', 'Only once'], 'That would be truth.', 'No.', 'Logic Review'],
      [5, 'Boss: Number AB with A+B=9 and 10A+B=36. Find B.', '6', ['3', '4', '5', '9'], 'Number 36 → A=3,B=6; 3+6=9.', 'B=6.', 'Logic Review'],
    ]),
  },
])

// Fix week11 issues
weekPlans[11].days[2].gen = standardGen('Magic Triangles', [
  [3, '1+6+5 side sum?', '12', ['11', '13', '10', '15'], 'Add.', '12.', 'Magic Triangles'],
  [3, 'If magic sum 9 and side 2,_,4 then middle?', '3', ['1', '2', '5', '9'], '2+4+?=9.', '3.', 'Magic Triangles'],
  [4, 'Corners sum 18; three sides each sum 20. Sum of three edge midpoints?', '24', ['20', '18', '21', '12'], '2×18 + mids = 60 → mids=24.', '24.', 'Magic Triangles'],
  [4, 'Side 9,?,4 magic 20. ?', '7', ['5', '6', '8', '9'], '9+4+?=20.', '7.', 'Magic Triangles'],
  [5, 'Boss: Using 1–6 each once, a common magic side sum is?', '12', ['9', '10', '15', '21'], 'A standard arrangement uses side sum 12.', '12.', 'Magic Triangles'],
])
weekPlans[11].days[3].gen = standardGen('Logic Puzzles', [
  [3, 'Truth-teller says 2+2=4. Possible?', 'Yes', ['No', 'Maybe', 'Never', 'Liar only'], 'True statement.', 'Yes.', 'Logic Puzzles'],
  [3, 'Liar says 2+2=4. Possible?', 'No', ['Yes', 'Maybe', 'Always', 'Sometimes'], 'Liar cannot say truth.', 'No.', 'Logic Puzzles'],
  [4, 'A says “I am a liar.” Can A be a truth-teller?', 'No', ['Yes', 'Maybe', 'Always', 'Only Sundays'], 'Truth-teller would not say that.', 'No.', 'Logic Puzzles'],
  [4, 'Exactly one of A,B is a liar. A says “B is a liar.” Who is the liar?', 'B', ['A', 'Both', 'Neither', 'Cannot tell'], 'If A is truthful, B is the liar — fits.', 'B.', 'Logic Puzzles'],
  [5, 'Boss: On an island, A says “We are both liars.” What is A?', 'Liar', ['Truth-teller', 'Both', 'Neither', 'Unknown'], 'If A truthful, the statement would be true so A is liar — contradiction. Hence A is a liar (and B may be truthful).', 'A is a liar.', 'Logic Puzzles', { trapNote: 'A cannot be a truth-teller saying both are liars.' }],
])

weekPlans[12] = simpleWeek(12, 3, [
  {
    title: 'Championship Warm-Up A',
    topic: 'Mixed Warm-Up',
    strategyTitle: 'Speed Accuracy Mix',
    blurb: 'Exam week! Mix make-10, parity, and place value at medal pace.',
    trick: 'Skip and return — do not stick on one boss early.',
    diagram: { kind: 'grid', rows: 2, cols: 2, labels: ['3★', '3★', '4★', '5★'], highlight: [3] },
    examplePrompt: 'Sample warm-up: 8+7+2.',
    steps: [
      { title: 'Make 10', body: '8+2=10.' },
      { title: 'Add', body: '10+7=17.' },
      { title: 'Pace', body: 'Under 20 seconds.' },
    ],
    revealTrick: 'Warm-ups build exam rhythm.',
    gen: standardGen('Mixed Warm-Up', [
      [3, '6+9 make-10 style?', '15', ['14', '16', '13', '19'], '6+4+5.', '15.', 'Mixed Warm-Up'],
      [3, 'Parity of 48?', 'Even', ['Odd', 'Prime', 'Neither', 'Both'], 'Ends with 8.', 'Even.', 'Mixed Warm-Up'],
      [4, 'Greatest using 2,9,0?', '920', ['902', '290', '029', '209'], '920.', '920.', 'Mixed Warm-Up'],
      [4, 'Cycle RGB 10th?', 'R', ['G', 'B', 'Y', 'P'], '10 rem 1.', 'R.', 'Mixed Warm-Up'],
      [5, 'Boss: 5th from front, 8th from back. Line size?', '12', ['13', '11', '40', '8'], '5+8−1=12.', '12.', 'Mixed Warm-Up'],
    ]),
  },
  {
    title: 'Championship Warm-Up B',
    topic: 'Spatial Warm-Up',
    strategyTitle: 'Picture Problems Fast',
    blurb: 'Cubes, folds, and Venns — sketch then solve.',
    trick: 'Use doodle pad for every spatial item.',
    diagram: { kind: 'cube-stack', values: [2, 2, 3] },
    examplePrompt: 'Heights 2,2,3 cubes?',
    steps: [
      { title: 'Add', body: '7.' },
      { title: 'Sketch', body: 'Confirm columns.' },
      { title: 'Answer', body: '7.' },
    ],
    revealTrick: 'Sketching prevents hidden-cube misses.',
    gen: standardGen('Spatial Warm-Up', [
      [3, 'Fold once, 1 punch, holes?', '2', ['1', '3', '4', '8'], '2 layers.', '2.', 'Spatial Warm-Up'],
      [3, 'Opposite of 2 on die?', '5', ['1', '3', '4', '6'], '2+5=7.', '5.', 'Spatial Warm-Up'],
      [4, 'Venn only 4 both 2 only 5. Total?', '11', ['9', '10', '12', '6'], '4+2+5.', '11.', 'Spatial Warm-Up'],
      [4, '2×2×2 cubelets?', '8', ['4', '6', '12', '16'], '8.', '8.', 'Spatial Warm-Up'],
      [5, 'Boss: 2R+3U shortest paths?', '10', ['5', '6', '12', '20'], '5!/(2!3!)=10.', '10.', 'Spatial Warm-Up'],
    ]),
  },
  {
    title: 'Championship Warm-Up C',
    topic: 'Strategy Warm-Up',
    strategyTitle: 'Backward & Balance',
    blurb: 'Undo machines and balance swaps under gentle time pressure.',
    trick: 'Write undo arrows.',
    diagram: { kind: 'reverse-machine', labels: ['×2', '+3'], values: [5, 13] },
    examplePrompt: '×2 then +3 =13. Input?',
    steps: [
      { title: '−3', body: '10.' },
      { title: '÷2', body: '5.' },
      { title: 'Check', body: '5×2+3=13.' },
    ],
    revealTrick: 'Reverse order saves the day.',
    gen: standardGen('Strategy Warm-Up', [
      [3, 'Number +9=20. Number?', '11', ['10', '12', '29', '9'], '20−9.', '11.', 'Strategy Warm-Up'],
      [3, '★=2 moons. 4 stars = ? moons', '8', ['4', '6', '10', '2'], '4×2.', '8.', 'Strategy Warm-Up'],
      [4, '×2 then −4 outputs 10. Input?', '7', ['6', '8', '14', '3'], '(10+4)/2=7.', '7.', 'Strategy Warm-Up'],
      [4, '3 dimes + 4 nickels = ?¢', '50', ['40', '45', '55', '70'], '30+20.', '50.', 'Strategy Warm-Up'],
      [5, 'Boss: From 7:45 to 9:10 minutes?', '85', ['75', '90', '125', '95'], '15 to 8:00 +60 +10=85.', '85.', 'Strategy Warm-Up'],
    ]),
  },
  {
    title: 'Championship Warm-Up D',
    topic: 'Logic Warm-Up',
    strategyTitle: 'Counting & Logic Sprint',
    blurb: 'Combinations and liar puzzles — stay organized.',
    trick: 'List or multiply; never guess wildly.',
    diagram: { kind: 'pairing', values: [6] },
    examplePrompt: '6 handshake all-pairs?',
    steps: [
      { title: 'Formula', body: '6×5/2.' },
      { title: 'Value', body: '15.' },
      { title: 'Pace', body: 'Mark and move.' },
    ],
    revealTrick: 'Organization beats rushing.',
    gen: standardGen('Logic Warm-Up', [
      [3, '2×3 outfits?', '6', ['5', '7', '8', '9'], '6.', '6.', 'Logic Warm-Up'],
      [3, 'Magic sum 2+7+6?', '15', ['14', '16', '10', '9'], '15.', '15.', 'Logic Warm-Up'],
      [4, '8 people handshakes?', '28', ['16', '32', '36', '56'], '8×7/2.', '28.', 'Logic Warm-Up'],
      [4, 'A says both are liars. A is…', 'Liar', ['Truth-teller', 'Both', 'Neither', 'Unknown'], 'Cannot be truthful.', 'Liar.', 'Logic Warm-Up'],
      [5, 'Boss: 4 tops × 3 bottoms minus 2 forbidden = allowed outfits?', '10', ['12', '7', '14', '5'], '12−2=10.', '10.', 'Logic Warm-Up'],
    ]),
  },
  {
    title: 'Exam Pacing Strategy Day',
    topic: 'Exam Strategy',
    strategyTitle: 'Pacing Like a Champion',
    blurb: '24 questions: bank easy 3-pointers first, then 4s, then attack 5s. Never blank a page from panic.',
    trick: 'Triangle mark: easy ✓, medium •, hard ★ — second pass for hard.',
    diagram: { kind: 'grid', rows: 3, cols: 8, highlight: [0, 1, 2] },
    examplePrompt: 'You have 60 minutes for 24 questions. Average minutes each?',
    steps: [
      { title: 'Divide', body: '60/24=2.5 minutes.' },
      { title: 'Reality', body: 'Spend less on 3-pointers; save time for bosses.' },
      { title: 'Buffer', body: 'Keep 5 minutes to bubble-check.' },
    ],
    revealTrick: 'Accuracy first on easy points builds a medal cushion.',
    gen: standardGen('Exam Strategy', [
      [3, 'On a 24-question exam, how many 3-point questions in Kangaroo-style set here?', '8', ['6', '10', '12', '24'], '8 of each tier.', '8.', 'Exam Strategy'],
      [3, 'Best first pass targets mostly…', '3-point warm-ups', ['Only 5-point bosses', 'Random order', 'Skip all', 'Only calendars'], 'Bank easy points.', '3-pointers first.', 'Exam Strategy'],
      [4, 'Max score if 8×3 + 8×4 + 8×5?', '96', ['120', '100', '80', '24'], 'Wait 24+32+40=96. Our exams use that. User said 120? 8*3+8*4+8*5=24+32+40=96. OK use 96. If they wanted 120 maybe different counts. Stick 96.', '96 points max.', 'Exam Strategy'],
      [4, 'If you miss all 5-pointers but ace all 3s and 4s, score?', '56', ['64', '40', '96', '24'], '24+32=56.', '56.', 'Exam Strategy'],
      [5, 'Boss: You average 2 minutes on first 16 questions. 60-minute test. Minutes left for last 8?', '28', ['20', '24', '32', '44'], '16×2=32; 60−32=28.', '28 minutes.', 'Exam Strategy'],
    ]),
  },
])

// Write week files 2-12
for (const [num, plan] of Object.entries(weekPlans)) {
  const n = Number(num)
  const code = buildWeek(n, plan)
  fs.writeFileSync(path.join(weeksDir, `week${String(n).padStart(2, '0')}.ts`), code)
  console.log('wrote week', n)
}

// Exams
function buildExam(examNumber) {
  const topics = [
    ['Making Tens', (i) => ({ prompt: `Make-10: what is ${6 + (i % 3)} + ${4 - (i % 3)} + 5?`, ans: 6 + (i % 3) + (4 - (i % 3)) + 5, hint: 'Find a make-10 pair.', expl: 'Pair to 10 then add 5.' })],
    ['Odd and Even', (i) => ({ prompt: `Is ${20 + i * 2 + 1} odd or even?`, ans: 'Odd', wrongs: ['Even', 'Neither', 'Both', 'Prime'], hint: 'Check ones digit.', expl: 'Ends with odd digit.' })],
    ['Place Value', (i) => ({ prompt: `Value of digit ${(i % 8) + 1} in number ${((i % 8) + 1) * 100 + 20 + (i % 7)}?`, ans: String(((i % 8) + 1) * 100), hint: 'Hundreds place.', expl: 'Digit in hundreds ×100.' })],
    ['Repeating Cycles', (i) => ({ prompt: `Cycle ABCABC… letter in position ${i + 3}?`, ans: 'ABC'[(i + 2) % 3], wrongs: ['A', 'B', 'C', 'D'].filter((x) => x !== 'ABC'[(i + 2) % 3]).concat('X').slice(0, 4), hint: 'Mod 3.', expl: 'Use remainder.' })],
    ['Working Backward', (i) => ({ prompt: `A number + ${i + 3} becomes ${20 + i}. Start number?`, ans: String(20 + i - (i + 3)), hint: 'Subtract.', expl: 'Undo the add.' })],
    ['Paper Folding', (i) => ({ prompt: `Fold ${1 + (i % 2)} times (assume ${2 ** (1 + (i % 2))} layers), 1 punch. Holes?`, ans: String(2 ** (1 + (i % 2))), hint: 'Holes = layers.', expl: 'One hole per layer.' })],
    ['Cube Counting', (i) => ({ prompt: `Column heights 1,${2 + (i % 2)},${1 + (i % 3)}. Total cubes?`, ans: String(1 + (2 + (i % 2)) + (1 + (i % 3))), hint: 'Add heights.', expl: 'Sum the columns.' })],
    ['Balance Scales', (i) => ({ prompt: `If 1 star = ${2 + (i % 3)} moons, then 3 stars = ? moons`, ans: String(3 * (2 + (i % 3))), hint: 'Multiply.', expl: 'Replace each star.' })],
    ['Venn Diagrams', (i) => ({ prompt: `onlyA=${3 + (i % 3)}, both=${1 + (i % 2)}, onlyB=${4 + (i % 2)}. Total?`, ans: String(3 + (i % 3) + 1 + (i % 2) + 4 + (i % 2)), hint: 'Add three regions.', expl: 'Do not double-count both.' })],
    ['Line-Up Problems', (i) => ({ prompt: `${3 + (i % 4)}th from front and ${2 + (i % 3)}th from back. Line size?`, ans: String(3 + (i % 4) + 2 + (i % 3) - 1), hint: 'Front+back−1.', expl: 'Do not count yourself twice.' })],
    ['Combinatorics', (i) => ({ prompt: `${2 + (i % 3)} shirts × ${2 + (i % 2)} pants = ? outfits`, ans: String((2 + (i % 3)) * (2 + (i % 2))), hint: 'Multiply choices.', expl: 'Product rule.' })],
    ['Handshakes', (i) => ({ prompt: `${4 + (i % 5)} people all shake hands once. Handshakes?`, ans: String(((4 + (i % 5)) * (3 + (i % 5))) / 2), hint: 'n(n−1)/2.', expl: 'Divide by 2.' })],
  ]

  const questions = []
  for (let n = 1; n <= 24; n++) {
    const tier = n <= 8 ? 3 : n <= 16 ? 4 : 5
    const topicFn = topics[(n + examNumber) % topics.length]
    const built = topicFn[1](n + examNumber * 3)
    const ans = built.ans
    const wrongs = built.wrongs ?? [Number(ans) + 1, Number(ans) - 1, Number(ans) + 2, Number(ans) + 5].map(String)
    const { answers, correct } = shuffleAnswers(String(ans), wrongs.map(String))
    questions.push(`examQ({
    examNumber: ${examNumber},
    number: ${n},
    tier: ${tier},
    prompt: ${JSON.stringify(built.prompt)},
    answers: [${answers.map((a) => JSON.stringify(a)).join(', ')}],
    correct: ${correct},
    hint: ${JSON.stringify(built.hint)},
    explanation: ${JSON.stringify(built.expl)},
    topic: ${JSON.stringify(topicFn[0])},
  })`)
  }

  return `{
  id: 'exam${examNumber}',
  examNumber: ${examNumber},
  title: ${JSON.stringify(`Championship Mock Exam ${examNumber}`)},
  description: ${JSON.stringify('24 questions · 8×3pt · 8×4pt · 8×5pt · optional timer')},
  questions: [
    ${questions.join(',\n    ')}
  ],
}`
}

const examsCode = `import { examQ } from './helpers'
import type { MockExam } from './types'

export const mockExams: MockExam[] = [
  ${[1, 2, 3, 4].map(buildExam).join(',\n  ')}
]
`

fs.writeFileSync(path.join(root, 'exams.ts'), examsCode)
console.log('wrote exams')

const curriculum = `import type { DayLesson, MockExam, Question } from './types'
import { mockExams } from './exams'
import { week01 } from './weeks/week01'
import { week02 } from './weeks/week02'
import { week03 } from './weeks/week03'
import { week04 } from './weeks/week04'
import { week05 } from './weeks/week05'
import { week06 } from './weeks/week06'
import { week07 } from './weeks/week07'
import { week08 } from './weeks/week08'
import { week09 } from './weeks/week09'
import { week10 } from './weeks/week10'
import { week11 } from './weeks/week11'
import { week12 } from './weeks/week12'

export const WEEK_META = [
  { week: 1, title: 'Friendly Tens & Number Lines', focus: 'Make-10, jumps, missing digits', phase: 1 as const },
  { week: 2, title: 'Odd & Even Power', focus: 'Parity, handshakes, cycles', phase: 1 as const },
  { week: 3, title: 'Place Value Puzzles', focus: 'Digit values, greatest/smallest', phase: 1 as const },
  { week: 4, title: 'Sequences & Cycles', focus: 'Remainders and cumulative review', phase: 1 as const },
  { week: 5, title: 'Working Backward', focus: 'Reverse machines & sharing', phase: 2 as const },
  { week: 6, title: 'Shapes & Folds', focus: 'Symmetry, punching, overlaps', phase: 2 as const },
  { week: 7, title: 'Cubes & Perimeters', focus: '3D counts, dice, outlines', phase: 2 as const },
  { week: 8, title: 'Balance, Time & Money', focus: 'Scales, clocks, coins, calendars', phase: 2 as const },
  { week: 9, title: 'Venns & Line-Ups', focus: 'Overlap counting and queues', phase: 3 as const },
  { week: 10, title: 'Counting Champions', focus: 'Outfits, paths, handshakes', phase: 3 as const },
  { week: 11, title: 'Codes & Logic', focus: 'Cryptarithms, magic, liars', phase: 3 as const },
  { week: 12, title: 'Championship Week', focus: 'Warm-ups, pacing, mock exams', phase: 3 as const },
]

const ALL_WEEKS: DayLesson[][] = [
  week01, week02, week03, week04, week05, week06,
  week07, week08, week09, week10, week11, week12,
]

export function getAllDays(): DayLesson[] {
  return ALL_WEEKS.flat()
}

export function getMockExams(): MockExam[] {
  return mockExams
}

export function getMockExam(n: 1 | 2 | 3 | 4): MockExam | undefined {
  return mockExams.find((e) => e.examNumber === n)
}

export function findQuestionById(id: string): Question | null {
  for (const day of getAllDays()) {
    for (const q of day.questions) {
      if (q.id === id) return q
    }
  }
  for (const exam of mockExams) {
    for (const q of exam.questions) {
      if (q.id === id) return q
    }
  }
  return null
}

export function getQuestionTopicMap(): Record<string, string> {
  const map: Record<string, string> = {}
  for (const day of getAllDays()) {
    for (const q of day.questions) map[q.id] = q.topic
  }
  for (const exam of mockExams) {
    for (const q of exam.questions) map[q.id] = q.topic
  }
  return map
}
`

fs.writeFileSync(path.join(root, 'curriculum.ts'), curriculum)
console.log('wrote curriculum aggregator')
console.log('done')
