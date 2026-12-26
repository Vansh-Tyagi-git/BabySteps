import 'package:babysteps_app/core/models.dart';
import 'package:babysteps_app/core/utils.dart';

const String demoEmail = 'vansh@babysteps.app';
const String demoPassword = 'babysteps';
const String storageKey = 'babysteps:flutter:v1';
const int stateVersion = 1;

const PartnerState demoPartner = PartnerState(
  status: PartnerStatus.connected,
  email: 'shona@babysteps.app',
  nickname: 'Shona',
  name: 'Shona',
  pronouns: PartnerPronouns.none,
  avatar: 'assets/images/avatar-shona.png',
  invitedAt: null,
);

const UserProfile demoProfile = UserProfile(
  name: 'Vansh',
  email: demoEmail,
  avatar: 'assets/images/avatar-vansh.png',
  nickname: 'Vansh',
);

Milestone _ms(String title, [bool done = false]) =>
    Milestone(id: uid('ms'), title: title, done: done);

Goal _buildGoal({
  required Owner owner,
  required String title,
  required String description,
  required GoalCategory category,
  required int deadlineInDays,
  required Priority priority,
  required VisibilityMode visibility,
  required int createdAtInDays,
  required List<Milestone> milestones,
  String notes = '',
  List<GoalUpdate> updates = const <GoalUpdate>[],
  int progressFallback = 0,
}) {
  return Goal(
    id: uid('goal'),
    owner: owner,
    title: title,
    description: description,
    category: category,
    deadline: addDays(deadlineInDays),
    priority: priority,
    visibility: visibility,
    progress: computeGoalProgress(milestones, progressFallback),
    milestones: milestones,
    notes: notes,
    createdAt: addDays(createdAtInDays),
    updates: updates,
  );
}

List<Achievement> _baseAchievements({required bool seeded}) {
  return <Achievement>[
    Achievement(
      id: 'ach_first_step',
      title: 'First Step',
      description: 'Complete your very first daily task',
      icon: AchievementIcon.footprints,
      xp: 50,
      unlocked: seeded,
      unlockedAt: seeded ? addDays(-40) : null,
    ),
    Achievement(
      id: 'ach_dream_chaser',
      title: 'Dream Chaser',
      description: 'Write down your first dream goal',
      icon: AchievementIcon.sparkles,
      xp: 50,
      unlocked: seeded,
      unlockedAt: seeded ? addDays(-38) : null,
    ),
    Achievement(
      id: 'ach_consistency',
      title: 'Consistency Champion',
      description: 'Keep a 7-day streak alive',
      icon: AchievementIcon.flame,
      xp: 100,
      unlocked: seeded,
      unlockedAt: seeded ? addDays(-3) : null,
    ),
    Achievement(
      id: 'ach_teamwork',
      title: 'Teamwork Star',
      description: 'Contribute to three shared goals',
      icon: AchievementIcon.heart,
      xp: 100,
      unlocked: seeded,
      unlockedAt: seeded ? addDays(-10) : null,
    ),
    const Achievement(
      id: 'ach_goal_crusher',
      title: 'Goal Crusher',
      description: 'Complete five goals together',
      icon: AchievementIcon.trophy,
      xp: 200,
      unlocked: false,
      unlockedAt: null,
    ),
    const Achievement(
      id: 'ach_perfect_week',
      title: 'Perfect Week',
      description: 'Finish every task you planned for a week',
      icon: AchievementIcon.star,
      xp: 150,
      unlocked: false,
      unlockedAt: null,
    ),
    const Achievement(
      id: 'ach_sunrise',
      title: 'Sunrise Club',
      description: 'Finish ten tasks before 9am',
      icon: AchievementIcon.sun,
      xp: 80,
      unlocked: false,
      unlockedAt: null,
    ),
    const Achievement(
      id: 'ach_bookworm',
      title: 'Bookworm',
      description: 'Finish four books in one month',
      icon: AchievementIcon.book,
      xp: 80,
      unlocked: false,
      unlockedAt: null,
    ),
  ];
}

