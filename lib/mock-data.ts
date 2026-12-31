import type {
  Achievement,
  AppNotification,
  AppState,
  Bet,
  CalendarEvent,
  DreamJarItem,
  FutureLetter,
  Goal,
  GoalCategory,
  MemoryItem,
  Message,
  Milestone,
  PartnerState,
  Priority,
  Profile,
  PromiseItem,
  Review,
  Settings,
  Task,
  Visibility,
} from '@/lib/types'
import { addDays, addMinutes, goalProgress, todayISO, weekLabel, weekStart } from '@/lib/utils'

export const DEMO_EMAIL = 'vansh@babysteps.app'
export const DEMO_PASSWORD = 'babysteps'
export const STORAGE_KEY = 'babysteps:v1'
export const STATE_VERSION = 1

const ms = (title: string, done = false): Milestone => ({ id: `ms_${Math.random().toString(36).slice(2, 8)}`, title, done })

interface GoalInput {
  owner: Goal['owner']
  title: string
  description: string
  category: GoalCategory
  deadlineInDays: number
  priority: Priority
  visibility: Visibility
  createdAtInDays: number
  milestones: Milestone[]
  notes?: string
  updates?: Goal['updates']
  progress?: number
}

function buildGoal(input: GoalInput): Goal {
  const milestones = input.milestones
  return {
    id: `goal_${Math.random().toString(36).slice(2, 9)}`,
    owner: input.owner,
    title: input.title,
    description: input.description,
    category: input.category,
    deadline: addDays(input.deadlineInDays),
    priority: input.priority,
    visibility: input.visibility,
    progress: goalProgress(milestones, input.progress ?? 0),
    milestones,
    notes: input.notes ?? '',
    createdAt: addDays(input.createdAtInDays),
    updates: input.updates ?? [],
  }
}

function buildTask(partial: Partial<Task> & { title: string }): Task {
  return {
    id: `task_${Math.random().toString(36).slice(2, 9)}`,
    priority: 'medium',
    dueDate: todayISO(),
    category: 'Personal',
    completed: false,
    completedAt: null,
    subtasks: [],
    recurring: 'none',
    reminder: null,
    ...partial,
  }
}

export const DEMO_PARTNER: PartnerState = {
  status: 'connected',
  email: 'shona@babysteps.app',
  nickname: 'Shona',
  name: 'Shona',
  pronouns: '',
  avatar: '/images/avatar-shona.webp',
  invitedAt: null,
}

export const DEMO_PROFILE: Profile = {
  name: 'Vansh',
  email: DEMO_EMAIL,
  avatar: '/images/avatar-vansh.webp',
  nickname: 'Vansh',
}

const defaultSettings: Settings = {
  defaultVisibility: 'private',
  shareGoals: true,
  shareProgress: true,
  shareAchievements: true,
  shareTasks: false,
  emailNotifications: true,
  inAppNotifications: true,
  reminders: true,
}

const achievements: Achievement[] = [
  {
    id: 'ach_first_step',
    title: 'First Step',
    description: 'Complete your very first daily task',
    icon: 'footprints',
    xp: 50,
    unlocked: true,
    unlockedAt: addDays(-40),
  },
  {
    id: 'ach_dream_chaser',
    title: 'Dream Chaser',
    description: 'Write down your first dream goal',
    icon: 'sparkles',
    xp: 50,
    unlocked: true,
    unlockedAt: addDays(-38),
  },
  {
    id: 'ach_consistency',
    title: 'Consistency Champion',
    description: 'Keep a 7-day streak alive',
    icon: 'flame',
    xp: 100,
    unlocked: true,
    unlockedAt: addDays(-3),
  },
  {
    id: 'ach_teamwork',
    title: 'Teamwork Star',
    description: 'Contribute to three shared goals',
    icon: 'heart',
    xp: 100,
    unlocked: true,
    unlockedAt: addDays(-10),
  },
  {
    id: 'ach_goal_crusher',
    title: 'Goal Crusher',
    description: 'Complete five goals together',
    icon: 'trophy',
    xp: 200,
    unlocked: false,
    unlockedAt: null,
  },
  {
    id: 'ach_perfect_week',
    title: 'Perfect Week',
    description: 'Finish every task you planned for a week',
    icon: 'star',
    xp: 150,
    unlocked: false,
    unlockedAt: null,
  },
  {
    id: 'ach_sunrise',
    title: 'Sunrise Club',
    description: 'Finish ten tasks before 9am',
    icon: 'sun',
    xp: 80,
    unlocked: false,
    unlockedAt: null,
  },
  {
    id: 'ach_bookworm',
    title: 'Bookworm',
    description: 'Finish four books in one month',
    icon: 'book',
    xp: 80,
    unlocked: false,
    unlockedAt: null,
  },
]

