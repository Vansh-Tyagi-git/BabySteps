import 'package:flutter/foundation.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:timezone/data/latest_all.dart' as tz_data;
import 'package:timezone/timezone.dart' as tz;

import 'package:babysteps_app/core/models.dart' hide Priority;
import 'package:babysteps_app/core/utils.dart';

/// Handles local Android notifications, sound/vibration alerts, chat banners,
/// task reminder alarms, and the daily streak reminder — zero Firebase required.
///
/// Safely becomes a no-op on Web and desktop platforms.
class NotificationService {
  NotificationService._();

  static final NotificationService instance = NotificationService._();

  final FlutterLocalNotificationsPlugin _plugin =
      FlutterLocalNotificationsPlugin();
  bool _initialized = false;

  static const int _dailyStreakNotificationId = 900001;

  static const AndroidNotificationDetails _chatChannel =
      AndroidNotificationDetails(
    'babysteps_chat',
    'Chat Messages',
    channelDescription: 'Alerts for incoming messages from your partner.',
    importance: Importance.max,
    priority: Priority.high,
    playSound: true,
    enableVibration: true,
  );

  static const AndroidNotificationDetails _alertsChannel =
      AndroidNotificationDetails(
    'babysteps_alerts',
    'Partner & App Alerts',
    channelDescription: 'Partner invitations, connections, and challenges.',
    importance: Importance.high,
    priority: Priority.high,
    playSound: true,
    enableVibration: true,
  );

  static const AndroidNotificationDetails _remindersChannel =
      AndroidNotificationDetails(
    'babysteps_reminders',
    'Task Reminders & Streak',
    channelDescription: 'Scheduled task alarms and daily streak nudges.',
    importance: Importance.max,
    priority: Priority.high,
    playSound: true,
    enableVibration: true,
  );

  bool get _supported =>
      !kIsWeb && defaultTargetPlatform == TargetPlatform.android;

  Future<void> init() async {
    if (_initialized || !_supported) return;
    try {
      tz_data.initializeTimeZones();
      const AndroidInitializationSettings androidSettings =
          AndroidInitializationSettings('@mipmap/ic_launcher');
      const InitializationSettings settings =
          InitializationSettings(android: androidSettings);
      await _plugin.initialize(settings);

      final AndroidFlutterLocalNotificationsPlugin? androidPlugin = _plugin
          .resolvePlatformSpecificImplementation<
              AndroidFlutterLocalNotificationsPlugin>();
      await androidPlugin?.requestNotificationsPermission();
      _initialized = true;
    } catch (_) {
      // Keep running even if notifications fail to initialize.
    }
  }

  int _idForKey(String key) => key.hashCode & 0x7fffffff;

  /// Parses a task's `dueDate` (`YYYY-MM-DD`) and free-form `reminder` string
  /// (e.g. `"7:00 PM"`, `"7:30am"`, `"19:15"`) into a local [DateTime].
  static DateTime? parseReminderDateTime(String dueDate, String? reminder) {
    if (reminder == null || reminder.trim().isEmpty) return null;
    final DateTime date = parseDate(dueDate);
    final RegExp regex =
        RegExp(r'^\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*$', caseSensitive: false);
    final RegExpMatch? match = regex.firstMatch(reminder.trim());
    if (match == null) return null;

    int hour = int.tryParse(match.group(1) ?? '') ?? -1;
    final int minute = int.tryParse(match.group(2) ?? '0') ?? 0;
    final String? period = match.group(3)?.toLowerCase();

    if (hour < 0 || minute < 0 || minute > 59) return null;
    if (period == 'pm' && hour < 12) hour += 12;
    if (period == 'am' && hour == 12) hour = 0;
    if (hour > 23) return null;

    return DateTime(date.year, date.month, date.day, hour, minute);
  }

  Future<void> showChatNotification({
    required String senderName,
    required String message,
  }) async {
    if (!_supported) return;
    await init();
    try {
      await _plugin.show(
        _idForKey('chat_${DateTime.now().millisecondsSinceEpoch}'),
        senderName.isNotEmpty ? senderName : 'Your partner',
        message,
        const NotificationDetails(android: _chatChannel),
      );
    } catch (_) {}
  }

  Future<void> showAlertNotification({
    required String title,
    required String body,
  }) async {
    if (!_supported) return;
    await init();
    try {
      await _plugin.show(
        _idForKey('alert_${title}_${DateTime.now().millisecondsSinceEpoch}'),
        title,
        body,
        const NotificationDetails(android: _alertsChannel),
      );
    } catch (_) {}
  }

  Future<void> scheduleTaskReminder(TaskItem task) async {
    if (!_supported) return;
    await init();
    final int id = _idForKey('task_${task.id}');
    try {
      await _plugin.cancel(id);
      if (task.completed) return;
      final DateTime? target = parseReminderDateTime(task.dueDate, task.reminder);
      if (target == null || target.isBefore(DateTime.now())) return;

      final tz.TZDateTime scheduled = tz.TZDateTime.from(target, tz.local);
      await _plugin.zonedSchedule(
        id,
        'Reminder: ${task.title}',
        'Time for a little step in ${task.category}.',
        scheduled,
        const NotificationDetails(android: _remindersChannel),
        androidScheduleMode: AndroidScheduleMode.inexactAllowWhileIdle,
        uiLocalNotificationDateInterpretation:
            UILocalNotificationDateInterpretation.absoluteTime,
      );
    } catch (_) {}
  }

  Future<void> cancelTaskReminder(String taskId) async {
    if (!_supported || !_initialized) return;
    try {
      await _plugin.cancel(_idForKey('task_$taskId'));
    } catch (_) {}
  }

  Future<void> syncAllTaskReminders(
    List<TaskItem> tasks, {
    required bool enabled,
  }) async {
    if (!_supported) return;
    await init();
    for (final TaskItem t in tasks) {
      // Only ring local reminders for my own tasks, never my partner's.
      if (enabled && t.owner == Owner.me && !t.completed && t.reminder != null) {
        await scheduleTaskReminder(t);
      } else {
        await cancelTaskReminder(t.id);
      }
    }
  }

  Future<void> setDailyStreakReminder({
    required bool enabled,
    required int streak,
  }) async {
    if (!_supported) return;
    await init();
    try {
      await _plugin.cancel(_dailyStreakNotificationId);
      if (!enabled) return;

      final DateTime now = DateTime.now();
      DateTime next = DateTime(now.year, now.month, now.day, 20, 0);
      if (!next.isAfter(now)) {
        next = next.add(const Duration(days: 1));
      }

      final String body = streak > 0
          ? 'Keep your $streak day streak going — check off one tiny step today!'
          : 'Take one tiny step today to start your streak!';

      await _plugin.zonedSchedule(
        _dailyStreakNotificationId,
        'babysteps. daily check-in',
        body,
        tz.TZDateTime.from(next, tz.local),
        const NotificationDetails(android: _remindersChannel),
        androidScheduleMode: AndroidScheduleMode.inexactAllowWhileIdle,
        uiLocalNotificationDateInterpretation:
            UILocalNotificationDateInterpretation.absoluteTime,
        matchDateTimeComponents: DateTimeComponents.time,
      );
    } catch (_) {}
  }
}