List<Goal> buildDemoGoals() {
  return <Goal>[
    _buildGoal(
      owner: Owner.me,
      title: 'Learn Advanced DSA',
      description:
          'Work through graphs, dynamic programming and tricky interview patterns, two problems at a time.',
      category: GoalCategory.career,
      deadlineInDays: 26,
      priority: Priority.high,
      visibility: VisibilityMode.shared,
      createdAtInDays: -45,
      milestones: <Milestone>[
        _ms('Arrays, hashing & two pointers', true),
        _ms('Recursion & backtracking', true),
        _ms('Trees & graph traversals', true),
        _ms('Dynamic programming', true),
        _ms('Graph algorithms & mock rounds'),
      ],
      notes: 'NeetCode roadmap. 2 problems every evening after dinner.',
      updates: <GoalUpdate>[
        GoalUpdate(
          id: 'gu_1',
          author: 'partner',
          text: 'You are so close! Proud of you already.',
          at: addMinutesISO(-60 * 20),
        ),
        GoalUpdate(
          id: 'gu_2',
          author: 'me',
          text: 'Finished the DP module today — graphs are next.',
          at: addMinutesISO(-60 * 32),
        ),
      ],
    ),
    _buildGoal(
      owner: Owner.me,
      title: 'Get a Dream Job',
      description:
          'Land a product-focused engineering role where I get to build things people love.',
      category: GoalCategory.career,
      deadlineInDays: 187,
      priority: Priority.high,
      visibility: VisibilityMode.shared,
      createdAtInDays: -10,
      milestones: <Milestone>[
        _ms('Polish resume & portfolio'),
        _ms('Apply to 20 roles'),
        _ms('Complete 5 mock interviews'),
        _ms('Accept an offer'),
      ],
    ),
    _buildGoal(
      owner: Owner.me,
      title: 'Read 12 Books This Year',
      description: 'One book a month — fiction, essays and a little philosophy.',
      category: GoalCategory.hobbies,
      deadlineInDays: -10,
      priority: Priority.medium,
      visibility: VisibilityMode.private,
      createdAtInDays: -300,
      milestones: <Milestone>[
        _ms('Books 1–3', true),
        _ms('Books 4–6', true),
        _ms('Books 7–9', true),
        _ms('Books 10–12', true),
      ],
      notes: 'Final book was “The Psychology of Money”.',
    ),
    _buildGoal(
      owner: Owner.me,
      title: 'Build a Personal Portfolio',
      description:
          'A small, honest home on the internet for my projects and writing.',
      category: GoalCategory.personal,
      deadlineInDays: 65,
      priority: Priority.medium,
      visibility: VisibilityMode.shared,
      createdAtInDays: -18,
      milestones: <Milestone>[
        _ms('Choose a design direction', true),
        _ms('Build the home page', true),
        _ms('Write 3 case studies'),
        _ms('Add a blog'),
        _ms('Launch it'),
      ],
    ),
    _buildGoal(
      owner: Owner.partner,
      title: 'Complete B.Sc. Semester 1',
      description: 'Physics, chemistry and lots of late-night revision with chai.',
      category: GoalCategory.education,
      deadlineInDays: 37,
      priority: Priority.high,
      visibility: VisibilityMode.shared,
      createdAtInDays: -70,
      milestones: <Milestone>[
        _ms('Attend all lectures', true),
        _ms('Submit assignments', true),
        _ms('Mid-semester exams', true),
        _ms('Lab records'),
        _ms('Final exams'),
      ],
      notes: 'Final exams start mid-February. Electromagnetism is the tricky bit.',
      updates: <GoalUpdate>[
        GoalUpdate(
          id: 'gu_3',
          author: 'me',
          text: 'You are doing amazing — one paper at a time.',
          at: addMinutesISO(-60 * 26),
        ),
        GoalUpdate(
          id: 'gu_4',
          author: 'partner',
          text: 'Lab records are half done. Wish me luck!',
          at: addMinutesISO(-60 * 50),
        ),
      ],
    ),
    _buildGoal(
      owner: Owner.partner,
      title: 'Hit 60 kg at the gym',
      description: 'Stronger, not just heavier. Four workouts a week and good food.',
      category: GoalCategory.fitness,
      deadlineInDays: -5,
      priority: Priority.medium,
      visibility: VisibilityMode.shared,
      createdAtInDays: -140,
      milestones: <Milestone>[
        _ms('Start a 4-day plan', true),
        _ms('Track meals for 30 days', true),
        _ms('Deadlift 80 kg', true),
        _ms('Reach 60 kg', true),
      ],
      notes: 'Finished a week before the deadline!',
      updates: <GoalUpdate>[
        GoalUpdate(
          id: 'gu_5',
          author: 'partner',
          text: 'Done! 60 kg and a new personal best.',
          at: addMinutesISO(-60 * 30),
        ),
      ],
    ),
    _buildGoal(
      owner: Owner.partner,
      title: 'Visit Switzerland',
      description: 'Snowy trains, lakes and a picnic with a view.',
      category: GoalCategory.travel,
      deadlineInDays: 740,
      priority: Priority.low,
      visibility: VisibilityMode.shared,
      createdAtInDays: -20,
      milestones: <Milestone>[
        _ms('Save for flights'),
        _ms('Pick 3 cities'),
        _ms('Book the stays'),
        _ms('Apply for the visa'),
      ],
    ),
    _buildGoal(
      owner: Owner.partner,
      title: 'Plan the surprise birthday',
      description:
          'A tiny secret plan — old photos, her favourite café and the people she loves.',
      category: GoalCategory.relationships,
      deadlineInDays: 45,
      priority: Priority.medium,
      visibility: VisibilityMode.private,
      createdAtInDays: -6,
      milestones: <Milestone>[
        _ms('Collect old photos', true),
        _ms('Book the cosy café'),
        _ms('Make a photo album'),
      ],
      notes: 'PRIVATE — Shona has not shared this goal.',
    ),
    _buildGoal(
      owner: Owner.shared,
      title: 'Plan a Dream Trip',
      description:
          'Ten slow days somewhere new. We are leaning towards Kyoto in the spring.',
      category: GoalCategory.travel,
      deadlineInDays: 80,
      priority: Priority.high,
      visibility: VisibilityMode.shared,
      createdAtInDays: -55,
      milestones: <Milestone>[
        _ms('Pick a destination', true),
        _ms('Set a budget', true),
        _ms('Shortlist cosy stays', true),
        _ms('Book flights'),
        _ms('Plan the day-by-day itinerary'),
      ],
      notes: 'Budget: ₹1.4L for both of us, including trains.',
      updates: <GoalUpdate>[
        GoalUpdate(
          id: 'gu_6',
          author: 'partner',
          text: 'Shortlisted 5 tiny stays near Gion.',
          at: addMinutesISO(-60 * 9),
        ),
        GoalUpdate(
          id: 'gu_7',
          author: 'me',
          text: 'Comparing flights this weekend — prices dip on Tuesdays.',
          at: addMinutesISO(-60 * 28),
        ),
      ],
    ),
    _buildGoal(
      owner: Owner.shared,
      title: 'Buy Our Dream Home',
      description: 'A small place with big windows, a reading nook and room for a cat.',
      category: GoalCategory.finance,
      deadlineInDays: 1460,
      priority: Priority.high,
      visibility: VisibilityMode.shared,
      createdAtInDays: -90,
      milestones: <Milestone>[
        _ms('Agree on a savings target', true),
        _ms('Build a 6-month emergency fund'),
        _ms('Get pre-approved'),
        _ms('Start house hunting'),
      ],
    ),
    _buildGoal(
      owner: Owner.shared,
      title: 'Save for Our First Anniversary',
      description: 'A little fund for a weekend away and a dinner we will remember.',
      category: GoalCategory.finance,
      deadlineInDays: 40,
      priority: Priority.medium,
      visibility: VisibilityMode.shared,
      createdAtInDays: -20,
      milestones: <Milestone>[
        _ms('Open a joint savings pot', true),
        _ms('Save ₹20,000', true),
        _ms('Save ₹50,000'),
        _ms('Plan the celebration'),
      ],
      updates: <GoalUpdate>[
        GoalUpdate(
          id: 'gu_8',
          author: 'partner',
          text: 'Added ₹5,000 from my weekend tutoring.',
          at: addMinutesISO(-60 * 54),
        ),
      ],
    ),
    _buildGoal(
      owner: Owner.shared,
      title: 'Build Our Future',
      description: 'A shared three-year vision for work, city and the life we want.',
      category: GoalCategory.personal,
      deadlineInDays: 1095,
      priority: Priority.medium,
      visibility: VisibilityMode.shared,
      createdAtInDays: -40,
      milestones: <Milestone>[
        _ms('Write a 3-year vision', true),
        _ms('Pick a city'),
        _ms('Plan a career move'),
        _ms('Review it together every month'),
      ],
    ),
  ];
}

