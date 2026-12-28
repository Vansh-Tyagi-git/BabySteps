import 'dart:async';
import 'dart:convert';
import 'dart:math';

import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:babysteps_app/core/models.dart';
import 'package:babysteps_app/core/seed_data.dart';
import 'package:babysteps_app/core/utils.dart';

class AuthResult {
  const AuthResult({required this.ok, this.error, this.goToConnect = false});

  final bool ok;
  final String? error;
  final bool goToConnect;
}

class ToastEvent {
  const ToastEvent(this.message, {this.isSuccess = false, this.celebrate = false});

  final String message;
  final bool isSuccess;
  final bool celebrate;
}

const List<String> _partnerReplies = <String>[
  'That makes my whole day. Tell me everything.',
  'Okay but I am making chai for both of us first.',
  'So proud of you. One little step at a time, right?',
  'Send me a photo when you get a moment. I miss your face.',
  'Deal. And after that, we celebrate properly.',
  'You always know what to say. I love you.',
  'Adding it to our Dream Jar right now.',
  'How about we take a tiny break together after this?',
];

class AppController extends ChangeNotifier {
  AppController() : _state = createSeedData();

  AppData _state;
  bool _hydrated = false;
  bool _typing = false;
  Timer? _replyTimer;
  ToastEvent? _pendingToast;
  int _toastSeq = 0;
  final Random _rng = Random();

  AppData get state => _state;
  bool get hydrated => _hydrated;
  bool get typing => _typing;
  bool get isLoggedIn => _state.sessionEmail != null;
  bool get isPartnerConnected => _state.partner.status == PartnerStatus.connected;
  ToastEvent? get pendingToast => _pendingToast;
  int get toastSeq => _toastSeq;

  int get unreadNotifications =>
      _state.notifications.where((AppNotification n) => !n.read).length;

  int get unreadMessages =>
      _state.messages.where((ChatMessage m) => m.from == 'partner' && !m.seen).length;

  void _emitToast(String message, {bool isSuccess = false, bool celebrate = false}) {
    _pendingToast = ToastEvent(message, isSuccess: isSuccess, celebrate: celebrate);
    _toastSeq += 1;
    notifyListeners();
  }

  Future<void> hydrate() async {
    try {
      final SharedPreferences prefs = await SharedPreferences.getInstance();
      final String? raw = prefs.getString(storageKey);
      if (raw != null && raw.isNotEmpty) {
        final Map<String, dynamic> decoded =
            jsonDecode(raw) as Map<String, dynamic>;
        final AppData parsed = AppData.fromJson(decoded);
        if (parsed.version == stateVersion) {
          _state = parsed;
        }
      }
    } catch (_) {
      // Corrupt or unavailable storage: keep seed data.
    }
    _hydrated = true;
    notifyListeners();
  }

  Future<void> _persist() async {
    try {
      final SharedPreferences prefs = await SharedPreferences.getInstance();
      await prefs.setString(storageKey, jsonEncode(_state.toJson()));
    } catch (_) {
      // Keep running in memory if storage fails.
    }
  }

  AppData _withNotification(
    AppData s, {
    required String text,
    required NotificationKind kind,
    required String route,
  }) {
    final AppNotification n = AppNotification(
      id: uid('nt'),
      text: text,
      kind: kind,
      at: DateTime.now().toIso8601String(),
      read: false,
      route: route,
    );
    final List<AppNotification> list = <AppNotification>[n, ...s.notifications];
    return s.copyWith(notifications: list.take(40).toList());
  }

  void _commit(AppData next, {String? toastMessage, bool isSuccess = false, bool celebrate = false}) {
    _state = next;
    if (toastMessage != null) {
      _pendingToast = ToastEvent(toastMessage, isSuccess: isSuccess, celebrate: celebrate);
      _toastSeq += 1;
    }
    notifyListeners();
    unawaited(_persist());
  }

  // ── Auth ──────────────────────────────────────────────────

