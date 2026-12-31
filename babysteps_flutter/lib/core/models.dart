import 'package:material_ui/material_ui.dart';
import 'package:babysteps_app/core/theme.dart';

enum Owner { me, partner, shared }

enum PartnerPronouns { none, sheHer, heHim, theyThem }

enum Priority { low, medium, high }

enum VisibilityMode { private, shared }

enum GoalCategory {
  education,
  career,
  fitness,
  finance,
  travel,
  personal,
  relationships,
  hobbies,
  custom,
}

enum TaskRecurring { none, daily, weekly }

enum BetStatus { pending, active, completed, declined, negotiating, cancelled }

enum NotificationKind { goal, invite, message, deadline, bet, shared }

enum PartnerStatus { none, pending, connected }

class CategoryMeta {
  const CategoryMeta({
    required this.label,
    required this.icon,
    required this.bg,
    required this.fg,
  });

  final String label;
  final IconData icon;
  final Color bg;
  final Color fg;
}

const Map<GoalCategory, CategoryMeta> categoryMetaMap = <GoalCategory, CategoryMeta>{
  GoalCategory.education: CategoryMeta(
    label: 'Education',
    icon: Icons.school_rounded,
    bg: AppColors.lavSoft,
    fg: AppColors.purple,
  ),
  GoalCategory.career: CategoryMeta(
    label: 'Career',
    icon: Icons.work_rounded,
    bg: Color(0xFFE8F0FF),
    fg: Color(0xFF3D5FA8),
  ),
  GoalCategory.fitness: CategoryMeta(
    label: 'Fitness',
    icon: Icons.fitness_center_rounded,
    bg: AppColors.usSoft,
    fg: AppColors.usDeep,
  ),
  GoalCategory.finance: CategoryMeta(
    label: 'Finance',
    icon: Icons.savings_rounded,
    bg: AppColors.mineSoft,
    fg: AppColors.mineDeep,
  ),
  GoalCategory.travel: CategoryMeta(
    label: 'Travel',
    icon: Icons.flight_rounded,
    bg: Color(0xFFE3F4FB),
    fg: Color(0xFF26718F),
  ),
  GoalCategory.personal: CategoryMeta(
    label: 'Personal growth',
    icon: Icons.auto_awesome_rounded,
    bg: AppColors.herSoft,
    fg: AppColors.herDeep,
  ),
  GoalCategory.relationships: CategoryMeta(
    label: 'Relationships',
    icon: Icons.favorite_rounded,
    bg: AppColors.herSoft,
    fg: AppColors.herDeep,
  ),
  GoalCategory.hobbies: CategoryMeta(
    label: 'Hobbies',
    icon: Icons.palette_rounded,
    bg: Color(0xFFF4ECDD),
    fg: Color(0xFF8A5A1D),
  ),
  GoalCategory.custom: CategoryMeta(
    label: 'Custom',
    icon: Icons.track_changes_rounded,
    bg: AppColors.lavSoft,
    fg: AppColors.purple,
  ),
};

T _enumByName<T extends Enum>(List<T> values, String? name, T fallback) {
  if (name == null) return fallback;
  for (final T v in values) {
    if (v.name == name) return v;
  }
  return fallback;
}

class Milestone {
  const Milestone({required this.id, required this.title, required this.done});

  final String id;
  final String title;
  final bool done;

  Milestone copyWith({String? id, String? title, bool? done}) => Milestone(
        id: id ?? this.id,
        title: title ?? this.title,
        done: done ?? this.done,
      );

  Map<String, dynamic> toJson() => <String, dynamic>{
        'id': id,
        'title': title,
        'done': done,
      };

  factory Milestone.fromJson(Map<String, dynamic> json) => Milestone(
        id: json['id'] as String? ?? '',
        title: json['title'] as String? ?? '',
        done: json['done'] as bool? ?? false,
      );
}

class GoalUpdate {
  const GoalUpdate({
    required this.id,
    required this.author,
    required this.text,
    required this.at,
  });

  final String id;
  final String author; // 'me' | 'partner'
  final String text;
  final String at;

  Map<String, dynamic> toJson() => <String, dynamic>{
        'id': id,
        'author': author,
        'text': text,
        'at': at,
      };

  factory GoalUpdate.fromJson(Map<String, dynamic> json) => GoalUpdate(
        id: json['id'] as String? ?? '',
        author: json['author'] as String? ?? 'me',
        text: json['text'] as String? ?? '',
        at: json['at'] as String? ?? DateTime.now().toUtc().toIso8601String(),
      );
}

