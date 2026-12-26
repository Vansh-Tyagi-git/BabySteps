import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'package:babysteps_app/core/app_controller.dart';
import 'package:babysteps_app/core/models.dart';
import 'package:babysteps_app/core/theme.dart';
import 'package:babysteps_app/core/utils.dart';
import 'package:babysteps_app/widgets/common.dart';
import 'package:babysteps_app/widgets/goal_widgets.dart';

class OurDreamsScreen extends StatelessWidget {
  const OurDreamsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final AppController ctrl = context.watch<AppController>();
    final List<Goal> shared =
        ctrl.state.goals.where((Goal g) => g.owner == Owner.shared).toList();
    final int avg = averageProgress(shared);

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 28),
      children: <Widget>[
        PageHeader(
          eyebrow: 'Our Dreams',
          title: 'Things we build together',
          subtitle: 'Trips, savings pots, homes, and the future you share.',
          trailing: IconButton.filled(
            style: IconButton.styleFrom(
              backgroundColor: AppColors.us,
              foregroundColor: Colors.white,
            ),
            onPressed: () =>
                showGoalFormSheet(context, initialOwner: Owner.shared),
            icon: const Icon(Icons.add_rounded),
          ),
        ),
        const SizedBox(height: 14),
        SoftCard(
          color: withOpacityColor(AppColors.usSoft, 0.8),
          borderColor: AppColors.usSoft,
          child: Row(
            children: <Widget>[
              Container(
                width: 48,
                height: 48,
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(15),
                ),
                child: const Icon(
                  Icons.groups_rounded,
                  color: AppColors.usDeep,
                  size: 26,
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    Text(
                      '${shared.length} shared dream${shared.length == 1 ? '' : 's'}',
                      style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w900,
                        color: AppColors.ink,
                      ),
                    ),
                    const SizedBox(height: 5),
                    Row(
                      children: <Widget>[
                        Expanded(
                          child: ProgressBar(value: avg, tone: BarTone.us),
                        ),
                        const SizedBox(width: 8),
                        Text(
                          '$avg%',
                          style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w900,
                            color: AppColors.usDeep,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),
        if (shared.isEmpty)
          EmptyStateCard(
            icon: Icons.groups_rounded,
            title: 'No shared dreams yet',
            message: 'Create your first shared goal together.',
            action: ElevatedButton.icon(
              onPressed: () =>
                  showGoalFormSheet(context, initialOwner: Owner.shared),
              icon: const Icon(Icons.add_rounded),
              label: const Text('New Shared Dream'),
            ),
          )
        else
          ...shared.map(
            (Goal g) => Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: GoalCard(
                goal: g,
                onTap: () => showGoalDetailSheet(context, g.id),
              ),
            ),
          ),
      ],
    );
  }
}