function buildDemoGoals(): Goal[] {
  return [
    // ── Vansh's personal goals ─────────────────────────────
    buildGoal({
      owner: 'me',
      title: 'Learn Advanced DSA',
      description: 'Work through graphs, dynamic programming and tricky interview patterns, two problems at a time.',
      category: 'career',
      deadlineInDays: 26,
      priority: 'high',
      visibility: 'shared',
      createdAtInDays: -45,
      milestones: [
        ms('Arrays, hashing & two pointers', true),
        ms('Recursion & backtracking', true),
        ms('Trees & graph traversals', true),
        ms('Dynamic programming', true),
        ms('Graph algorithms & mock rounds'),
      ],
      notes: 'NeetCode roadmap. 2 problems every evening after dinner.',
      updates: [
        { id: 'gu_1', author: 'partner', text: 'You are so close! Proud of you already.', at: addMinutes(-60 * 20) },
        { id: 'gu_2', author: 'me', text: 'Finished the DP module today — graphs are next.', at: addMinutes(-60 * 32) },
      ],
    }),
    buildGoal({
      owner: 'me',
      title: 'Get a Dream Job',
      description: 'Land a product-focused engineering role where I get to build things people love.',
      category: 'career',
      deadlineInDays: 187,
      priority: 'high',
      visibility: 'shared',
      createdAtInDays: -10,
      milestones: [ms('Polish resume & portfolio'), ms('Apply to 20 roles'), ms('Complete 5 mock interviews'), ms('Accept an offer')],
    }),
    buildGoal({
      owner: 'me',
      title: 'Read 12 Books This Year',
      description: 'One book a month — fiction, essays and a little philosophy.',
      category: 'hobbies',
      deadlineInDays: -10,
      priority: 'medium',
      visibility: 'private',
      createdAtInDays: -300,
      milestones: [ms('Books 1–3', true), ms('Books 4–6', true), ms('Books 7–9', true), ms('Books 10–12', true)],
      notes: 'Final book was “The Psychology of Money”.',
    }),
    buildGoal({
      owner: 'me',
      title: 'Build a Personal Portfolio',
      description: 'A small, honest home on the internet for my projects and writing.',
      category: 'personal',
      deadlineInDays: 65,
      priority: 'medium',
      visibility: 'shared',
      createdAtInDays: -18,
      milestones: [ms('Choose a design direction', true), ms('Build the home page', true), ms('Write 3 case studies'), ms('Add a blog'), ms('Launch it')],
    }),

    // ── Shona's goals ──────────────────────────────────────
    buildGoal({
      owner: 'partner',
      title: 'Complete B.Sc. Semester 1',
      description: 'Physics, chemistry and lots of late-night revision with chai.',
      category: 'education',
      deadlineInDays: 37,
      priority: 'high',
      visibility: 'shared',
      createdAtInDays: -70,
      milestones: [ms('Attend all lectures', true), ms('Submit assignments', true), ms('Mid-semester exams', true), ms('Lab records'), ms('Final exams')],
      notes: 'Final exams start mid-February. Electromagnetism is the tricky bit.',
      updates: [
        { id: 'gu_3', author: 'me', text: 'You are doing amazing — one paper at a time.', at: addMinutes(-60 * 26) },
        { id: 'gu_4', author: 'partner', text: 'Lab records are half done. Wish me luck!', at: addMinutes(-60 * 50) },
      ],
    }),
    buildGoal({
      owner: 'partner',
      title: 'Hit 60 kg at the gym',
      description: 'Stronger, not just heavier. Four workouts a week and good food.',
      category: 'fitness',
      deadlineInDays: -5,
      priority: 'medium',
      visibility: 'shared',
      createdAtInDays: -140,
      milestones: [ms('Start a 4-day plan', true), ms('Track meals for 30 days', true), ms('Deadlift 80 kg', true), ms('Reach 60 kg', true)],
      notes: 'Finished a week before the deadline!',
      updates: [{ id: 'gu_5', author: 'partner', text: 'Done! 60 kg and a new personal best.', at: addMinutes(-60 * 30) }],
    }),
    buildGoal({
      owner: 'partner',
      title: 'Visit Switzerland',
      description: 'Snowy trains, lakes and a picnic with a view.',
      category: 'travel',
      deadlineInDays: 740,
      priority: 'low',
      visibility: 'shared',
      createdAtInDays: -20,
      milestones: [ms('Save for flights'), ms('Pick 3 cities'), ms('Book the stays'), ms('Apply for the visa')],
    }),
    buildGoal({
      owner: 'partner',
      title: 'Plan the surprise birthday',
      description: 'A tiny secret plan — old photos, her favourite café and the people she loves.',
      category: 'relationships',
      deadlineInDays: 45,
      priority: 'medium',
      visibility: 'private',
      createdAtInDays: -6,
      milestones: [ms('Collect old photos', true), ms('Book the cosy café'), ms('Make a photo album')],
      notes: 'PRIVATE — Shona has not shared this goal.',
    }),

    // ── Shared goals ───────────────────────────────────────
    buildGoal({
      owner: 'shared',
      title: 'Plan a Dream Trip',
      description: 'Ten slow days somewhere new. We are leaning towards Kyoto in the spring.',
      category: 'travel',
      deadlineInDays: 80,
      priority: 'high',
      visibility: 'shared',
      createdAtInDays: -55,
      milestones: [ms('Pick a destination', true), ms('Set a budget', true), ms('Shortlist cosy stays', true), ms('Book flights'), ms('Plan the day-by-day itinerary')],
      notes: 'Budget: ₹1.4L for both of us, including trains.',
      updates: [
        { id: 'gu_6', author: 'partner', text: 'Shortlisted 5 tiny stays near Gion.', at: addMinutes(-60 * 9) },
        { id: 'gu_7', author: 'me', text: 'Comparing flights this weekend — prices dip on Tuesdays.', at: addMinutes(-60 * 28) },
      ],
    }),
    buildGoal({
      owner: 'shared',
      title: 'Buy Our Dream Home',
      description: 'A small place with big windows, a reading nook and room for a cat.',
      category: 'finance',
      deadlineInDays: 1460,
      priority: 'high',
      visibility: 'shared',
      createdAtInDays: -90,
      milestones: [ms('Agree on a savings target', true), ms('Build a 6-month emergency fund'), ms('Get pre-approved'), ms('Start house hunting')],
    }),
    buildGoal({
      owner: 'shared',
      title: 'Save for Our First Anniversary',
      description: 'A little fund for a weekend away and a dinner we will remember.',
      category: 'finance',
      deadlineInDays: 40,
      priority: 'medium',
      visibility: 'shared',
      createdAtInDays: -20,
      milestones: [ms('Open a joint savings pot', true), ms('Save ₹20,000', true), ms('Save ₹50,000'), ms('Plan the celebration')],
      updates: [{ id: 'gu_8', author: 'partner', text: 'Added ₹5,000 from my weekend tutoring.', at: addMinutes(-60 * 54) }],
    }),
    buildGoal({
      owner: 'shared',
      title: 'Build Our Future',
      description: 'A shared three-year vision for work, city and the life we want.',
      category: 'personal',
      deadlineInDays: 1095,
      priority: 'medium',
      visibility: 'shared',
      createdAtInDays: -40,
      milestones: [ms('Write a 3-year vision', true), ms('Pick a city'), ms('Plan a career move'), ms('Review it together every month')],
    }),
  ]
}