class Goal {
  const Goal({
    required this.id,
    required this.owner,
    required this.title,
    required this.description,
    required this.category,
    required this.deadline,
    required this.priority,
    required this.visibility,
    required this.progress,
    required this.milestones,
    required this.notes,
    required this.createdAt,
    required this.updates,
  });

  final String id;
  final Owner owner;
  final String title;
  final String description;
  final GoalCategory category;
  final String deadline;
  final Priority priority;
  final VisibilityMode visibility;
  final int progress;
  final List<Milestone> milestones;
  final String notes;
  final String createdAt;
  final List<GoalUpdate> updates;

  Goal copyWith({
    Owner? owner,
    String? title,
    String? description,
    GoalCategory? category,
    String? deadline,
    Priority? priority,
    VisibilityMode? visibility,
    int? progress,
    List<Milestone>? milestones,
    String? notes,
    String? createdAt,
    List<GoalUpdate>? updates,
  }) =>
      Goal(
        id: id,
        owner: owner ?? this.owner,
        title: title ?? this.title,
        description: description ?? this.description,
        category: category ?? this.category,
        deadline: deadline ?? this.deadline,
        priority: priority ?? this.priority,
        visibility: visibility ?? this.visibility,
        progress: progress ?? this.progress,
        milestones: milestones ?? this.milestones,
        notes: notes ?? this.notes,
        createdAt: createdAt ?? this.createdAt,
        updates: updates ?? this.updates,
      );

  Map<String, dynamic> toJson() => <String, dynamic>{
        'id': id,
        'owner': owner.name,
        'title': title,
        'description': description,
        'category': category.name,
        'deadline': deadline,
        'priority': priority.name,
        'visibility': visibility.name,
        'progress': progress,
        'milestones': milestones.map((Milestone m) => m.toJson()).toList(),
        'notes': notes,
        'createdAt': createdAt,
        'updates': updates.map((GoalUpdate u) => u.toJson()).toList(),
      };

  factory Goal.fromJson(Map<String, dynamic> json) => Goal(
        id: json['id'] as String? ?? '',
        owner: _enumByName(Owner.values, json['owner'] as String?, Owner.me),
        title: json['title'] as String? ?? '',
        description: json['description'] as String? ?? '',
        category: _enumByName(
            GoalCategory.values, json['category'] as String?, GoalCategory.personal),
        deadline: json['deadline'] as String? ?? '',
        priority:
            _enumByName(Priority.values, json['priority'] as String?, Priority.medium),
        visibility: _enumByName(
            VisibilityMode.values, json['visibility'] as String?, VisibilityMode.private),
        progress: (json['progress'] as num?)?.round() ?? 0,
        milestones: (json['milestones'] as List<dynamic>? ?? <dynamic>[])
            .map((dynamic e) => Milestone.fromJson(e as Map<String, dynamic>))
            .toList(),
        notes: json['notes'] as String? ?? '',
        createdAt: json['createdAt'] as String? ?? '',
        updates: (json['updates'] as List<dynamic>? ?? <dynamic>[])
            .map((dynamic e) => GoalUpdate.fromJson(e as Map<String, dynamic>))
            .toList(),
      );
}

class SubTask {
  const SubTask({required this.id, required this.title, required this.done});

  final String id;
  final String title;
  final bool done;

  SubTask copyWith({String? id, String? title, bool? done}) => SubTask(
        id: id ?? this.id,
        title: title ?? this.title,
        done: done ?? this.done,
      );

  Map<String, dynamic> toJson() => <String, dynamic>{
        'id': id,
        'title': title,
        'done': done,
      };

  factory SubTask.fromJson(Map<String, dynamic> json) => SubTask(
        id: json['id'] as String? ?? '',
        title: json['title'] as String? ?? '',
        done: json['done'] as bool? ?? false,
      );
}

class TaskItem {
  const TaskItem({
    required this.id,
    this.owner = Owner.me,
    required this.title,
    required this.priority,
    required this.dueDate,
    required this.category,
    required this.completed,
    required this.completedAt,
    required this.subtasks,
    required this.recurring,
    required this.reminder,
  });

  final String id;
  final Owner owner;
  final String title;
  final Priority priority;
  final String dueDate;
  final String category;
  final bool completed;
  final String? completedAt;
  final List<SubTask> subtasks;
  final TaskRecurring recurring;
  final String? reminder;