  AuthResult login(String rawEmail, String password) {
    final String email = rawEmail.trim().toLowerCase();
    if (email == demoEmail) {
      if (password != demoPassword) {
        return const AuthResult(
          ok: false,
          error: 'That demo password is not right. Use “babysteps”.',
        );
      }
      final AppData base =
          _state.profile.email.toLowerCase() == demoEmail ? _state : createSeedData();
      final AppData next = base.copyWith(sessionEmail: demoEmail, isDemo: true);
      _commit(next);
      return AuthResult(
        ok: true,
        goToConnect: next.partner.status != PartnerStatus.connected,
      );
    }
    if (_state.profile.email.toLowerCase() == email && password.length >= 6) {
      final AppData next = _state.copyWith(sessionEmail: _state.profile.email);
      _commit(next);
      return AuthResult(
        ok: true,
        goToConnect: next.partner.status != PartnerStatus.connected,
      );
    }
    return const AuthResult(
      ok: false,
      error: 'We could not find an account for that email in this demo. Try the demo account or sign up.',
    );
  }

  AuthResult demoLogin() {
    final AppData base =
        _state.profile.email.toLowerCase() == demoEmail ? _state : createSeedData();
    final AppData next = base.copyWith(
      profile: base.profile.copyWith(email: demoEmail),
      sessionEmail: demoEmail,
      isDemo: true,
    );
    _commit(next);
    return AuthResult(
      ok: true,
      goToConnect: next.partner.status != PartnerStatus.connected,
    );
  }

  AuthResult signup(String name, String rawEmail, String password) {
    final String cleanName = name.trim();
    final String email = rawEmail.trim().toLowerCase();
    if (cleanName.isEmpty || !email.contains('@') || password.length < 6) {
      return const AuthResult(
        ok: false,
        error: 'Please enter your name, a valid email, and a 6+ character password.',
      );
    }
    final UserProfile profile = UserProfile(
      name: cleanName,
      email: email,
      avatar: '',
      nickname: cleanName.split(' ').first,
    );
    _commit(createFreshData(profile));
    return const AuthResult(ok: true, goToConnect: true);
  }

  void logout() {
    _replyTimer?.cancel();
    _typing = false;
    _commit(_state.copyWith(sessionEmail: null));
  }

  void resetDemo() {
    final AppData fresh = createSeedData().copyWith(sessionEmail: demoEmail);
    _commit(fresh, toastMessage: 'Demo data restored to its original state.');
  }

  void deleteAccount() {
    final AppData fresh = createSeedData().copyWith(isDemo: _state.isDemo);
    _commit(fresh);
  }

  // ── Profile & Partner ─────────────────────────────────────

  void updateProfile({String? name, String? nickname, String? email}) {
    _commit(
      _state.copyWith(
        profile: _state.profile.copyWith(
          name: name ?? _state.profile.name,
          nickname: nickname ?? _state.profile.nickname,
          email: email ?? _state.profile.email,
        ),
      ),
      toastMessage: 'Profile saved.',
      isSuccess: true,
    );
  }

  void connectPartner(String email, String nickname, PartnerPronouns pronouns) {
    _commit(
      _state.copyWith(
        partner: PartnerState(
          status: PartnerStatus.pending,
          email: email.trim().toLowerCase(),
          nickname: nickname.trim(),
          name: nickname.trim(),
          pronouns: pronouns,
          avatar: '',
          invitedAt: DateTime.now().toIso8601String(),
        ),
      ),
      toastMessage: 'Invitation sent!',
      isSuccess: true,
    );
  }

  void cancelInvite() {
    _commit(_state.copyWith(partner: PartnerState.empty));
  }

