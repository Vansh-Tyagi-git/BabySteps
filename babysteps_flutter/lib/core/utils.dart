import 'dart:math';

import 'package:babysteps_app/core/models.dart';

final Random _rng = Random();

String uid([String prefix = 'id']) {
  const String chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  final String rand = List<String>.generate(
    7,
    (_) => chars[_rng.nextInt(chars.length)],
  ).join();
  final String ts = DateTime.now().millisecondsSinceEpoch.toRadixString(36);
  final String tail = ts.length > 4 ? ts.substring(ts.length - 4) : ts;
  return '${prefix}_$rand$tail';
}

int clampPercent(num value) => value.round().clamp(0, 100);

DateTime parseDate(String value) {
  final String datePart = value.split('T').first;
  final List<String> parts = datePart.split('-');
  if (parts.length == 3) {
    final int y = int.tryParse(parts[0]) ?? DateTime.now().year;
    final int m = int.tryParse(parts[1]) ?? 1;
    final int d = int.tryParse(parts[2]) ?? 1;
    return DateTime(y, m, d);
  }
  return DateTime.tryParse(value) ?? DateTime.now();
}

String isoDate(DateTime d) {
  final String mm = d.month.toString().padLeft(2, '0');
  final String dd = d.day.toString().padLeft(2, '0');
  return '${d.year}-$mm-$dd';
}

String todayISO() => isoDate(DateTime.now());

String addDays(int days, [DateTime? from]) {
  final DateTime base = from ?? DateTime.now();
  return isoDate(DateTime(base.year, base.month, base.day + days));
}

String addMinutesISO(int minutes, [DateTime? from]) {
  final DateTime base = from ?? DateTime.now();
  return base.add(Duration(minutes: minutes)).toIso8601String();
}

int daysUntil(String date) {
  final DateTime target = parseDate(date);
  final DateTime now = parseDate(todayISO());
  return target.difference(now).inDays;
}

const List<String> _monthsShort = <String>[
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const List<String> _monthsLong = <String>[
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

String formatDate(String date, {bool includeYear = true}) {
  final DateTime d = parseDate(date);
  final String month = _monthsShort[d.month - 1];
  return includeYear ? '$month ${d.day}, ${d.year}' : '$month ${d.day}';
}

String formatMonthYear(DateTime d) => '${_monthsLong[d.month - 1]} ${d.year}';

String formatDue(String date) {
  final int diff = daysUntil(date);
  if (diff == 0) return 'Due today';
  if (diff == 1) return 'Due tomorrow';
  if (diff == -1) return 'Due yesterday';
  return 'Due: ${formatDate(date)}';
}

String formatTime(String iso) {
  final DateTime d = DateTime.tryParse(iso)?.toLocal() ?? DateTime.now();
  final int hour12 = d.hour % 12 == 0 ? 12 : d.hour % 12;
  final String min = d.minute.toString().padLeft(2, '0');
  final String period = d.hour >= 12 ? 'PM' : 'AM';
  return '$hour12:$min $period';
}

String relativeDay(String iso) {
  final int diff = parseDate(todayISO()).difference(parseDate(iso)).inDays;
  if (diff <= 0) return 'Today';
  if (diff == 1) return 'Yesterday';
  if (diff < 7) return '$diff days ago';
  return formatDate(iso);
}

int computeGoalProgress(List<Milestone> milestones, int fallback) {
  if (milestones.isEmpty) return clampPercent(fallback);
  final int done = milestones.where((Milestone m) => m.done).length;
  return clampPercent((done / milestones.length) * 100);
}

String goalStatusLabel(int progress) {
  if (progress >= 100) return 'Done';
  if (progress <= 0) return 'Pending';
  return 'In Progress';
}

int averageProgress(List<Goal> goals) {
  if (goals.isEmpty) return 0;
  final int total = goals.fold<int>(0, (int sum, Goal g) => sum + g.progress);
  return (total / goals.length).round();
}

List<Goal> activeGoals(List<Goal> goals) {
  return goals.where((Goal g) => g.progress < 100).toList();
}

class XpLevelInfo {
  const XpLevelInfo({
    required this.level,
    required this.intoLevel,
    required this.perLevel,
    required this.remaining,
    required this.percent,
  });

  final int level;
  final int intoLevel;
  final int perLevel;
  final int remaining;
  final int percent;
}

XpLevelInfo xpLevel(int xp) {
  const int perLevel = 500;
  final int level = (xp ~/ perLevel) + 1;
  final int intoLevel = xp % perLevel;
  return XpLevelInfo(
    level: level,
    intoLevel: intoLevel,
    perLevel: perLevel,
    remaining: perLevel - intoLevel,
    percent: ((intoLevel / perLevel) * 100).round(),
  );
}

String initials(String name) {
  final List<String> parts =
      name.trim().split(RegExp(r'\s+')).where((String s) => s.isNotEmpty).toList();
  if (parts.isEmpty) return '?';
  return parts.take(2).map((String p) => p[0].toUpperCase()).join();
}

String weekStart([int offsetWeeks = 0]) {
  final DateTime now = DateTime.now();
  final int sundayOffset = now.weekday % 7;
  final DateTime start =
      DateTime(now.year, now.month, now.day - sundayOffset + offsetWeeks * 7);
  return isoDate(start);
}

String weekLabel(String week) {
  final String start = formatDate(week, includeYear: false);
  final DateTime startDate = parseDate(week);
  final String end =
      formatDate(isoDate(DateTime(startDate.year, startDate.month, startDate.day + 6)), includeYear: false);
  return '$start – $end';
}

String capitalize(String text) {
  if (text.isEmpty) return text;
  return text[0].toUpperCase() + text.substring(1);
}

String partnerPronounLabel(PartnerPronouns pronouns) {
  switch (pronouns) {
    case PartnerPronouns.sheHer:
      return 'She / Her';
    case PartnerPronouns.heHim:
      return 'He / Him';
    case PartnerPronouns.theyThem:
      return 'They / Them';
    case PartnerPronouns.none:
      return 'Prefer not to say';
  }
}

String partnerGoalsTitle(PartnerState partner) {
  switch (partner.pronouns) {
    case PartnerPronouns.sheHer:
      return 'Her Goals';
    case PartnerPronouns.heHim:
      return 'His Goals';
    case PartnerPronouns.theyThem:
      return 'Their Goals';
    case PartnerPronouns.none:
      final String n =
          partner.nickname.trim().isNotEmpty ? partner.nickname.trim() : partner.name.trim();
      return n.isNotEmpty ? '$n’s Goals' : 'Partner’s Goals';
  }
}

String mapAssetPath(String webPath) {
  if (webPath.startsWith('/images/')) {
    return 'assets/images/${webPath.substring('/images/'.length)}';
  }
  return webPath;
}