  TaskItem copyWith({
    String? id,
    Owner? owner,
    String? title,
    Priority? priority,
    String? dueDate,
    String? category,
    bool? completed,
    Object? completedAt = _sentinel,
    List<SubTask>? subtasks,
    TaskRecurring? recurring,
    Object? reminder = _sentinel,
  }) =>
      TaskItem(
        id: id ?? this.id,
        owner: owner ?? this.owner,
        title: title ?? this.title,
        priority: priority ?? this.priority,
        dueDate: dueDate ?? this.dueDate,
        category: category ?? this.category,
        completed: completed ?? this.completed,
        completedAt:
            completedAt == _sentinel ? this.completedAt : completedAt as String?,
        subtasks: subtasks ?? this.subtasks,
        recurring: recurring ?? this.recurring,
        reminder: reminder == _sentinel ? this.reminder : reminder as String?,
      );

  Map<String, dynamic> toJson() => <String, dynamic>{
        'id': id,
        'owner': owner.name,
        'title': title,
        'priority': priority.name,
        'dueDate': dueDate,
        'category': category,
        'completed': completed,
        'completedAt': completedAt,
        'subtasks': subtasks.map((SubTask s) => s.toJson()).toList(),
        'recurring': recurring.name,
        'reminder': reminder,
      };

  factory TaskItem.fromJson(Map<String, dynamic> json) => TaskItem(
        id: json['id'] as String? ?? '',
        owner: _enumByName(Owner.values, json['owner'] as String?, Owner.me),
        title: json['title'] as String? ?? '',
        priority:
            _enumByName(Priority.values, json['priority'] as String?, Priority.medium),
        dueDate: json['dueDate'] as String? ?? '',
        category: json['category'] as String? ?? 'Personal',
        completed: json['completed'] as bool? ?? false,
        completedAt: json['completedAt'] as String?,
        subtasks: (json['subtasks'] as List<dynamic>? ?? <dynamic>[])
            .map((dynamic e) => SubTask.fromJson(e as Map<String, dynamic>))
            .toList(),
        recurring: _enumByName(
            TaskRecurring.values, json['recurring'] as String?, TaskRecurring.none),
        reminder: json['reminder'] as String?,
      );
}

const Object _sentinel = Object();

class BetItem {
  const BetItem({
    required this.id,
    required this.title,
    required this.description,
    required this.challenger,
    required this.target,
    required this.deadline,
    required this.reward,
    required this.proofRequired,
    required this.proofNote,
    required this.proofSubmitted,
    required this.notes,
    required this.status,
    required this.createdAt,
    required this.rewardFulfilled,
  });

  final String id;
  final String title;
  final String description;
  final String challenger; // 'me' | 'partner'
  final String target; // 'me' | 'partner'
  final String deadline;
  final String reward;
  final bool proofRequired;
  final String proofNote;
  final bool proofSubmitted;
  final String notes;
  final BetStatus status;
  final String createdAt;
  final bool rewardFulfilled;

  BetItem copyWith({
    BetStatus? status,
    bool? proofSubmitted,
    bool? rewardFulfilled,
  }) =>
      BetItem(
        id: id,
        title: title,
        description: description,
        challenger: challenger,
        target: target,
        deadline: deadline,
        reward: reward,
        proofRequired: proofRequired,
        proofNote: proofNote,
        proofSubmitted: proofSubmitted ?? this.proofSubmitted,
        notes: notes,
        status: status ?? this.status,
        createdAt: createdAt,
        rewardFulfilled: rewardFulfilled ?? this.rewardFulfilled,
      );

  Map<String, dynamic> toJson() => <String, dynamic>{
        'id': id,
        'title': title,
        'description': description,
        'challenger': challenger,
        'target': target,
        'deadline': deadline,
        'reward': reward,
        'proofRequired': proofRequired,
        'proofNote': proofNote,
        'proofSubmitted': proofSubmitted,
        'notes': notes,
        'status': status.name,
        'createdAt': createdAt,
        'rewardFulfilled': rewardFulfilled,
      };

