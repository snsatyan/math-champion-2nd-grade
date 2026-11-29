import { day, q } from '../helpers'
import type { DayLesson } from '../types'

export const week08: DayLesson[] = [
  day({
    week: 8,
    day: 1,
    title: "Balance Scale Beginner",
    topic: "Balance Scales",
    phase: 2,
    strategyTitle: "Same Weight Means Equal",
    blurb: "If a scale balances with 1 star = 2 moons, you can swap stars for moons.",
    trick: "Replace equal things freely until you can count.",
    diagram: {"kind":"balance-scale","labels":["★","☾☾"]},
    examplePrompt: "★ = 2 moons. How many moons equal 3 stars?",
    steps: [{
        title: "Replace",
        body: "Each star → 2 moons.",
        
      },
      {
        title: "Multiply",
        body: "3×2=6.",
        
      },
      {
        title: "Answer",
        body: "6 moons.",
        
      }],
    revealTrick: "Balances are early algebra with toys.",
    questions: [
      q({
        id: "w8d1q1",
        tier: 3,
        prompt: "If ▲=▲ on a balance, they are…",
        answers: ["Lighter", "Equal weight", "Heavier left", "Heavier right", "Broken"],
        correct: 1,
        hint: "Level means equal.",
        explanation: "Equal.",
        topic: "Balance Scales",
        
        diagram: {"kind":"balance-scale","labels":["▲","▲"]},
      }),
      q({
        id: "w8d1q2",
        tier: 3,
        prompt: "1 cat = 2 apples. 2 cats = ? apples",
        answers: ["3", "5", "6", "4", "2"],
        correct: 3,
        hint: "2×2.",
        explanation: "4.",
        topic: "Balance Scales",
        
        
      }),
      q({
        id: "w8d1q3",
        tier: 4,
        prompt: "△=3● and □=2△. □=? ●",
        answers: ["9", "6", "2", "3", "5"],
        correct: 1,
        hint: "2×3.",
        explanation: "6.",
        topic: "Balance Scales",
        
        
      }),
      q({
        id: "w8d1q4",
        tier: 4,
        prompt: "Left: 1 star +1 moon. Right: 5 moons. Star=?",
        answers: ["4 moons", "3 moons", "5 moons", "2 moons", "6 moons"],
        correct: 0,
        hint: "Star+moon=5 moons → star=4.",
        explanation: "4 moons.",
        topic: "Balance Scales",
        
        
      }),
      q({
        id: "w8d1q5",
        tier: 5,
        prompt: "Boss: 2A=B and 3B=12 coins. A in coins?",
        answers: ["2", "3", "4", "6", "1"],
        correct: 0,
        hint: "B=4 coins; A=2.",
        explanation: "2 coins.",
        topic: "Balance Scales",
        
        
      })
    ],
  }),
  day({
    week: 8,
    day: 2,
    title: "Clock Interval Heroes",
    topic: "Clock Intervals",
    phase: 2,
    strategyTitle: "Count Minutes Forward",
    blurb: "From 2:10 to 2:45 is 35 minutes — jump to the next friendly time.",
    trick: "Jump to the next hour if needed, then add.",
    diagram: {"kind":"clock","values":[2,10]},
    examplePrompt: "How many minutes from 3:20 to 4:05?",
    steps: [{
        title: "To hour",
        body: "3:20 → 4:00 is 40 minutes.",
        
      },
      {
        title: "Add leftover",
        body: "+5 → 45 minutes.",
        
      },
      {
        title: "Check",
        body: "20 to 60 is 40, plus 5.",
        
      }],
    revealTrick: "There are 60 minutes in an hour — not 100!",
    questions: [
      q({
        id: "w8d2q1",
        tier: 3,
        prompt: "Minutes from 1:00 to 1:30?",
        answers: ["90", "30", "15", "20", "60"],
        correct: 1,
        hint: "Half hour.",
        explanation: "30.",
        topic: "Clock Intervals",
        
        diagram: {"kind":"clock","values":[1,0]},
      }),
      q({
        id: "w8d2q2",
        tier: 3,
        prompt: "Minutes from 5:10 to 5:25?",
        answers: ["20", "35", "5", "15", "10"],
        correct: 3,
        hint: "25−10.",
        explanation: "15.",
        topic: "Clock Intervals",
        
        
      }),
      q({
        id: "w8d2q3",
        tier: 4,
        prompt: "From 2:50 to 3:10?",
        answers: ["40", "60", "20", "10", "15"],
        correct: 2,
        hint: "10 to hour +10.",
        explanation: "20.",
        topic: "Clock Intervals",
        
        
      }),
      q({
        id: "w8d2q4",
        tier: 4,
        prompt: "A movie starts 6:15 and lasts 40 minutes. Ends?",
        answers: ["6:50", "7:15", "6:55", "6:45", "7:00"],
        correct: 2,
        hint: "15+40=55.",
        explanation: "6:55.",
        topic: "Clock Intervals",
        
        
      }),
      q({
        id: "w8d2q5",
        tier: 5,
        prompt: "Boss: From 9:40 to 11:05 how many minutes?",
        answers: ["65", "85", "75", "90", "125"],
        correct: 1,
        hint: "20 to 10:00 +60 +5=85.",
        explanation: "85 minutes.",
        topic: "Clock Intervals",
        trapNote: "Do not treat time like base-100.",
        
      })
    ],
  }),
  day({
    week: 8,
    day: 3,
    title: "Coin Combinations",
    topic: "Coins",
    phase: 2,
    strategyTitle: "Count Up from Biggest Coins",
    blurb: "Quarters 25, dimes 10, nickels 5, pennies 1. Make amounts with fewest coins or exact mixes.",
    trick: "Use as many larger coins as possible unless the problem forbids it.",
    diagram: {"kind":"coins","labels":["25¢","10¢","5¢","1¢"],"values":[1,1,1,1]},
    examplePrompt: "Make 40¢ with fewest coins.",
    steps: [{
        title: "Quarters",
        body: "One quarter=25.",
        
      },
      {
        title: "Dimes",
        body: "Need 15 more → one dime + one nickel.",
        
      },
      {
        title: "Count",
        body: "3 coins.",
        
      }],
    revealTrick: "Watch problems that force exact coin types.",
    questions: [
      q({
        id: "w8d3q1",
        tier: 3,
        prompt: "2 dimes + 1 nickel = ?¢",
        answers: ["30", "35", "25", "15", "20"],
        correct: 2,
        hint: "20+5.",
        explanation: "25¢.",
        topic: "Coins",
        
        
      }),
      q({
        id: "w8d3q2",
        tier: 3,
        prompt: "1 quarter = ? pennies",
        answers: ["50", "100", "25", "10", "5"],
        correct: 2,
        hint: "Quarter=25¢.",
        explanation: "25.",
        topic: "Coins",
        
        
      }),
      q({
        id: "w8d3q3",
        tier: 4,
        prompt: "Make 30¢ with only nickels. How many nickels?",
        answers: ["10", "6", "3", "5", "7"],
        correct: 1,
        hint: "30/5.",
        explanation: "6.",
        topic: "Coins",
        
        
      }),
      q({
        id: "w8d3q4",
        tier: 4,
        prompt: "3 quarters − 1 dime = ?¢",
        answers: ["55", "45", "85", "65", "75"],
        correct: 3,
        hint: "75−10.",
        explanation: "65¢.",
        topic: "Coins",
        
        
      }),
      q({
        id: "w8d3q5",
        tier: 5,
        prompt: "Boss: Using only dimes and nickels, make 40¢ with exactly 5 coins. How many dimes?",
        answers: ["1", "2", "4", "5", "3"],
        correct: 4,
        hint: "If d dimes: 10d+5(5−d)=40 → 5d+25=40 →5d=15→d=3.",
        explanation: "3 dimes + 2 nickels.",
        topic: "Coins",
        trapNote: "Exactly 5 coins is the constraint — not fewest coins.",
        
      })
    ],
  }),
  day({
    week: 8,
    day: 4,
    title: "Calendar Logic",
    topic: "Calendar Logic",
    phase: 2,
    strategyTitle: "Use Week Grids",
    blurb: "Calendars are 7-columns. Dates 1 and 8 are the same weekday.",
    trick: "Same weekday ⇒ date differs by a multiple of 7.",
    diagram: {"kind":"calendar","highlight":[3,10,17]},
    examplePrompt: "If the 3rd is a Monday, what date is next Monday?",
    steps: [{
        title: "Add 7",
        body: "3+7=10.",
        
      },
      {
        title: "Weekday",
        body: "Also Monday.",
        
      },
      {
        title: "Continue",
        body: "17, 24, 31…",
        
      }],
    revealTrick: "Date + 7 keeps the weekday.",
    questions: [
      q({
        id: "w8d4q1",
        tier: 3,
        prompt: "If 1st is Sunday, what is the 8th?",
        answers: ["Friday", "Tuesday", "Sunday", "Monday", "Saturday"],
        correct: 2,
        hint: "+7.",
        explanation: "Sunday.",
        topic: "Calendar Logic",
        
        
      }),
      q({
        id: "w8d4q2",
        tier: 3,
        prompt: "How many days from the 2nd to the 9th?",
        answers: ["7", "6", "8", "9", "5"],
        correct: 0,
        hint: "9−2.",
        explanation: "7 days later is same weekday; difference 7.",
        topic: "Calendar Logic",
        
        
      }),
      q({
        id: "w8d4q3",
        tier: 4,
        prompt: "Month has 30 days. How many Fridays if month starts Friday?",
        answers: ["6", "2", "5", "4", "3"],
        correct: 2,
        hint: "Dates 1,8,15,22,29 → 5.",
        explanation: "5 Fridays.",
        topic: "Calendar Logic",
        
        
      }),
      q({
        id: "w8d4q4",
        tier: 4,
        prompt: "The 12th is Wednesday. What weekday is the 19th?",
        answers: ["Thursday", "Monday", "Friday", "Wednesday", "Tuesday"],
        correct: 3,
        hint: "+7.",
        explanation: "Wednesday.",
        topic: "Calendar Logic",
        
        
      }),
      q({
        id: "w8d4q5",
        tier: 5,
        prompt: "Boss: Feb 1 is Saturday (non-leap). What weekday is Feb 28?",
        answers: ["Thursday", "Sunday", "Monday", "Friday", "Saturday"],
        correct: 3,
        hint: "27 days after 1st → 27÷7=3 rem6; Sat+6=Fri.",
        explanation: "Friday.",
        topic: "Calendar Logic",
        
        
      })
    ],
  }),
  day({
    week: 8,
    day: 5,
    title: "Week 8 Life-Math Boss",
    topic: "Balance Clock Coins Review",
    phase: 2,
    strategyTitle: "Real-World Champion Mix",
    blurb: "Balances, clocks, coins, and calendars appear together in contests.",
    trick: "Underline the units: minutes, cents, weekdays.",
    diagram: {"kind":"coins","labels":["25¢","10¢"],"values":[2,1]},
    examplePrompt: "2 quarters + 1 dime = ?",
    steps: [{
        title: "Quarters",
        body: "50.",
        
      },
      {
        title: "Dime",
        body: "+10=60.",
        
      },
      {
        title: "Units",
        body: "60 cents.",
        
      }],
    revealTrick: "Keep units straight to avoid traps.",
    questions: [
      q({
        id: "w8d5q1",
        tier: 3,
        prompt: "1 hour = ? minutes",
        answers: ["100", "24", "12", "60", "30"],
        correct: 3,
        hint: "Always 60.",
        explanation: "60.",
        topic: "Balance Clock Coins Review",
        
        
      }),
      q({
        id: "w8d5q2",
        tier: 3,
        prompt: "3 nickels = ?¢",
        answers: ["10", "20", "30", "15", "3"],
        correct: 3,
        hint: "3×5.",
        explanation: "15.",
        topic: "Balance Clock Coins Review",
        
        
      }),
      q({
        id: "w8d5q3",
        tier: 4,
        prompt: "If ★=3 moons, 4 stars = ? moons",
        answers: ["15", "12", "7", "9", "10"],
        correct: 1,
        hint: "4×3.",
        explanation: "12.",
        topic: "Balance Clock Coins Review",
        
        
      }),
      q({
        id: "w8d5q4",
        tier: 4,
        prompt: "From 4:35 to 5:00 minutes?",
        answers: ["35", "65", "25", "15", "30"],
        correct: 2,
        hint: "60−35.",
        explanation: "25.",
        topic: "Balance Clock Coins Review",
        
        
      }),
      q({
        id: "w8d5q5",
        tier: 5,
        prompt: "Boss: 4th is Tuesday. What weekday is the 27th?",
        answers: ["Wednesday", "Friday", "Monday", "Thursday", "Tuesday"],
        correct: 3,
        hint: "27−4=23 days later; 23÷7=3 rem2; Tue+2=Thu.",
        explanation: "Thursday.",
        topic: "Balance Clock Coins Review",
        
        
      })
    ],
  })
]