  void simulateAcceptInvite() {
    if (_state.partner.status != PartnerStatus.pending) return;
    final List<Goal> seededPartnerGoals = createSeedData()
        .goals
        .where((Goal g) => g.owner == Owner.partner && g.visibility == VisibilityMode.shared)
        .toList();
    final bool hasPartnerGoals = _state.goals.any((Goal g) => g.owner == Owner.partner);
    final List<ChatMessage> msgs = _state.messages.isNotEmpty
        ? _state.messages
        : <ChatMessage>[
            ChatMessage(
              id: uid('msg'),
              from: 'partner',
              text: 'I got your invitation! Of course I said yes. Let us grow together.',
              at: DateTime.now().toIso8601String(),
              seen: false,
              reaction: null,
            ),
          ];
    final PartnerState connectedPartner = demoPartner.copyWith(
      email: _state.partner.email.isNotEmpty ? _state.partner.email : demoPartner.email,
      nickname: _state.partner.nickname.isNotEmpty ? _state.partner.nickname : demoPartner.nickname,
      name: _state.partner.nickname.isNotEmpty ? _state.partner.nickname : demoPartner.name,
      pronouns: _state.partner.pronouns,
      invitedAt: _state.partner.invitedAt,
    );
    _commit(
      _withNotification(
        _state.copyWith(
          partner: connectedPartner,
          isDemo: true,
          goals: hasPartnerGoals ? _state.goals : <Goal>[..._state.goals, ...seededPartnerGoals],
          messages: msgs,
        ),
        text: 'Demo: ${connectedPartner.nickname} accepted your partner invitation',
        kind: NotificationKind.invite,
        route: '/partner',
      ),
      toastMessage: 'Demo state: partner invitation accepted!',
      isSuccess: true,
      celebrate: true,
    );
  }

  void disconnectPartner() {
    _replyTimer?.cancel();
    _typing = false;
    _commit(_state.copyWith(partner: PartnerState.empty), toastMessage: 'Partner disconnected.');
  }

  void updatePartnerNickname(String nickname) {
    final String clean = nickname.trim();
    if (clean.isEmpty) return;
    _commit(
      _state.copyWith(partner: _state.partner.copyWith(nickname: clean, name: clean)),
      toastMessage: 'Nickname updated.',
    );
  }

  void updatePartnerPronouns(PartnerPronouns pronouns) {
    _commit(_state.copyWith(partner: _state.partner.copyWith(pronouns: pronouns)));
  }

  void updateSettings(AppSettings settings) {
    _commit(_state.copyWith(settings: settings));
  }

  // ── Goals ─────────────────────────────────────────────────

  void addGoal({
    required Owner owner,
    required String title,
    required String description,
    required GoalCategory category,
    required String deadline,
    required Priority priority,
    required VisibilityMode visibility,
    required List<String> milestoneTitles,
    String notes = '',
  }) {
    final List<Milestone> milestones = milestoneTitles
        .map((String t) => t.trim())
        .where((String t) => t.isNotEmpty)
        .map((String t) => Milestone(id: uid('ms'), title: t, done: false))
        .toList();
    final Goal goal = Goal(
      id: uid('goal'),
      owner: owner,
      title: title.trim(),
      description: description.trim(),
      category: category,
      deadline: deadline,
      priority: priority,
      visibility: visibility,
      progress: computeGoalProgress(milestones, 0),
      milestones: milestones,
      notes: notes.trim(),
      createdAt: todayISO(),
      updates: const <GoalUpdate>[],
    );
    _commit(
      _state.copyWith(goals: <Goal>[goal, ..._state.goals]),
      toastMessage: owner == Owner.shared
          ? 'Shared goal created for both of you.'
          : 'Dream saved — one step closer.',
      isSuccess: true,
    );
  }

  void deleteGoal(String id) {
    _commit(
      _state.copyWith(
        goals: _state.goals.where((Goal g) => g.id != id).toList(),
      ),
      toastMessage: 'Goal removed.',
    );
  }

  void toggleMilestone(String goalId, String milestoneId) {
    bool checkedNow = false;
    bool completedNow = false;
    final List<Goal> goals = _state.goals.map((Goal g) {
      if (g.id != goalId) return g;
      final List<Milestone> milestones = g.milestones.map((Milestone m) {
        if (m.id != milestoneId) return m;
        checkedNow = !m.done;
        return m.copyWith(done: !m.done);
      }).toList();
      final int progress = computeGoalProgress(milestones, g.progress);
      completedNow = progress >= 100 && g.progress < 100;
      return g.copyWith(milestones: milestones, progress: progress);
    }).toList();
    _commit(
      _state.copyWith(goals: goals),
      toastMessage: checkedNow
          ? (completedNow ? 'Goal complete!' : 'Milestone checked!')
          : null,
      isSuccess: checkedNow,
      celebrate: completedNow,
    );
  }