List<TaskItem> buildDemoTasks() {
  final String today = todayISO();
  return <TaskItem>[
    TaskItem(
      id: uid('task'),
      title: 'Finish ML course module',
      priority: Priority.high,
      dueDate: today,
      category: 'Study',
      completed: false,
      completedAt: null,
      subtasks: const <SubTask>[
        SubTask(id: 'st_1', title: 'Watch the lecture', done: true),
        SubTask(id: 'st_2', title: 'Solve 5 practice problems', done: false),
      ],
      recurring: TaskRecurring.none,
      reminder: '7:00 PM',
    ),
    TaskItem(
      id: uid('task'),
      title: 'Gym Workout',
      priority: Priority.medium,
      dueDate: today,
      category: 'Health',
      completed: false,
      completedAt: null,
      subtasks: const <SubTask>[],
      recurring: TaskRecurring.none,
      reminder: null,
    ),
    TaskItem(
      id: uid('task'),
      title: 'Plan our next date',
      priority: Priority.low,
      dueDate: today,
      category: 'Relationship',
      completed: false,
      completedAt: null,
      subtasks: const <SubTask>[],
      recurring: TaskRecurring.none,
      reminder: '6:30 PM',
    ),
    TaskItem(
      id: uid('task'),
      title: 'Drink 8 glasses of water',
      priority: Priority.low,
      dueDate: today,
      category: 'Health',
      completed: false,
      completedAt: null,
      subtasks: const <SubTask>[],
      recurring: TaskRecurring.daily,
      reminder: null,
    ),
    TaskItem(
      id: uid('task'),
      title: 'Morning walk',
      priority: Priority.low,
      dueDate: today,
      category: 'Health',
      completed: true,
      completedAt: addMinutesISO(-60 * 7),
      subtasks: const <SubTask>[],
      recurring: TaskRecurring.none,
      reminder: null,
    ),
    TaskItem(
      id: uid('task'),
      title: 'Submit assignment',
      priority: Priority.high,
      dueDate: addDays(4),
      category: 'Education',
      completed: false,
      completedAt: null,
      subtasks: const <SubTask>[],
      recurring: TaskRecurring.none,
      reminder: '10:00 AM',
    ),
    TaskItem(
      id: uid('task'),
      title: 'Buy groceries',
      priority: Priority.low,
      dueDate: addDays(2),
      category: 'Home',
      completed: false,
      completedAt: null,
      subtasks: const <SubTask>[],
      recurring: TaskRecurring.none,
      reminder: null,
    ),
    TaskItem(
      id: uid('task'),
      title: 'Call grandma',
      priority: Priority.low,
      dueDate: addDays(5),
      category: 'Personal',
      completed: false,
      completedAt: null,
      subtasks: const <SubTask>[],
      recurring: TaskRecurring.none,
      reminder: null,
    ),
    TaskItem(
      id: uid('task'),
      title: 'Book dentist appointment',
      priority: Priority.medium,
      dueDate: addDays(9),
      category: 'Health',
      completed: false,
      completedAt: null,
      subtasks: const <SubTask>[],
      recurring: TaskRecurring.none,
      reminder: null,
    ),
  ];
}