  factory BetItem.fromJson(Map<String, dynamic> json) => BetItem(
        id: json['id'] as String? ?? '',
        title: json['title'] as String? ?? '',
        description: json['description'] as String? ?? '',
        challenger: json['challenger'] as String? ?? 'partner',
        target: json['target'] as String? ?? 'me',
        deadline: json['deadline'] as String? ?? '',
        reward: json['reward'] as String? ?? '',
        proofRequired: json['proofRequired'] as bool? ?? false,
        proofNote: json['proofNote'] as String? ?? '',
        proofSubmitted: json['proofSubmitted'] as bool? ?? false,
        notes: json['notes'] as String? ?? '',
        status: _enumByName(BetStatus.values, json['status'] as String?, BetStatus.pending),
        createdAt: json['createdAt'] as String? ?? '',
        rewardFulfilled: json['rewardFulfilled'] as bool? ?? false,
      );
}

class ChatMessage {
  const ChatMessage({
    required this.id,
    required this.from,
    required this.text,
    required this.at,
    required this.seen,
    required this.reaction,
  });

  final String id;
  final String from; // 'me' | 'partner'
  final String text;
  final String at;
  final bool seen;
  final String? reaction;

  ChatMessage copyWith({
    String? at,
    bool? seen,
    Object? reaction = _sentinel,
  }) =>
      ChatMessage(
        id: id,
        from: from,
        text: text,
        at: at ?? this.at,
        seen: seen ?? this.seen,
        reaction: reaction == _sentinel ? this.reaction : reaction as String?,
      );

  Map<String, dynamic> toJson() => <String, dynamic>{
        'id': id,
        'from': from,
        'text': text,
        'at': at,
        'seen': seen,
        'reaction': reaction,
      };

  factory ChatMessage.fromJson(Map<String, dynamic> json) => ChatMessage(
        id: json['id'] as String? ?? '',
        from: json['from'] as String? ?? 'me',
        text: json['text'] as String? ?? '',
        at: json['at'] as String? ?? DateTime.now().toUtc().toIso8601String(),
        seen: json['seen'] as bool? ?? false,
        reaction: json['reaction'] as String?,
      );
}

class AppNotification {
  const AppNotification({
    required this.id,
    required this.text,
    required this.kind,
    required this.at,
    required this.read,
    required this.route,
  });

  final String id;
  final String text;
  final NotificationKind kind;
  final String at;
  final bool read;
  final String route;

  AppNotification copyWith({bool? read}) => AppNotification(
        id: id,
        text: text,
        kind: kind,
        at: at,
        read: read ?? this.read,
        route: route,
      );

  Map<String, dynamic> toJson() => <String, dynamic>{
        'id': id,
        'text': text,
        'kind': kind.name,
        'at': at,
        'read': read,
        'route': route,
      };

  factory AppNotification.fromJson(Map<String, dynamic> json) => AppNotification(
        id: json['id'] as String? ?? '',
        text: json['text'] as String? ?? '',
        kind: _enumByName(
            NotificationKind.values, json['kind'] as String?, NotificationKind.goal),
        at: json['at'] as String? ?? DateTime.now().toUtc().toIso8601String(),
        read: json['read'] as bool? ?? false,
        route: json['route'] as String? ?? '/dashboard',
      );
}

class Encouragement {
  const Encouragement({
    required this.id,
    required this.text,
    required this.emoji,
    required this.at,
  });

  final String id;
  final String text;
  final String emoji;
  final String at;

  Map<String, dynamic> toJson() => <String, dynamic>{
        'id': id,
        'text': text,
        'emoji': emoji,
        'at': at,
      };

  factory Encouragement.fromJson(Map<String, dynamic> json) => Encouragement(
        id: json['id'] as String? ?? '',
        text: json['text'] as String? ?? '',
        emoji: json['emoji'] as String? ?? '❤️',
        at: json['at'] as String? ?? DateTime.now().toUtc().toIso8601String(),
      );
}

class UserProfile {
  const UserProfile({
    required this.name,
    required this.email,
    required this.avatar,
    required this.nickname,
  });

  final String name;
  final String email;
  final String avatar;
  final String nickname;

  UserProfile copyWith({
    String? name,
    String? email,
    String? avatar,
    String? nickname,
  }) =>
      UserProfile(
        name: name ?? this.name,
        email: email ?? this.email,
        avatar: avatar ?? this.avatar,
        nickname: nickname ?? this.nickname,
      );

  Map<String, dynamic> toJson() => <String, dynamic>{
        'name': name,
        'email': email,
        'avatar': avatar,
        'nickname': nickname,
      };

