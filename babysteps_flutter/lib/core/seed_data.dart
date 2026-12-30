import 'package:babysteps_app/core/models.dart';

const String storageKey = 'babysteps:flutter:v2';
const int stateVersion = 2;

AppData createEmptyState() {
  return const AppData(
    version: stateVersion,
    sessionEmail: null,
    profile: UserProfile(name: '', email: '', avatar: '', nickname: ''),
    partner: PartnerState.empty,
    streak: 0,
    goals: <Goal>[],
    tasks: <TaskItem>[],
    bets: <BetItem>[],
    messages: <ChatMessage>[],
    notifications: <AppNotification>[],
    encouragements: <Encouragement>[],
    settings: AppSettings.defaults,
  );
}

AppData createFreshData(UserProfile profile) {
  return AppData(
    version: stateVersion,
    sessionEmail: profile.email,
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
        text: 'Welcome to babysteps.! Write down your first dream to get started.',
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
