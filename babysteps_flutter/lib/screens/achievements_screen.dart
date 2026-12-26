import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'package:babysteps_app/core/app_controller.dart';
import 'package:babysteps_app/core/models.dart';
import 'package:babysteps_app/core/theme.dart';
import 'package:babysteps_app/core/utils.dart';
import 'package:babysteps_app/widgets/common.dart';

class AchievementsScreen extends StatelessWidget {
  const AchievementsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final AppController ctrl = context.watch<AppController>();
    final XpLevelInfo lvl = xpLevel(ctrl.state.xp);
    final List<Achievement> items = ctrl.state.achievements;
    final int unlockedCount = items.where((Achievement a) => a.unlocked).length;

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 28),
      children: <Widget>[
        const PageHeader(
          eyebrow: 'Achievements',
          title: 'Every little badge earned',
          subtitle: 'XP comes from daily tasks, milestones, reviews, cheers, and challenges.',
        ),
        const SizedBox(height: 14),
        SoftCard(
          color: withOpacityColor(AppColors.lavSoft, 0.92),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: <Widget>[
                  Text(
                    'Level ${lvl.level}',
                    style: const TextStyle(
                      fontSize: 22,
                      fontWeight: FontWeight.w900,
                      color: AppColors.purpleDeep,
                    ),
                  ),
                  StatusPill(
                    label: '$unlockedCount / ${items.length} unlocked',
                    tone: PillTone.pink,
                  ),
                ],
              ),
              const SizedBox(height: 6),
              Text(
                '${ctrl.state.xp} XP total · ${lvl.remaining} XP to Level ${lvl.level + 1}',
                style: const TextStyle(
                  fontSize: 12.5,
                  fontWeight: FontWeight.w700,
                  color: AppColors.mutedFg,
                ),
              ),
              const SizedBox(height: 10),
              ProgressBar(value: lvl.percent, tone: BarTone.purple, height: 10),
            ],
          ),
        ),
        const SizedBox(height: 14),
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          itemCount: items.length,
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 2,
            mainAxisSpacing: 10,
            crossAxisSpacing: 10,
            childAspectRatio: 0.92,
          ),
          itemBuilder: (BuildContext _, int i) {
            final Achievement a = items[i];
            return SoftCard(
              radius: 20,
              padding: const EdgeInsets.all(14),
              color: a.unlocked
                  ? Colors.white
                  : withOpacityColor(Colors.white, 0.56),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: <Widget>[
                  Container(
                    width: 48,
                    height: 48,
                    decoration: BoxDecoration(
                      color: a.unlocked ? AppColors.mineSoft : AppColors.muted,
                      borderRadius: BorderRadius.circular(15),
                    ),
                    child: Icon(
                      achievementIconData(a.icon),
                      color: a.unlocked ? AppColors.mineDeep : AppColors.mutedFg,
                      size: 25,
                    ),
                  ),
                  const SizedBox(height: 10),
                  Text(
                    a.title,
                    textAlign: TextAlign.center,
                    maxLines: 2,
                    style: TextStyle(
                      fontSize: 13.5,
                      fontWeight: FontWeight.w900,
                      color: a.unlocked ? AppColors.ink : AppColors.mutedFg,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    a.description,
                    textAlign: TextAlign.center,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                      color: AppColors.mutedFg,
                    ),
                  ),
                  const SizedBox(height: 8),
                  StatusPill(
                    label: a.unlocked ? '+${a.xp} XP · Earned' : '+${a.xp} XP',
                    tone: a.unlocked ? PillTone.green : PillTone.purple,
                  ),
                ],
              ),
            );
          },
        ),
      ],
    );
  }
}