function buildDemoTasks(): Task[] {
  return [
    buildTask({
      title: 'Finish ML course module',
      priority: 'high',
      category: 'Study',
      reminder: '7:00 PM',
      subtasks: [
        { id: 'st_1', title: 'Watch the lecture', done: true },
        { id: 'st_2', title: 'Solve 5 practice problems', done: false },
      ],
    }),
    buildTask({ title: 'Gym Workout', priority: 'medium', category: 'Health' }),
    buildTask({ title: 'Plan our next date', priority: 'low', category: 'Relationship', reminder: '6:30 PM' }),
    buildTask({ title: 'Drink 8 glasses of water', priority: 'low', category: 'Health', recurring: 'daily' }),
    buildTask({ title: 'Morning walk', priority: 'low', category: 'Health', completed: true, completedAt: addMinutes(-60 * 7) }),
    buildTask({ title: 'Submit assignment', priority: 'high', category: 'Education', dueDate: addDays(4), reminder: '10:00 AM' }),
    buildTask({ title: 'Buy groceries', priority: 'low', category: 'Home', dueDate: addDays(2) }),
    buildTask({ title: 'Call grandma', priority: 'low', category: 'Personal', dueDate: addDays(5) }),
    buildTask({ title: 'Book dentist appointment', priority: 'medium', category: 'Health', dueDate: addDays(9) }),
  ]
}