  factory UserProfile.fromJson(Map<String, dynamic> json) => UserProfile(
        name: json['name'] as String? ?? '',
        email: json['email'] as String? ?? '',
        avatar: json['avatar'] as String? ?? '',
        nickname: json['nickname'] as String? ?? '',
      );
}

class PartnerState {
  const PartnerState({
    required this.status,
    required this.email,
    required this.nickname,
    required this.name,
    required this.pronouns,
    required this.avatar,
    required this.invitedAt,
  });

  final PartnerStatus status;
  final String email;
  final String nickname;
  final String name;
  final PartnerPronouns pronouns;
  final String avatar;
  final String? invitedAt;

  static const PartnerState empty = PartnerState(
    status: PartnerStatus.none,
    email: '',
    nickname: '',
    name: '',
    pronouns: PartnerPronouns.none,
    avatar: '',
    invitedAt: null,
  );

  PartnerState copyWith({
    PartnerStatus? status,
    String? email,
    String? nickname,
    String? name,
    PartnerPronouns? pronouns,
    String? avatar,
    Object? invitedAt = _sentinel,
  }) =>
      PartnerState(
        status: status ?? this.status,
        email: email ?? this.email,
        nickname: nickname ?? this.nickname,
        name: name ?? this.name,
        pronouns: pronouns ?? this.pronouns,
        avatar: avatar ?? this.avatar,
        invitedAt:
            invitedAt == _sentinel ? this.invitedAt : invitedAt as String?,
      );

  Map<String, dynamic> toJson() => <String, dynamic>{
        'status': status.name,
        'email': email,
        'nickname': nickname,
        'name': name,
        'pronouns': pronouns.name,
        'avatar': avatar,
        'invitedAt': invitedAt,
      };

  factory PartnerState.fromJson(Map<String, dynamic> json) => PartnerState(
        status: _enumByName(
            PartnerStatus.values, json['status'] as String?, PartnerStatus.none),
        email: json['email'] as String? ?? '',
        nickname: json['nickname'] as String? ?? '',
        name: json['name'] as String? ?? '',
        pronouns: _enumByName(PartnerPronouns.values, json['pronouns'] as String?,
            PartnerPronouns.none),
        avatar: json['avatar'] as String? ?? '',
        invitedAt: json['invitedAt'] as String?,
      );
}

class AppSettings {
  const AppSettings({
    required this.defaultVisibility,
    required this.shareGoals,
    required this.shareProgress,
    required this.shareTasks,
    required this.emailNotifications,
    required this.inAppNotifications,
    required this.reminders,
  });

  final VisibilityMode defaultVisibility;
  final bool shareGoals;
  final bool shareProgress;
  final bool shareTasks;
  final bool emailNotifications;
  final bool inAppNotifications;
  final bool reminders;

  static const AppSettings defaults = AppSettings(
    defaultVisibility: VisibilityMode.private,
    shareGoals: true,
    shareProgress: true,
    shareTasks: false,
    emailNotifications: true,
    inAppNotifications: true,
    reminders: true,
  );

  AppSettings copyWith({
    VisibilityMode? defaultVisibility,
    bool? shareGoals,
    bool? shareProgress,
    bool? shareTasks,
    bool? emailNotifications,
    bool? inAppNotifications,
    bool? reminders,
  }) =>
      AppSettings(
        defaultVisibility: defaultVisibility ?? this.defaultVisibility,
        shareGoals: shareGoals ?? this.shareGoals,
        shareProgress: shareProgress ?? this.shareProgress,
        shareTasks: shareTasks ?? this.shareTasks,
        emailNotifications: emailNotifications ?? this.emailNotifications,
        inAppNotifications: inAppNotifications ?? this.inAppNotifications,
        reminders: reminders ?? this.reminders,
      );

  Map<String, dynamic> toJson() => <String, dynamic>{
        'defaultVisibility': defaultVisibility.name,
        'shareGoals': shareGoals,
        'shareProgress': shareProgress,
        'shareTasks': shareTasks,
        'emailNotifications': emailNotifications,
        'inAppNotifications': inAppNotifications,
        'reminders': reminders,
      };

  factory AppSettings.fromJson(Map<String, dynamic> json) => AppSettings(
        defaultVisibility: _enumByName(VisibilityMode.values,
            json['defaultVisibility'] as String?, VisibilityMode.private),
        shareGoals: json['shareGoals'] as bool? ?? true,
        shareProgress: json['shareProgress'] as bool? ?? true,
        shareTasks: json['shareTasks'] as bool? ?? false,
        emailNotifications: json['emailNotifications'] as bool? ?? true,
        inAppNotifications: json['inAppNotifications'] as bool? ?? true,
        reminders: json['reminders'] as bool? ?? true,
      );
}

