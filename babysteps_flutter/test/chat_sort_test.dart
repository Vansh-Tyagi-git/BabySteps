import 'package:flutter_test/flutter_test.dart';

import 'package:babysteps_app/core/utils.dart';

void main() {
  test('compareIsoTimestamps orders mixed UTC and timezone-offset strings accurately', () {
    // 7:00 PM IST (+05:30) is 13:30 UTC; 9:47 PM IST in UTC is 16:17Z
    const String sevenPmIstWithOffset = '2026-12-31T19:00:00.000+05:30';
    const String nineFortySevenPmUtc = '2026-12-31T16:17:00.000Z';

    expect(
      compareIsoTimestamps(sevenPmIstWithOffset, nineFortySevenPmUtc),
      lessThan(0),
    );
    expect(
      compareIsoTimestamps(nineFortySevenPmUtc, sevenPmIstWithOffset),
      greaterThan(0),
    );
  });

  test('compareIsoTimestamps orders two UTC timestamps chronologically', () {
    const String oneThirtyNine = '2026-12-31T08:09:00.000Z';
    const String oneForty = '2026-12-31T08:10:00.000Z';
    const String sevenPm = '2026-12-31T13:30:00.000Z';
    const String nineFortySeven = '2026-12-31T16:17:00.000Z';

    final List<String> times = <String>[
      nineFortySeven,
      sevenPm,
      oneForty,
      oneThirtyNine,
    ]..sort(compareIsoTimestamps);

    expect(times, <String>[
      oneThirtyNine,
      oneForty,
      sevenPm,
      nineFortySeven,
    ]);
  });

  test('nowUtcIso always produces a UTC timestamp ending with Z', () {
    expect(nowUtcIso().endsWith('Z'), isTrue);
  });
}