function buildDemoBets(): Bet[] {
  return [
    {
      id: 'bet_1',
      title: 'Finish your DSA course this month',
      description: 'Complete all five modules of the Advanced DSA course before the deadline.',
      challenger: 'partner',
      target: 'me',
      deadline: addDays(20),
      reward: 'I will plan our next date — your pick of everything',
      proofRequired: true,
      proofNote: 'Share your certificate or a screenshot of the final module',
      proofSubmitted: false,
      notes: 'No skipping modules. I am watching the streak chart.',
      status: 'active',
      createdAt: addDays(-8),
      rewardFulfilled: false,
    },
    {
      id: 'bet_2',
      title: 'No phone after 11pm for a week',
      description: 'Lights out, phone away. Let us see if you can last seven nights.',
      challenger: 'partner',
      target: 'me',
      deadline: addDays(12),
      reward: 'Breakfast in bed on Sunday',
      proofRequired: false,
      proofNote: '',
      proofSubmitted: false,
      notes: '',
      status: 'pending',
      createdAt: addDays(-1),
      rewardFulfilled: false,
    },
    {
      id: 'bet_3',
      title: 'Wake up at 6am for five days',
      description: 'A tiny morning challenge, because you said mornings are your superpower.',
      challenger: 'me',
      target: 'partner',
      deadline: addDays(9),
      reward: 'I will cook your favourite pasta',
      proofRequired: true,
      proofNote: 'One sunrise photo each morning',
      proofSubmitted: false,
      notes: 'Weekends count too!',
      status: 'pending',
      createdAt: addDays(-2),
      rewardFulfilled: false,
    },
    {
      id: 'bet_4',
      title: 'Finish the photography course',
      description: 'All twelve lessons, one final outdoor shoot.',
      challenger: 'partner',
      target: 'me',
      deadline: addDays(-12),
      reward: 'A picnic at the lake',
      proofRequired: true,
      proofNote: 'Upload your favourite shot from the final shoot',
      proofSubmitted: true,
      notes: '',
      status: 'completed',
      createdAt: addDays(-60),
      rewardFulfilled: true,
    },
    {
      id: 'bet_5',
      title: 'Cook dinner for a whole week',
      description: 'Seven home-cooked dinners, zero takeaway.',
      challenger: 'me',
      target: 'partner',
      deadline: addDays(-3),
      reward: 'Sunday movie marathon, your choices',
      proofRequired: false,
      proofNote: '',
      proofSubmitted: true,
      notes: 'She actually did it. The dal was incredible.',
      status: 'completed',
      createdAt: addDays(-30),
      rewardFulfilled: false,
    },
  ]
}

