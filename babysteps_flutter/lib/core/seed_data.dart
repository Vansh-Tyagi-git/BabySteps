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
  avatar: 'assets/images/avatar-shona.webp',
  invitedAt: null,
);

const UserProfile demoProfile = UserProfile(
  name: 'Vansh',
  email: demoEmail,
  avatar: 'assets/images/avatar-vansh.webp',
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
      description:
          'One book a month — fiction, essays and a little philosophy.',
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
      description:
          'Physics, chemistry and lots of late-night revision with chai.',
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
      notes:
          'Final exams start mid-February. Electromagnetism is the tricky bit.',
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
      description:
          'Stronger, not just heavier. Four workouts a week and good food.',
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
      description:
          'A small place with big windows, a reading nook and room for a cat.',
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
      description:
          'A little fund for a weekend away and a dinner we will remember.',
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
      description:
          'A shared three-year vision for work, city and the life we want.',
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
      description:
          'Lights out, phone away. Let us see if you can last seven nights.',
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
  ];
}

AppData createSeedData() {
  return AppData(
    version: stateVersion,
    sessionEmail: null,
    isDemo: true,
    profile: demoProfile,
    partner: demoPartner,
    streak: 7,
    goals: buildDemoGoals(),
    tasks: buildDemoTasks(),
    bets: buildDemoBets(),
    messages: buildDemoMessages(),
    notifications: buildDemoNotifications(),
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
    streak: 0,
    goals: const <Goal>[],
    tasks: const <TaskItem>[],
    bets: const <BetItem>[],
    messages: const <ChatMessage>[],
    notifications: <AppNotification>[
      AppNotification(
        id: 'nt_welcome',
        text:
            'Welcome to babysteps! Write down your first dream to get started.',
        kind: NotificationKind.goal,
        at: DateTime.now().toIso8601String(),
        read: false,
        route: '/dreams',
      ),
    ],
    encouragements: const <Encouragement>[],
    settings: AppSettings.defaults,
  );
}