List<BetItem> buildDemoBets() {
  return <BetItem>[
    BetItem(
      id: 'bet_1',
      title: 'Finish your DSA course this month',
      description:
          'Complete all five modules of the Advanced DSA course before the deadline.',
      challenger: 'partner',
      target: 'me',
      deadline: addDays(20),
      reward: 'I will plan our next date — your pick of everything',
      proofRequired: true,
      proofNote: 'Share your certificate or a screenshot of the final module',
      proofSubmitted: false,
      notes: 'No skipping modules. I am watching the streak chart.',
      status: BetStatus.active,
      createdAt: addDays(-8),
      rewardFulfilled: false,
    ),
    BetItem(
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
      status: BetStatus.pending,
      createdAt: addDays(-1),
      rewardFulfilled: false,
    ),
    BetItem(
      id: 'bet_3',
      title: 'Wake up at 6am for five days',
      description:
          'A tiny morning challenge, because you said mornings are your superpower.',
      challenger: 'me',
      target: 'partner',
      deadline: addDays(9),
      reward: 'I will cook your favourite pasta',
      proofRequired: true,
      proofNote: 'One sunrise photo each morning',
      proofSubmitted: false,
      notes: 'Weekends count too!',
      status: BetStatus.pending,
      createdAt: addDays(-2),
      rewardFulfilled: false,
    ),
    BetItem(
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
      status: BetStatus.completed,
      createdAt: addDays(-60),
      rewardFulfilled: true,
    ),
    BetItem(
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
      status: BetStatus.completed,
      createdAt: addDays(-30),
      rewardFulfilled: false,
    ),
  ];
}