function buildDemoEvents(): CalendarEvent[] {
  return [
    { id: 'ev_1', title: 'Our anniversary', date: addDays(18), time: null, type: 'date', note: 'Two years of little steps.' },
    { id: 'ev_2', title: 'Date night — rooftop dinner', date: addDays(2), time: '19:00', type: 'date', note: 'Book the corner table.' },
    { id: 'ev_3', title: 'Coffee with the studio team', date: addDays(3), time: '11:00', type: 'mine', note: '' },
    { id: 'ev_4', title: 'Shona’s physics viva', date: addDays(6), time: '09:30', type: 'partner', note: 'Send a good-luck message.' },
    { id: 'ev_5', title: 'Pick the trip dates together', date: addDays(8), time: '20:00', type: 'shared', note: '' },
    { id: 'ev_6', title: 'Movie + dinner', date: addDays(11), time: '18:30', type: 'date', note: 'Her pick this time.' },
    { id: 'ev_7', title: 'Weekend trip booking', date: addDays(-2), time: null, type: 'shared', note: '' },
  ]
}

function buildDemoMessages(): Message[] {
  return [
    { id: 'msg_1', from: 'partner', text: 'Good morning! Did you finish the DSA module?', at: addMinutes(-60 * 5), seen: true, reaction: null },
    { id: 'msg_2', from: 'me', text: 'Almost! Two problems left, then graphs are done.', at: addMinutes(-60 * 4.8), seen: true, reaction: '💗' },
    { id: 'msg_3', from: 'partner', text: 'You have got this. I will make us chai when you are done.', at: addMinutes(-60 * 4.5), seen: true, reaction: null },
    { id: 'msg_4', from: 'me', text: 'Deal. How was your physics revision?', at: addMinutes(-60 * 4.3), seen: true, reaction: null },
    { id: 'msg_5', from: 'partner', text: 'Surprisingly good! I think I finally understand electromagnetism.', at: addMinutes(-60 * 2), seen: true, reaction: null },
    { id: 'msg_6', from: 'me', text: 'Look at you go. So proud of you.', at: addMinutes(-60 * 1.9), seen: true, reaction: '💗' },
  ]
}

function buildDemoNotifications(): AppNotification[] {
  return [
    { id: 'nt_1', text: 'Shona completed the goal “Hit 60 kg at the gym”', kind: 'goal', at: addMinutes(-120), read: false, href: '/partner' },
    { id: 'nt_2', text: 'Shona sent you a new challenge in Bet Arena', kind: 'bet', at: addMinutes(-300), read: false, href: '/bet-arena' },
    { id: 'nt_3', text: 'Task deadline approaching: Submit assignment', kind: 'deadline', at: addMinutes(-45), read: false, href: '/tasks' },
    { id: 'nt_4', text: 'Shona sent you a message', kind: 'message', at: addMinutes(-60 * 2), read: true, href: '/chat' },
    { id: 'nt_5', text: 'New shared goal: Save for Our First Anniversary', kind: 'shared', at: addMinutes(-60 * 50), read: true, href: '/our-dreams' },
    { id: 'nt_6', text: 'Your challenge “Finish your DSA course this month” was accepted', kind: 'bet', at: addMinutes(-60 * 24 * 7), read: true, href: '/bet-arena' },
    { id: 'nt_7', text: 'You earned the Consistency Champion badge', kind: 'achievement', at: addMinutes(-60 * 24 * 3), read: true, href: '/achievements' },
  ]
}

