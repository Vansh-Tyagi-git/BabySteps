import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'package:babysteps_app/core/app_controller.dart';
import 'package:babysteps_app/core/models.dart';
import 'package:babysteps_app/core/theme.dart';
import 'package:babysteps_app/core/utils.dart';
import 'package:babysteps_app/widgets/common.dart';
import 'package:babysteps_app/widgets/goal_widgets.dart';

class DashboardScreen extends StatelessWidget {
  const DashboardScreen({super.key, required this.onNavigate});

  final void Function(String route) onNavigate;

  @override
  Widget build(BuildContext context) {
    final AppController ctrl = context.watch<AppController>();
    final AppData state = ctrl.state;
    final String today = todayISO();
    final List<TaskItem> todayTasks =
        state.tasks.where((TaskItem t) => t.dueDate == today).toList();
    final int doneToday = todayTasks.where((TaskItem t) => t.completed).length;

    final List<Goal> myGoals =
        state.goals.where((Goal g) => g.owner == Owner.me).toList();
    final List<Goal> sharedGoals =
        state.goals.where((Goal g) => g.owner == Owner.shared).toList();
    final List<Goal> partnerGoals = state.goals
        .where((Goal g) =>
            g.owner == Owner.partner && g.visibility == VisibilityMode.shared)
        .toList();

    final bool connected = state.partner.status == PartnerStatus.connected;
    final int myAvg = averageProgress(myGoals);
    final XpLevelInfo lvl = xpLevel(state.xp);

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 28),
      children: <Widget>[
        // Hero banner
        ClipRRect(
          borderRadius: BorderRadius.circular(26),
          child: Stack(
            children: <Widget>[
              SizedBox(
                height: 196,
                width: double.infinity,
                child: Image.asset(
                  'assets/images/dashboard-banner.png',
                  fit: BoxFit.cover,
                ),
              ),
              Positioned.fill(
                child: DecoratedBox(
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      begin: Alignment.centerLeft,
                      end: Alignment.centerRight,
                      colors: <Color>[
                        withOpacityColor(AppColors.cream, 0.92),
                        withOpacityColor(AppColors.cream, 0.45),
                        Colors.transparent,
                      ],
                    ),
                  ),
                ),
              ),
              Positioned.fill(
                child: Padding(
                  padding: const EdgeInsets.all(20),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: <Widget>[
                      Text(
                        'Little steps.\nBig dreams. Us.',
                        style: AppTheme.hand(
                          fontSize: 32,
                          color: AppColors.purpleDeep,
                          height: 1.0,
                        ),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        connected
                            ? '$doneToday of ${todayTasks.length} tasks done today · $myAvg% overall'
                            : 'Your space, your pace — one step at a time.',
                        style: TextStyle(
                          fontSize: 12.5,
                          fontWeight: FontWeight.w800,
                          color: withOpacityColor(AppColors.ink, 0.8),
                        ),
                      ),
                      const SizedBox(height: 10),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 10,
                          vertical: 5,
                        ),
                        decoration: BoxDecoration(
                          color: withOpacityColor(Colors.white, 0.9),
                          borderRadius: BorderRadius.circular(999),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: <Widget>[
                            const Icon(
                              Icons.local_fire_department_rounded,
                              size: 14,
                              color: AppColors.her,
                            ),
                            const SizedBox(width: 4),
                            Text(
                              '${state.streak}d streak · Lv ${lvl.level} (${state.xp} XP)',
                              style: const TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w900,
                                color: AppColors.ink,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),

        // Quick actions strip
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: <Widget>[
              _QuickActionChip(
                label: 'New Dream',
                icon: Icons.add_rounded,
                bg: AppColors.mineSoft,
                fg: AppColors.mineDeep,
                onTap: () => showGoalFormSheet(context, initialOwner: Owner.me),
              ),
              const SizedBox(width: 8),
              _QuickActionChip(
                label: 'Bet Arena',
                icon: Icons.emoji_events_rounded,
                bg: AppColors.herSoft,
                fg: AppColors.herDeep,
                onTap: () => onNavigate('/bet-arena'),
              ),
              const SizedBox(width: 8),
              _QuickActionChip(
                label: 'Our Dreams',
                icon: Icons.groups_rounded,
                bg: AppColors.usSoft,
                fg: AppColors.usDeep,
                onTap: () => onNavigate('/our-dreams'),
              ),
              const SizedBox(width: 8),
              _QuickActionChip(
                label: 'Calendar',
                icon: Icons.calendar_month_rounded,
                bg: AppColors.lavSoft,
                fg: AppColors.purpleDeep,
                onTap: () => onNavigate('/calendar'),
              ),
              const SizedBox(width: 8),
              _QuickActionChip(
                label: 'Reviews',
                icon: Icons.menu_book_rounded,
                bg: AppColors.mineSoft,
                fg: AppColors.mineDeep,
                onTap: () => onNavigate('/reviews'),
              ),
              const SizedBox(width: 8),
              _QuickActionChip(
                label: 'Badges',
                icon: Icons.military_tech_rounded,
                bg: AppColors.herSoft,
                fg: AppColors.herDeep,
                onTap: () => onNavigate('/achievements'),
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),

        // Today's tasks
        SoftCard(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: <Widget>[
                  const Text(
                    "Today's Little Steps",
                    style: TextStyle(
                      fontSize: 16.5,
                      fontWeight: FontWeight.w900,
                      color: AppColors.ink,
                    ),
                  ),
                  TextButton(
                    onPressed: () => onNavigate('/tasks'),
                    child: const Text('All tasks'),
                  ),
                ],
              ),
              if (todayTasks.isEmpty)
                const Padding(
                  padding: EdgeInsets.symmetric(vertical: 8),
                  child: Text(
                    'All clear for today! Take a breath or plan one tiny win.',
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w600,
                      color: AppColors.mutedFg,
                    ),
                  ),
                )
              else
                ...todayTasks.take(4).map((TaskItem t) {
                  return InkWell(
                    borderRadius: BorderRadius.circular(12),
                    onTap: () => ctrl.toggleTask(t.id),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(vertical: 6),
                      child: Row(
                        children: <Widget>[
                          Icon(
                            t.completed
                                ? Icons.check_circle_rounded
                                : Icons.radio_button_unchecked_rounded,
                            color: t.completed ? AppColors.us : AppColors.mutedFg,
                            size: 22,
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Text(
                              t.title,
                              style: TextStyle(
                                fontSize: 13.5,
                                fontWeight: FontWeight.w700,
                                color: t.completed
                                    ? AppColors.mutedFg
                                    : AppColors.ink,
                                decoration: t.completed
                                    ? TextDecoration.lineThrough
                                    : TextDecoration.none,
                              ),
                            ),
                          ),
                          PriorityPill(priority: t.priority.name),
                        ],
                      ),
                    ),
                  );
                }),
            ],
          ),
        ),
        const SizedBox(height: 16),

        // My Goals column
        _GoalSection(
          title: 'My Goals',
          greeting: 'Hi, ${state.profile.nickname}!',
          avatarName: state.profile.name,
          avatarPath: state.profile.avatar,
          bg: withOpacityColor(AppColors.mineSoft, 0.72),
          border: AppColors.mineSoft,
          barTone: BarTone.mine,
          icon: Icons.wb_sunny_rounded,
          iconBg: AppColors.mineSoft,
          iconFg: AppColors.mineDeep,
          goals: myGoals,
          onViewAll: () => onNavigate('/dreams'),
        ),
        const SizedBox(height: 14),

        // Shared Goals column
        _GoalSection(
          title: 'Our Dreams',
          greeting: connected
              ? '${state.profile.nickname} & ${state.partner.nickname}'
              : 'Future shared space',
          avatarName: 'US',
          avatarPath: '',
          bg: withOpacityColor(AppColors.usSoft, 0.78),
          border: AppColors.usSoft,
          barTone: BarTone.us,
          icon: Icons.groups_rounded,
          iconBg: AppColors.usSoft,
          iconFg: AppColors.usDeep,
          goals: sharedGoals,
          onViewAll: () => onNavigate('/our-dreams'),
        ),
        const SizedBox(height: 14),

        // Partner Goals column
        if (connected)
          _GoalSection(
            title: partnerGoalsTitle(state.partner),
            greeting: 'Cheering on ${state.partner.nickname}',
            avatarName: state.partner.name,
            avatarPath: state.partner.avatar,
            bg: withOpacityColor(AppColors.herSoft, 0.72),
            border: AppColors.herSoft,
            barTone: BarTone.her,
            icon: Icons.favorite_rounded,
            iconBg: AppColors.herSoft,
            iconFg: AppColors.herDeep,
            goals: partnerGoals,
            onViewAll: () => onNavigate('/partner'),
          ),
        const SizedBox(height: 14),

        // Quote card
        SoftCard(
          color: withOpacityColor(AppColors.lavSoft, 0.9),
          child: Column(
            children: <Widget>[
              Text(
                '“Small steps taken together become the life you dreamed of.”',
                textAlign: TextAlign.center,
                style: AppTheme.hand(fontSize: 25, color: AppColors.purpleDeep),
              ),
              const SizedBox(height: 4),
              const Text(
                'DAILY REMINDER',
                style: TextStyle(
                  fontSize: 10,
                  fontWeight: FontWeight.w900,
                  letterSpacing: 1.4,
                  color: AppColors.mutedFg,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _QuickActionChip extends StatelessWidget {
  const _QuickActionChip({
    required this.label,
    required this.icon,
    required this.bg,
    required this.fg,
    required this.onTap,
  });

  final String label;
  final IconData icon;
  final Color bg;
  final Color fg;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: bg,
      borderRadius: BorderRadius.circular(999),
      child: InkWell(
        borderRadius: BorderRadius.circular(999),
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 13, vertical: 9),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: <Widget>[
              Icon(icon, size: 16, color: fg),
              const SizedBox(width: 6),
              Text(
                label,
                style: TextStyle(
                  fontSize: 12.5,
                  fontWeight: FontWeight.w800,
                  color: fg,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _GoalSection extends StatelessWidget {
  const _GoalSection({
    required this.title,
    required this.greeting,
    required this.avatarName,
    required this.avatarPath,
    required this.bg,
    required this.border,
    required this.barTone,
    required this.icon,
    required this.iconBg,
    required this.iconFg,
    required this.goals,
    required this.onViewAll,
  });

  final String title;
  final String greeting;
  final String avatarName;
  final String avatarPath;
  final Color bg;
  final Color border;
  final BarTone barTone;
  final IconData icon;
  final Color iconBg;
  final Color iconFg;
  final List<Goal> goals;
  final VoidCallback onViewAll;

  @override
  Widget build(BuildContext context) {
    final int overall = averageProgress(goals);
    final int active = activeGoals(goals).length;

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: border, width: 1.2),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Row(
            children: <Widget>[
              Container(
                width: 34,
                height: 34,
                decoration: BoxDecoration(
                  color: iconBg,
                  borderRadius: BorderRadius.circular(11),
                ),
                child: Icon(icon, color: iconFg, size: 19),
              ),
              const SizedBox(width: 9),
              Expanded(
                child: Text(
                  title,
                  style: const TextStyle(
                    fontSize: 17.5,
                    fontWeight: FontWeight.w900,
                    color: AppColors.ink,
                  ),
                ),
              ),
              TextButton(
                onPressed: onViewAll,
                child: const Text('View all'),
              ),
            ],
          ),
          const SizedBox(height: 10),
          Row(
            children: <Widget>[
              AppAvatar(
                name: avatarName,
                assetPath: avatarPath,
                size: 46,
                bg: iconBg,
                fg: iconFg,
              ),
              const SizedBox(width: 11),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    Text(
                      greeting,
                      style: const TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w800,
                        color: AppColors.ink,
                      ),
                    ),
                    Text(
                      goals.isEmpty
                          ? 'No goals here yet'
                          : '$active active goal${active == 1 ? '' : 's'} · $overall% overall',
                      style: const TextStyle(
                        fontSize: 11.5,
                        fontWeight: FontWeight.w700,
                        color: AppColors.mutedFg,
                      ),
                    ),
                    const SizedBox(height: 6),
                    ProgressBar(value: overall, tone: barTone, height: 7),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          if (goals.isEmpty)
            const Text(
              'Tap "View all" to add your first goal here.',
              style: TextStyle(
                fontSize: 12.5,
                fontWeight: FontWeight.w600,
                color: AppColors.mutedFg,
              ),
            )
          else
            ...goals.take(3).map(
                  (Goal g) => Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: GoalCard(
                      goal: g,
                      onTap: () => showGoalDetailSheet(context, g.id),
                    ),
                  ),
                ),
        ],
      ),
    );
  }
}