List<CalendarEvent> buildDemoEvents() {
  return <CalendarEvent>[
    CalendarEvent(
      id: 'ev_1',
      title: 'Our anniversary',
      date: addDays(18),
      time: null,
      type: CalendarEventType.date,
      note: 'Two years of little steps.',
    ),
    CalendarEvent(
      id: 'ev_2',
      title: 'Date night — rooftop dinner',
      date: addDays(2),
      time: '19:00',
      type: CalendarEventType.date,
      note: 'Book the corner table.',
    ),
    CalendarEvent(
      id: 'ev_3',
      title: 'Coffee with the studio team',
      date: addDays(3),
      time: '11:00',
      type: CalendarEventType.mine,
      note: '',
    ),
    CalendarEvent(
      id: 'ev_4',
      title: 'Shona’s physics viva',
      date: addDays(6),
      time: '09:30',
      type: CalendarEventType.partner,
      note: 'Send a good-luck message.',
    ),
    CalendarEvent(
      id: 'ev_5',
      title: 'Pick the trip dates together',
      date: addDays(8),
      time: '20:00',
      type: CalendarEventType.shared,
      note: '',
    ),
    CalendarEvent(
      id: 'ev_6',
      title: 'Movie + dinner',
      date: addDays(11),
      time: '18:30',
      type: CalendarEventType.date,
      note: 'Her pick this time.',
    ),
    CalendarEvent(
      id: 'ev_7',
      title: 'Weekend trip booking',
      date: addDays(-2),
      time: null,
      type: CalendarEventType.shared,
      note: '',
    ),
  ];
}