  void addMilestone(String goalId, String title) {
    final String clean = title.trim();
    if (clean.isEmpty) return;
    final List<Goal> goals = _state.goals.map((Goal g) {
      if (g.id != goalId) return g;
      final List<Milestone> ms = <Milestone>[
        ...g.milestones,
        Milestone(id: uid('ms'), title: clean, done: false),
      ];
      return g.copyWith(milestones: ms, progress: computeGoalProgress(ms, g.progress));
    }).toList();
    _commit(_state.copyWith(goals: goals));
  }

  void removeMilestone(String goalId, String milestoneId) {
    final List<Goal> goals = _state.goals.map((Goal g) {
      if (g.id != goalId) return g;
      final List<Milestone> ms =
          g.milestones.where((Milestone m) => m.id != milestoneId).toList();
      return g.copyWith(milestones: ms, progress: computeGoalProgress(ms, g.progress));
    }).toList();
    _commit(_state.copyWith(goals: goals));
  }

  void setGoalProgress(String goalId, int progress) {
    final int clamped = clampPercent(progress);
    bool completedNow = false;
    final List<Goal> goals = _state.goals.map((Goal g) {
      if (g.id != goalId) return g;
      if (clamped >= 100 && g.progress < 100) completedNow = true;
      return g.copyWith(progress: clamped);
    }).toList();
    _commit(
      _state.copyWith(goals: goals),
      toastMessage: completedNow ? 'Dream completed!' : null,
      isSuccess: completedNow,
      celebrate: completedNow,
    );
  }

  void addGoalUpdate(String goalId, String text, {String author = 'me'}) {
    final String clean = text.trim();
    if (clean.isEmpty) return;
    final GoalUpdate update = GoalUpdate(
      id: uid('gu'),
      author: author,
      text: clean,
      at: DateTime.now().toIso8601String(),
    );
    final List<Goal> goals = _state.goals.map((Goal g) {
      if (g.id != goalId) return g;
      return g.copyWith(updates: <GoalUpdate>[update, ...g.updates]);
    }).toList();
    _commit(
      _state.copyWith(goals: goals),
      toastMessage: author == 'me' ? 'Update shared.' : null,
      isSuccess: true,
    );
  }

  // ── Tasks ─────────────────────────────────────────────────

  void addTask({
    required String title,
    required Priority priority,
    required String dueDate,
    required String category,
    required TaskRecurring recurring,
    String? reminder,
    List<String> subtaskTitles = const <String>[],
  }) {
    final TaskItem task = TaskItem(
      id: uid('task'),
      title: title.trim(),
      priority: priority,
      dueDate: dueDate,
      category: category.trim().isEmpty ? 'Personal' : category.trim(),
      completed: false,
      completedAt: null,
      subtasks: subtaskTitles
          .map((String s) => s.trim())
          .where((String s) => s.isNotEmpty)
          .map((String s) => SubTask(id: uid('st'), title: s, done: false))
          .toList(),
      recurring: recurring,
      reminder: (reminder != null && reminder.trim().isNotEmpty) ? reminder.trim() : null,
    );
    _commit(
      _state.copyWith(tasks: <TaskItem>[task, ..._state.tasks]),
      toastMessage: 'Task added.',
      isSuccess: true,
    );
  }

  void deleteTask(String id) {
    _commit(
      _state.copyWith(
        tasks: _state.tasks.where((TaskItem t) => t.id != id).toList(),
      ),
      toastMessage: 'Task removed.',
    );
  }