function buildDemoReviews(): Review[] {
  const lastWeek = weekStart(-1)
  return [
    {
      id: 'rev_partner_1',
      author: 'partner',
      week: lastWeek,
      weekLabel: weekLabel(lastWeek),
      answers: {
        accomplished: 'Finished my mid-semester exams and finally understood electromagnetism. Also hit my gym goal!',
        challenged: 'Staying calm during the lab records. I left everything to the last minute.',
        proud: 'I asked for help instead of trying to figure everything out alone.',
        improve: 'Start lab records the same day as the lab, not a week later.',
        support: 'A quiet study hour together in the evening would help so much.',
      },
      shared: true,
      createdAt: addDays(-5),
      reactions: [{ emoji: '💗', by: 'me' }],
      comments: [
        { id: 'rc_1', author: 'me', text: 'You are incredible. That lab report week would have broken me.', at: addDays(-4) },
      ],
    },
    {
      id: 'rev_me_1',
      author: 'me',
      week: lastWeek,
      weekLabel: weekLabel(lastWeek),
      answers: {
        accomplished: 'Shipped two portfolio sections and finished the DP module without skipping a day.',
        challenged: 'I kept comparing my progress to other people on LinkedIn.',
        proud: 'I kept my evening phone curfew for five days straight.',
        improve: 'Protect the first two hours of my morning for the hard work.',
        support: 'Keep sending those little check-in texts. They genuinely help.',
      },
      shared: true,
      createdAt: addDays(-6),
      reactions: [{ emoji: '⭐', by: 'partner' }],
      comments: [
        { id: 'rc_2', author: 'partner', text: 'Your morning hours are yours. I will keep the chai coming.', at: addDays(-5) },
      ],
    },
  ]
}

function buildDemoDreamJar(): DreamJarItem[] {
  return [
    { id: 'dj_1', text: 'Sunrise picnic at the lake', category: 'date', addedBy: 'me', at: addDays(-14) },
    { id: 'dj_2', text: 'See the northern lights together', category: 'travel', addedBy: 'partner', at: addDays(-12) },
    { id: 'dj_3', text: 'A tiny bakery with our name on it', category: 'dream', addedBy: 'me', at: addDays(-9) },
    { id: 'dj_4', text: 'Rooftop dinner under fairy lights', category: 'date', addedBy: 'partner', at: addDays(-5) },
    { id: 'dj_5', text: 'Learn to dance before our next wedding', category: 'someday', addedBy: 'partner', at: addDays(-2) },
  ]
}

function buildDemoLetters(): FutureLetter[] {
  return [
    {
      id: 'lt_1',
      title: 'To us, on our next anniversary',
      body: 'Hey us. If you are reading this, we made it another year. I hope we are still dancing badly in the kitchen.',
      to: 'us',
      unlockDate: addDays(30),
      author: 'me',
      createdAt: addDays(-3),
      opened: false,
    },
    {
      id: 'lt_2',
      title: 'For you, on a hard day',
      body: 'If today is heavy, remember this: you do not have to carry it perfectly. Just tell me, and I will sit with you.',
      to: 'partner',
      unlockDate: addDays(10),
      author: 'me',
      createdAt: addDays(-1),
      opened: false,
    },
    {
      id: 'lt_3',
      title: 'To my future self',
      body: 'I hope you kept writing, kept showing up, and kept calling home on Sundays.',
      to: 'myself',
      unlockDate: addDays(-2),
      author: 'me',
      createdAt: addDays(-200),
      opened: true,
    },
  ]
}