List<ChatMessage> buildDemoMessages() {
  return <ChatMessage>[
    ChatMessage(
      id: 'msg_1',
      from: 'partner',
      text: 'Good morning! Did you finish the DSA module?',
      at: addMinutesISO(-60 * 5),
      seen: true,
      reaction: null,
    ),
    ChatMessage(
      id: 'msg_2',
      from: 'me',
      text: 'Almost! Two problems left, then graphs are done.',
      at: addMinutesISO(-288),
      seen: true,
      reaction: '💗',
    ),
    ChatMessage(
      id: 'msg_3',
      from: 'partner',
      text: 'You have got this. I will make us chai when you are done.',
      at: addMinutesISO(-270),
      seen: true,
      reaction: null,
    ),
    ChatMessage(
      id: 'msg_4',
      from: 'me',
      text: 'Deal. How was your physics revision?',
      at: addMinutesISO(-258),
      seen: true,
      reaction: null,
    ),
    ChatMessage(
      id: 'msg_5',
      from: 'partner',
      text: 'Surprisingly good! I think I finally understand electromagnetism.',
      at: addMinutesISO(-120),
      seen: true,
      reaction: null,
    ),
    ChatMessage(
      id: 'msg_6',
      from: 'me',
      text: 'Look at you go. So proud of you.',
      at: addMinutesISO(-114),
      seen: true,
      reaction: '💗',
    ),
  ];
}

List<AppNotification> buildDemoNotifications() {
  return <AppNotification>[
    AppNotification(
      id: 'nt_1',
      text: 'Shona completed the goal “Hit 60 kg at the gym”',
      kind: NotificationKind.goal,
      at: addMinutesISO(-120),
      read: false,
      route: '/partner',
    ),
    AppNotification(
      id: 'nt_2',
      text: 'Shona sent you a new challenge in Bet Arena',
      kind: NotificationKind.bet,
      at: addMinutesISO(-300),
      read: false,
      route: '/bet-arena',
    ),
    AppNotification(
      id: 'nt_3',
      text: 'Task deadline approaching: Submit assignment',
      kind: NotificationKind.deadline,
      at: addMinutesISO(-45),
      read: false,
      route: '/tasks',
    ),
    AppNotification(
      id: 'nt_4',
      text: 'Shona sent you a message',
      kind: NotificationKind.message,
      at: addMinutesISO(-120),
      read: true,
      route: '/chat',
    ),
    AppNotification(
      id: 'nt_5',
      text: 'New shared goal: Save for Our First Anniversary',
      kind: NotificationKind.shared,
      at: addMinutesISO(-60 * 50),
      read: true,
      route: '/our-dreams',
    ),
    AppNotification(
      id: 'nt_6',
      text: 'Your challenge “Finish your DSA course this month” was accepted',
      kind: NotificationKind.bet,
      at: addMinutesISO(-60 * 24 * 7),
      read: true,
      route: '/bet-arena',
    ),
    AppNotification(
      id: 'nt_7',
      text: 'You earned the Consistency Champion badge',
      kind: NotificationKind.achievement,
      at: addMinutesISO(-60 * 24 * 3),
      read: true,
      route: '/achievements',
    ),
  ];
}

