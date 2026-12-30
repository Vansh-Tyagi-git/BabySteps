import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:babysteps_app/core/app_controller.dart';
import 'package:babysteps_app/core/models.dart';
import 'package:babysteps_app/core/seed_data.dart';
import 'package:babysteps_app/core/utils.dart';
import 'package:babysteps_app/main.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  test('computeGoalProgress reflects completed milestones', () {
    final List<Milestone> milestones = <Milestone>[
      const Milestone(id: '1', title: 'A', done: true),
      const Milestone(id: '2', title: 'B', done: false),
    ];
    expect(computeGoalProgress(milestones, 0), 50);
    expect(computeGoalProgress(const <Milestone>[], 35), 35);
  });

  test('fresh user state round-trips through JSON cleanly', () {
    final AppData fresh = createFreshData(
      const UserProfile(
        name: 'Test User',
        email: 'user@example.com',
        avatar: '',
        nickname: 'Test',
      ),
    ).copyWith(streak: 3);
    final AppData restored = AppData.fromJson(fresh.toJson());
    expect(restored.profile.email, 'user@example.com');
    expect(restored.streak, 3);
    expect(restored.goals, isEmpty);
    expect(restored.tasks, isEmpty);
  });

  testWidgets('welcome screen has Log in and Create account with no demo mode',
      (WidgetTester tester) async {
    SharedPreferences.setMockInitialValues(<String, Object>{});
    final AppController controller = AppController();
    await tester.pumpWidget(BabystepsApp(controller: controller));
    await tester.pumpAndSettle();

    expect(find.text('Log in'), findsOneWidget);
    expect(find.text('Create account'), findsOneWidget);
    expect(find.textContaining('Demo'), findsNothing);
    expect(find.textContaining('demo'), findsNothing);
  });

  testWidgets('back goes from login to welcome and asks confirm leaving',
      (WidgetTester tester) async {
    SharedPreferences.setMockInitialValues(<String, Object>{});
    final AppController controller = AppController();
    await tester.pumpWidget(BabystepsApp(controller: controller));
    await tester.pumpAndSettle();

    // Open Login, then press Back -> returns to landing
    final Finder loginBtn = find.text('Log in');
    await tester.ensureVisible(loginBtn);
    await tester.pumpAndSettle();
    await tester.tap(loginBtn);
    await tester.pumpAndSettle();
    expect(find.text('Welcome back'), findsOneWidget);

    await tester.binding.handlePopRoute();
    await tester.pumpAndSettle();
    expect(find.text('Create account'), findsOneWidget);

    // System back on Welcome landing -> shows Confirm leaving dialog
    await tester.binding.handlePopRoute();
    await tester.pumpAndSettle();
    expect(find.text('Confirm leaving'), findsOneWidget);
    expect(find.text('Stay'), findsOneWidget);
    expect(find.text('Leave'), findsOneWidget);
  });
}