class AppData {
  const AppData({
    required this.version,
    required this.sessionEmail,
    required this.profile,
    required this.partner,
    required this.streak,
    required this.goals,
    required this.tasks,
    required this.bets,
    required this.messages,
    required this.notifications,
    required this.encouragements,
    required this.settings,
  });

  final int version;
  final String? sessionEmail;
  final UserProfile profile;
  final PartnerState partner;
  final int streak;
  final List<Goal> goals;
  final List<TaskItem> tasks;
  final List<BetItem> bets;
  final List<ChatMessage> messages;
  final List<AppNotification> notifications;
  final List<Encouragement> encouragements;
  final AppSettings settings;

  AppData copyWith({
    Object? sessionEmail = _sentinel,
    UserProfile? profile,
    PartnerState? partner,
    int? streak,
    List<Goal>? goals,
    List<TaskItem>? tasks,
    List<BetItem>? bets,
    List<ChatMessage>? messages,
    List<AppNotification>? notifications,
    List<Encouragement>? encouragements,
    AppSettings? settings,
  }) =>
      AppData(
        version: version,
        sessionEmail:
            sessionEmail == _sentinel ? this.sessionEmail : sessionEmail as String?,
        profile: profile ?? this.profile,
        partner: partner ?? this.partner,
        streak: streak ?? this.streak,
        goals: goals ?? this.goals,
        tasks: tasks ?? this.tasks,
        bets: bets ?? this.bets,
        messages: messages ?? this.messages,
        notifications: notifications ?? this.notifications,
        encouragements: encouragements ?? this.encouragements,
        settings: settings ?? this.settings,
      );

  Map<String, dynamic> toJson() => <String, dynamic>{
        'version': version,
        'sessionEmail': sessionEmail,
        'profile': profile.toJson(),
        'partner': partner.toJson(),
        'streak': streak,
        'goals': goals.map((Goal g) => g.toJson()).toList(),
        'tasks': tasks.map((TaskItem t) => t.toJson()).toList(),
        'bets': bets.map((BetItem b) => b.toJson()).toList(),
        'messages': messages.map((ChatMessage m) => m.toJson()).toList(),
        'notifications': notifications.map((AppNotification n) => n.toJson()).toList(),
        'encouragements': encouragements.map((Encouragement e) => e.toJson()).toList(),
        'settings': settings.toJson(),
      };

  factory AppData.fromJson(Map<String, dynamic> json) => AppData(
        version: (json['version'] as num?)?.round() ?? 1,
        sessionEmail: json['sessionEmail'] as String?,
        profile: UserProfile.fromJson(
            json['profile'] as Map<String, dynamic>? ?? <String, dynamic>{}),
        partner: PartnerState.fromJson(
            json['partner'] as Map<String, dynamic>? ?? <String, dynamic>{}),
        streak: (json['streak'] as num?)?.round() ?? 0,
        goals: (json['goals'] as List<dynamic>? ?? <dynamic>[])
            .map((dynamic e) => Goal.fromJson(e as Map<String, dynamic>))
            .toList(),
        tasks: (json['tasks'] as List<dynamic>? ?? <dynamic>[])
            .map((dynamic e) => TaskItem.fromJson(e as Map<String, dynamic>))
            .toList(),
        bets: (json['bets'] as List<dynamic>? ?? <dynamic>[])
            .map((dynamic e) => BetItem.fromJson(e as Map<String, dynamic>))
            .toList(),
        messages: (json['messages'] as List<dynamic>? ?? <dynamic>[])
            .map((dynamic e) => ChatMessage.fromJson(e as Map<String, dynamic>))
            .toList(),
        notifications: (json['notifications'] as List<dynamic>? ?? <dynamic>[])
            .map((dynamic e) => AppNotification.fromJson(e as Map<String, dynamic>))
            .toList(),
        encouragements: (json['encouragements'] as List<dynamic>? ?? <dynamic>[])
            .map((dynamic e) => Encouragement.fromJson(e as Map<String, dynamic>))
            .toList(),
        settings: AppSettings.fromJson(
            json['settings'] as Map<String, dynamic>? ?? <String, dynamic>{}),
      );
}
