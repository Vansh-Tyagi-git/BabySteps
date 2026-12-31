import 'package:flutter_test/flutter_test.dart';

import 'package:babysteps_app/services/notification_service.dart';

void main() {
  group('NotificationService.parseReminderDateTime', () {
    test('parses 12-hour PM time with space', () {
      final DateTime? dt =
          NotificationService.parseReminderDateTime('2026-12-31', '7:00 PM');
      expect(dt, DateTime(2026, 12, 31, 19, 0));
    });

    test('parses 12-hour AM time without space', () {
      final DateTime? dt =
          NotificationService.parseReminderDateTime('2026-12-31', '7:30am');
      expect(dt, DateTime(2026, 12, 31, 7, 30));
    });

    test('parses 12:00 AM and 12:00 PM edge cases', () {
      expect(
        NotificationService.parseReminderDateTime('2026-12-31', '12:00 AM'),
        DateTime(2026, 12, 31, 0, 0),
      );
      expect(
        NotificationService.parseReminderDateTime('2026-12-31', '12:15 pm'),
        DateTime(2026, 12, 31, 12, 15),
      );
    });

    test('parses 24-hour time', () {
      final DateTime? dt =
          NotificationService.parseReminderDateTime('2026-12-31', '19:15');
      expect(dt, DateTime(2026, 12, 31, 19, 15));
    });

    test('parses hour-only reminder with period', () {
      final DateTime? dt =
          NotificationService.parseReminderDateTime('2026-12-31', '8 pm');
      expect(dt, DateTime(2026, 12, 31, 20, 0));
    });

    test('returns null for empty, null, or invalid strings', () {
      expect(NotificationService.parseReminderDateTime('2026-12-31', null), isNull);
      expect(NotificationService.parseReminderDateTime('2026-12-31', ''), isNull);
      expect(NotificationService.parseReminderDateTime('2026-12-31', '   '), isNull);
      expect(NotificationService.parseReminderDateTime('2026-12-31', 'invalid'), isNull);
      expect(NotificationService.parseReminderDateTime('2026-12-31', '25:00'), isNull);
      expect(NotificationService.parseReminderDateTime('2026-12-31', '9:99 AM'), isNull);
    });
  });
}
