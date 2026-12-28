import 'package:material_ui/material_ui.dart';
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

  test('demo seed data is valid and round-trips through JSON', () {
    final AppData seed = createSeedData();
    final AppData restored = AppData.fromJson(seed.toJson());
    expect(restored.profile.email, demoEmail);
    expect(restored.streak, 7);
    expect(restored.goals.length, seed.goals.length);
    expect(restored.tasks.length, seed.tasks.length);
    expect(restored.bets.length, seed.bets.length);
  });

  testWidgets('shows welcome screen before login', (WidgetTester tester) async {
    SharedPreferences.setMockInitialValues(<String, Object>{});
    final AppController controller = AppController();
    await tester.pumpWidget(BabystepsApp(controller: controller));
    await tester.pumpAndSettle();

    expect(find.text('Explore Demo (Vansh & Shona)'), findsOneWidget);
    expect(find.byType(ElevatedButton), findsOneWidget);
  });

  testWidgets('back goes to previous page and asks confirm leaving on home',
      (WidgetTester tester) async {
    SharedPreferences.setMockInitialValues(<String, Object>{});
    final AppController controller = AppController();
    await tester.pumpWidget(BabystepsApp(controller: controller));
    await tester.pumpAndSettle();

    final Finder demoBtn = find.text('Explore Demo (Vansh & Shona)');
    await tester.ensureVisible(demoBtn);
    await tester.pumpAndSettle();
    await tester.tap(demoBtn);
    await tester.pumpAndSettle();

    // On Home: streak is shown, XP/Level are gone
    expect(find.text('7 day streak'), findsOneWidget);
    expect(find.textContaining('XP'), findsNothing);

    // Navigate Home -> Dreams -> Tasks
    await tester.tap(find.text('Dreams'));
    await tester.pumpAndSettle();
    expect(find.text('Personal goals at your pace'), findsOneWidget);

    await tester.tap(find.text('Tasks'));
    await tester.pumpAndSettle();
    expect(find.text('Tiny wins for today'), findsOneWidget);

    // Back from Tasks -> returns to Dreams
    await tester.tap(find.byTooltip('Back'));
    await tester.pumpAndSettle();
    expect(find.text('Personal goals at your pace'), findsOneWidget);

    // Back from Dreams -> returns to Home
    await tester.tap(find.byTooltip('Back'));
    await tester.pumpAndSettle();
    expect(find.text('7 day streak'), findsOneWidget);

    // System back on Home -> shows Confirm leaving dialog
    await tester.binding.handlePopRoute();
    await tester.pumpAndSettle();
    expect(find.text('Confirm leaving'), findsOneWidget);
    expect(find.text('Stay'), findsOneWidget);
    expect(find.text('Leave'), findsOneWidget);
  });
}