function buildDemoPromises(): PromiseItem[] {
  return [
    { id: 'pr_1', text: 'I promise to listen first, then advise.', madeBy: 'me', at: addDays(-60), kept: true },
    { id: 'pr_2', text: 'I promise to celebrate your small wins like they are huge.', madeBy: 'partner', at: addDays(-58), kept: true },
    { id: 'pr_3', text: 'I promise to make chai whenever you are studying late.', madeBy: 'me', at: addDays(-21), kept: true },
    { id: 'pr_4', text: 'I promise we will always eat one meal a day together.', madeBy: 'partner', at: addDays(-40), kept: true },
    { id: 'pr_5', text: 'I promise to never go to sleep angry.', madeBy: 'me', at: addDays(-8), kept: false },
  ]
}

function buildDemoMemories(): MemoryItem[] {
  return [
    {
      id: 'mem_1',
      title: 'Our first sunset picnic',
      note: 'Blanket, too many sandwiches, and the best sky we had ever seen.',
      date: addDays(-35),
      image: '/images/hero-couple.webp',
      createdBy: 'me',
    },
    {
      id: 'mem_2',
      title: 'Where it all started',
      note: 'Two seats on the rooftop, one shared dream.',
      date: addDays(-420),
      image: '/images/login-sunset.webp',
      createdBy: 'partner',
    },
    {
      id: 'mem_3',
      title: 'They said yes to forever',
      note: 'We promised to grow together, one little step at a time.',
      date: addDays(-140),
      image: '/images/connect-couple.png',
      createdBy: 'me',
    },
    {
      id: 'mem_4',
      title: 'Under the shooting stars',
      note: 'We stayed until we ran out of wishes.',
      date: addDays(-14),
      image: '/images/dashboard-banner.webp',
      createdBy: 'partner',
    },
  ]
}

export function createSeedState(): AppState {
  return {
    version: STATE_VERSION,
    session: null,
    isDemo: true,
    profile: DEMO_PROFILE,
    partner: DEMO_PARTNER,
    xp: 1250,
    streak: 7,
    goals: buildDemoGoals(),
    tasks: buildDemoTasks(),
    bets: buildDemoBets(),
    events: buildDemoEvents(),
    messages: buildDemoMessages(),
    notifications: buildDemoNotifications(),
    achievements: achievements.map((a) => ({ ...a })),
    reviews: buildDemoReviews(),
    dreamJar: buildDemoDreamJar(),
    letters: buildDemoLetters(),
    promises: buildDemoPromises(),
    memories: buildDemoMemories(),
    encouragements: [
      { id: 'enc_1', text: 'You’ve got this — one paper at a time.', emoji: '❤️', at: addMinutes(-60 * 26) },
      { id: 'enc_2', text: 'So proud of how far you’ve come already.', emoji: '⭐', at: addMinutes(-60 * 52) },
    ],
    settings: { ...defaultSettings },
  }
}

export function createFreshState(profile: Profile): AppState {
  return {
    version: STATE_VERSION,
    session: { email: profile.email },
    isDemo: false,
    profile,
    partner: { status: 'none', email: '', nickname: '', name: '', pronouns: '', avatar: '', invitedAt: null },
    xp: 0,
    streak: 0,
    goals: [],
    tasks: [],
    bets: [],
    events: [],
    messages: [],
    notifications: [
      {
        id: 'nt_welcome',
        text: 'Welcome to babysteps! Write down your first dream to get started.',
        kind: 'goal',
        at: new Date().toISOString(),
        read: false,
        href: '/dreams',
      },
    ],
    achievements: achievements.map((a) => ({ ...a, unlocked: false, unlockedAt: null })),
    reviews: [],
    dreamJar: [],
    letters: [],
    promises: [],
    memories: [],
    encouragements: [],
    settings: { ...defaultSettings },
  }
}