  void toggleTask(String id) {
    bool completedNow = false;
    TaskItem? spawned;
    final List<TaskItem> tasks = _state.tasks.map((TaskItem t) {
      if (t.id != id) return t;
      completedNow = !t.completed;
      if (completedNow && t.recurring != TaskRecurring.none) {
        final int days = t.recurring == TaskRecurring.daily ? 1 : 7;
        spawned = t.copyWith(
          id: uid('task'),
          completed: false,
          completedAt: null,
          dueDate: addDays(days),
          subtasks: t.subtasks
              .map((SubTask s) => s.copyWith(id: uid('st'), done: false))
              .toList(),
        );
      }
      return t.copyWith(
        completed: completedNow,
        completedAt: completedNow ? DateTime.now().toIso8601String() : null,
        subtasks: completedNow
            ? t.subtasks.map((SubTask s) => s.copyWith(done: true)).toList()
            : t.subtasks,
      );
    }).toList();
    if (spawned != null) tasks.add(spawned!);
    _commit(
      _state.copyWith(tasks: tasks),
      toastMessage: completedNow ? 'Task done!' : null,
      isSuccess: completedNow,
    );
  }

  void toggleSubtask(String taskId, String subtaskId) {
    final List<TaskItem> tasks = _state.tasks.map((TaskItem t) {
      if (t.id != taskId) return t;
      return t.copyWith(
        subtasks: t.subtasks
            .map((SubTask s) => s.id == subtaskId ? s.copyWith(done: !s.done) : s)
            .toList(),
      );
    }).toList();
    _commit(_state.copyWith(tasks: tasks));
  }

  // ── Bet Arena ─────────────────────────────────────────────

  void addBet({
    required String title,
    required String description,
    required String challenger,
    required String target,
    required String deadline,
    required String reward,
    required bool proofRequired,
    String proofNote = '',
    String notes = '',
  }) {
    final BetItem bet = BetItem(
      id: uid('bet'),
      title: title.trim(),
      description: description.trim(),
      challenger: challenger,
      target: target,
      deadline: deadline,
      reward: reward.trim(),
      proofRequired: proofRequired,
      proofNote: proofNote.trim(),
      proofSubmitted: false,
      notes: notes.trim(),
      status: challenger == target ? BetStatus.active : BetStatus.pending,
      createdAt: todayISO(),
      rewardFulfilled: false,
    );
    _commit(
      _withNotification(
        _state.copyWith(bets: <BetItem>[bet, ..._state.bets]),
        text: target == 'me'
            ? 'New challenge: “${bet.title}”'
            : 'Challenge sent: “${bet.title}”',
        kind: NotificationKind.bet,
        route: '/bet-arena',
      ),
      toastMessage: target == 'me'
          ? 'Challenge created — it is all yours.'
          : 'Challenge sent to your partner.',
      isSuccess: true,
    );
  }

  void betRespond(String id, String action) {
    final BetStatus nextStatus = action == 'accept'
        ? BetStatus.active
        : action == 'decline'
            ? BetStatus.declined
            : BetStatus.negotiating;
    final List<BetItem> bets = _state.bets.map((BetItem b) {
      if (b.id != id || b.status != BetStatus.pending) return b;
      return b.copyWith(status: nextStatus);
    }).toList();
    _commit(
      _withNotification(
        _state.copyWith(bets: bets),
        text: action == 'accept'
            ? 'You accepted the challenge. Game on!'
            : action == 'decline'
                ? 'Challenge declined — no hard feelings.'
                : 'You asked to negotiate the terms.',
        kind: NotificationKind.bet,
        route: '/bet-arena',
      ),
      toastMessage: action == 'accept'
          ? 'Challenge accepted. Let’s go!'
          : action == 'decline'
              ? 'Challenge declined kindly.'
              : 'Negotiation requested.',
      isSuccess: action == 'accept',
      celebrate: action == 'accept',
    );
  }

  void betSubmitDone(String id) {
    bool finished = false;
    final List<BetItem> bets = _state.bets.map((BetItem b) {
      if (b.id != id) return b;
      finished = !b.proofRequired;
      return b.copyWith(
        proofSubmitted: true,
        status: b.proofRequired ? b.status : BetStatus.completed,
      );
    }).toList();
    _commit(
      _state.copyWith(bets: bets),
      toastMessage: finished
          ? 'Challenge complete!'
          : 'Proof submitted for your partner to confirm.',
      isSuccess: true,
      celebrate: finished,
    );
  }