List<ReviewItem> buildDemoReviews() {
  final String lastWeek = weekStart(-1);
  return <ReviewItem>[
    ReviewItem(
      id: 'rev_partner_1',
      author: 'partner',
      week: lastWeek,
      weekLabel: weekLabel(lastWeek),
      answers: const ReviewAnswers(
        accomplished:
            'Finished my mid-semester exams and finally understood electromagnetism. Also hit my gym goal!',
        challenged: 'Staying calm during the lab records. I left everything to the last minute.',
        proud: 'I asked for help instead of trying to figure everything out alone.',
        improve: 'Start lab records the same day as the lab, not a week later.',
        support: 'A quiet study hour together in the evening would help so much.',
      ),
      shared: true,
      createdAt: addDays(-5),
      reactions: const <ReviewReaction>[ReviewReaction(emoji: '💗', by: 'me')],
      comments: <ReviewComment>[
        ReviewComment(
          id: 'rc_1',
          author: 'me',
          text: 'You are incredible. That lab report week would have broken me.',
          at: addDays(-4),
        ),
      ],
    ),
    ReviewItem(
      id: 'rev_me_1',
      author: 'me',
      week: lastWeek,
      weekLabel: weekLabel(lastWeek),
      answers: const ReviewAnswers(
        accomplished:
            'Shipped two portfolio sections and finished the DP module without skipping a day.',
        challenged: 'I kept comparing my progress to other people on LinkedIn.',
        proud: 'I kept my evening phone curfew for five days straight.',
        improve: 'Protect the first two hours of my morning for the hard work.',
        support: 'Keep sending those little check-in texts. They genuinely help.',
      ),
      shared: true,
      createdAt: addDays(-6),
      reactions: const <ReviewReaction>[ReviewReaction(emoji: '⭐', by: 'partner')],
      comments: <ReviewComment>[
        ReviewComment(
          id: 'rc_2',
          author: 'partner',
          text: 'Your morning hours are yours. I will keep the chai coming.',
          at: addDays(-5),
        ),
      ],
    ),
  ];
}

List<DreamJarItem> buildDemoDreamJar() {
  return <DreamJarItem>[
    DreamJarItem(
      id: 'dj_1',
      text: 'Sunrise picnic at the lake',
      category: DreamJarCategory.date,
      addedBy: 'me',
      at: addDays(-14),
    ),
    DreamJarItem(
      id: 'dj_2',
      text: 'See the northern lights together',
      category: DreamJarCategory.travel,
      addedBy: 'partner',
      at: addDays(-12),
    ),
    DreamJarItem(
      id: 'dj_3',
      text: 'A tiny bakery with our name on it',
      category: DreamJarCategory.dream,
      addedBy: 'me',
      at: addDays(-9),
    ),
    DreamJarItem(
      id: 'dj_4',
      text: 'Rooftop dinner under fairy lights',
      category: DreamJarCategory.date,
      addedBy: 'partner',
      at: addDays(-5),
    ),
    DreamJarItem(
      id: 'dj_5',
      text: 'Learn to dance before our next wedding',
      category: DreamJarCategory.someday,
      addedBy: 'partner',
      at: addDays(-2),
    ),
  ];
}

List<FutureLetter> buildDemoLetters() {
  return <FutureLetter>[
    FutureLetter(
      id: 'lt_1',
      title: 'To us, on our next anniversary',
      body:
          'Hey us. If you are reading this, we made it another year. I hope we are still dancing badly in the kitchen.',
      to: LetterRecipient.us,
      unlockDate: addDays(30),
      author: 'me',
      createdAt: addDays(-3),
      opened: false,
    ),
    FutureLetter(
      id: 'lt_2',
      title: 'For you, on a hard day',
      body:
          'If today is heavy, remember this: you do not have to carry it perfectly. Just tell me, and I will sit with you.',
      to: LetterRecipient.partner,
      unlockDate: addDays(10),
      author: 'me',
      createdAt: addDays(-1),
      opened: false,
    ),
    FutureLetter(
      id: 'lt_3',
      title: 'To my future self',
      body:
          'I hope you kept writing, kept showing up, and kept calling home on Sundays.',
      to: LetterRecipient.myself,
      unlockDate: addDays(-2),
      author: 'me',
      createdAt: addDays(-200),
      opened: true,
    ),
  ];
}

List<PromiseItem> buildDemoPromises() {
  return <PromiseItem>[
    PromiseItem(
      id: 'pr_1',
      text: 'I promise to listen first, then advise.',
      madeBy: 'me',
      at: addDays(-60),
      kept: true,
    ),
    PromiseItem(
      id: 'pr_2',
      text: 'I promise to celebrate your small wins like they are huge.',
      madeBy: 'partner',
      at: addDays(-58),
      kept: true,
    ),
    PromiseItem(
      id: 'pr_3',
      text: 'I promise to make chai whenever you are studying late.',
      madeBy: 'me',
      at: addDays(-21),
      kept: true,
    ),
    PromiseItem(
      id: 'pr_4',
      text: 'I promise we will always eat one meal a day together.',
      madeBy: 'partner',
      at: addDays(-40),
      kept: true,
    ),
    PromiseItem(
      id: 'pr_5',
      text: 'I promise to never go to sleep angry.',
      madeBy: 'me',
      at: addDays(-8),
      kept: false,
    ),
  ];
}

