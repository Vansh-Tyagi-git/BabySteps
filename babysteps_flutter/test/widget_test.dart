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
}