  void betConfirm(String id) {
    final List<BetItem> bets = _state.bets
        .map((BetItem b) => b.id == id ? b.copyWith(status: BetStatus.completed) : b)
        .toList();
    _commit(
      _state.copyWith(bets: bets),
      toastMessage: 'Completion confirmed. Challenge won!',
      isSuccess: true,
      celebrate: true,
    );
  }

  void betFulfill(String id) {
    final List<BetItem> bets = _state.bets
        .map((BetItem b) => b.id == id ? b.copyWith(rewardFulfilled: true) : b)
        .toList();
    _commit(
      _state.copyWith(bets: bets),
      toastMessage: 'Reward marked as fulfilled. Everybody wins.',
      isSuccess: true,
      celebrate: true,
    );
  }

  void betCancel(String id) {
    final List<BetItem> bets = _state.bets
        .map((BetItem b) => b.id == id ? b.copyWith(status: BetStatus.cancelled) : b)
        .toList();
    _commit(_state.copyWith(bets: bets), toastMessage: 'Challenge cancelled.');
  }

  // ── Chat ──────────────────────────────────────────────────

  void markMessagesSeen() {
    if (!_state.messages.any((ChatMessage m) => m.from == 'partner' && !m.seen)) {
      return;
    }
    final List<ChatMessage> updated = _state.messages
        .map((ChatMessage m) => m.from == 'partner' ? m.copyWith(seen: true) : m)
        .toList();
    _commit(_state.copyWith(messages: updated));
  }

  void sendMessage(String text) {
    final String clean = text.trim();
    if (clean.isEmpty) return;
    final ChatMessage msg = ChatMessage(
      id: uid('msg'),
      from: 'me',
      text: clean,
      at: DateTime.now().toIso8601String(),
      seen: false,
      reaction: null,
    );
    _commit(_state.copyWith(messages: <ChatMessage>[..._state.messages, msg]));

    if (!isPartnerConnected) return;
    _typing = true;
    notifyListeners();
    _replyTimer?.cancel();
    _replyTimer = Timer(const Duration(milliseconds: 1400), () {
      _typing = false;
      final String reply = _partnerReplies[_rng.nextInt(_partnerReplies.length)];
      final List<ChatMessage> seen = _state.messages
          .map((ChatMessage m) => m.from == 'me' ? m.copyWith(seen: true) : m)
          .toList();
      seen.add(
        ChatMessage(
          id: uid('msg'),
          from: 'partner',
          text: reply,
          at: DateTime.now().toIso8601String(),
          seen: true,
          reaction: null,
        ),
      );
      _commit(_state.copyWith(messages: seen));
    });
  }

  void reactToMessage(String id, String emoji) {
    final List<ChatMessage> messages = _state.messages.map((ChatMessage m) {
      if (m.id != id) return m;
      return m.copyWith(reaction: m.reaction == emoji ? null : emoji);
    }).toList();
    _commit(_state.copyWith(messages: messages));
  }

  // ── Notifications ─────────────────────────────────────────

  void markNotificationRead(String id) {
    final List<AppNotification> items = _state.notifications
        .map((AppNotification n) => n.id == id ? n.copyWith(read: true) : n)
        .toList();
    _commit(_state.copyWith(notifications: items));
  }

  void markAllNotificationsRead() {
    final List<AppNotification> items =
        _state.notifications.map((AppNotification n) => n.copyWith(read: true)).toList();
    _commit(_state.copyWith(notifications: items), toastMessage: 'All caught up.');
  }

  // ── Encouragements ────────────────────────────────────────

  void sendEncouragement(String text, {String emoji = '❤️'}) {
    final String clean = text.trim();
    if (clean.isEmpty) return;
    final Encouragement item = Encouragement(
      id: uid('enc'),
      text: clean,
      emoji: emoji,
      at: DateTime.now().toIso8601String(),
    );
    _commit(
      _state.copyWith(
        encouragements: <Encouragement>[item, ..._state.encouragements].take(30).toList(),
      ),
      toastMessage: 'Cheer sent!',
      isSuccess: true,
    );
  }

  void showInfo(String message) => _emitToast(message);

  @override
  void dispose() {
    _replyTimer?.cancel();
    super.dispose();
  }
}