List<MemoryItem> buildDemoMemories() {
  return <MemoryItem>[
    MemoryItem(
      id: 'mem_1',
      title: 'Our first sunset picnic',
      note: 'Blanket, too many sandwiches, and the best sky we had ever seen.',
      date: addDays(-35),
      image: 'assets/images/hero-couple.png',
      createdBy: 'me',
    ),
    MemoryItem(
      id: 'mem_2',
      title: 'Where it all started',
      note: 'Two seats on the rooftop, one shared dream.',
      date: addDays(-420),
      image: 'assets/images/login-sunset.png',
      createdBy: 'partner',
    ),
    MemoryItem(
      id: 'mem_3',
      title: 'They said yes to forever',
      note: 'We promised to grow together, one little step at a time.',
      date: addDays(-140),
      image: 'assets/images/connect-couple.png',
      createdBy: 'me',
    ),
    MemoryItem(
      id: 'mem_4',
      title: 'Under the shooting stars',
      note: 'We stayed until we ran out of wishes.',
      date: addDays(-14),
      image: 'assets/images/dashboard-banner.png',
      createdBy: 'partner',
    ),
  ];
}

AppData createSeedData() {
  return AppData(
    version: stateVersion,
    sessionEmail: null,
    isDemo: true,
    profile: demoProfile,
    partner: demoPartner,
    xp: 1250,
    streak: 7,
    goals: buildDemoGoals(),
    tasks: buildDemoTasks(),
    bets: buildDemoBets(),
    events: buildDemoEvents(),
    messages: buildDemoMessages(),
    notifications: buildDemoNotifications(),
    achievements: _baseAchievements(seeded: true),
    reviews: buildDemoReviews(),
    dreamJar: buildDemoDreamJar(),
    letters: buildDemoLetters(),
    promises: buildDemoPromises(),
    memories: buildDemoMemories(),
    encouragements: <Encouragement>[
      Encouragement(
        id: 'enc_1',
        text: 'You’ve got this — one paper at a time.',
        emoji: '❤️',
        at: addMinutesISO(-60 * 26),
      ),
      Encouragement(
        id: 'enc_2',
        text: 'So proud of how far you’ve come already.',
        emoji: '⭐',
        at: addMinutesISO(-60 * 52),
      ),
    ],
    settings: AppSettings.defaults,
  );
}

AppData createFreshData(UserProfile profile) {
  return AppData(
    version: stateVersion,
    sessionEmail: profile.email,
    isDemo: false,
    profile: profile,
    partner: PartnerState.empty,
    xp: 0,
    streak: 0,
    goals: const <Goal>[],
    tasks: const <TaskItem>[],
    bets: const <BetItem>[],
    events: const <CalendarEvent>[],
    messages: const <ChatMessage>[],
    notifications: <AppNotification>[
      AppNotification(
        id: 'nt_welcome',
        text: 'Welcome to babysteps! Write down your first dream to get started.',
        kind: NotificationKind.goal,
        at: DateTime.now().toIso8601String(),
        read: false,
        route: '/dreams',
      ),
    ],
    achievements: _baseAchievements(seeded: false),
    reviews: const <ReviewItem>[],
    dreamJar: const <DreamJarItem>[],
    letters: const <FutureLetter>[],
    promises: const <PromiseItem>[],
    memories: const <MemoryItem>[],
    encouragements: const <Encouragement>[],
    settings: AppSettings.defaults,
  );
}
