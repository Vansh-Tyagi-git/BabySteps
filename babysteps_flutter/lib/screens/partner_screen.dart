import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'package:babysteps_app/core/app_controller.dart';
import 'package:babysteps_app/core/models.dart';
import 'package:babysteps_app/core/theme.dart';
import 'package:babysteps_app/core/utils.dart';
import 'package:babysteps_app/widgets/common.dart';
import 'package:babysteps_app/widgets/goal_widgets.dart';

class PartnerScreen extends StatefulWidget {
  const PartnerScreen({super.key, this.onConnect});

  final VoidCallback? onConnect;

  @override
  State<PartnerScreen> createState() => _PartnerScreenState();
}

class _PartnerScreenState extends State<PartnerScreen> {
  final TextEditingController _cheerCtrl = TextEditingController();
  String _emoji = '❤️';

  @override
  void dispose() {
    _cheerCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final AppController ctrl = context.watch<AppController>();
    final PartnerState partner = ctrl.state.partner;

    if (partner.status != PartnerStatus.connected) {
      return ListView(
        padding: const EdgeInsets.all(20),
        children: <Widget>[
          const PageHeader(
            eyebrow: "Partner's Space",
            title: 'Invite your person',
            subtitle: 'Connect with your partner to see their shared dreams and cheer them on.',
          ),
          const SizedBox(height: 18),
          EmptyStateCard(
            icon: Icons.favorite_rounded,
            title: 'Not connected yet',
            message: 'Send an invitation and start growing together.',
            action: ElevatedButton(
              onPressed: widget.onConnect,
              child: const Text('Connect Partner'),
            ),
          ),
        ],
      );
    }

    final List<Goal> sharedPartnerGoals = ctrl.state.goals
        .where((Goal g) =>
            g.owner == Owner.partner && g.visibility == VisibilityMode.shared)
        .toList();
    final int avg = averageProgress(sharedPartnerGoals);

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 28),
      children: <Widget>[
        PageHeader(
          eyebrow: "Partner's Space",
          title: partnerGoalsTitle(partner),
          subtitle: 'Only the dreams ${partner.nickname} chose to share appear here.',
        ),
        const SizedBox(height: 14),
        SoftCard(
          color: withOpacityColor(AppColors.herSoft, 0.72),
          borderColor: AppColors.herSoft,
          child: Row(
            children: <Widget>[
              AppAvatar(
                name: partner.name,
                assetPath: partner.avatar,
                size: 56,
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    Text(
                      partner.nickname,
                      style: const TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.w900,
                        color: AppColors.ink,
                      ),
                    ),
                    Text(
                      '${sharedPartnerGoals.length} shared goals · $avg% progress',
                      style: const TextStyle(
                        fontSize: 12.5,
                        fontWeight: FontWeight.w700,
                        color: AppColors.herDeep,
                      ),
                    ),
                    const SizedBox(height: 7),
                    ProgressBar(value: avg, tone: BarTone.her),
                  ],
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        SoftCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: <Widget>[
              Text(
                'Send a little cheer (+5 XP)',
                style: AppTheme.hand(fontSize: 22, color: AppColors.herDeep),
              ),
              const SizedBox(height: 8),
              Wrap(
                spacing: 6,
                children: <String>['❤️', '⭐', '🎉', '🌸', '👏'].map((String e) {
                  return ChoiceChip(
                    label: Text(e, style: const TextStyle(fontSize: 16)),
                    selected: _emoji == e,
                    onSelected: (_) => setState(() => _emoji = e),
                  );
                }).toList(),
              ),
              const SizedBox(height: 8),
              Row(
                children: <Widget>[
                  Expanded(
                    child: TextField(
                      controller: _cheerCtrl,
                      decoration: InputDecoration(
                        hintText: 'Write something kind for ${partner.nickname}…',
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                  IconButton.filled(
                    style: IconButton.styleFrom(
                      backgroundColor: AppColors.her,
                      foregroundColor: Colors.white,
                    ),
                    onPressed: () {
                      ctrl.sendEncouragement(_cheerCtrl.text, emoji: _emoji);
                      _cheerCtrl.clear();
                    },
                    icon: const Icon(Icons.send_rounded, size: 18),
                  ),
                ],
              ),
              if (ctrl.state.encouragements.isNotEmpty) ...<Widget>[
                const SizedBox(height: 12),
                ...ctrl.state.encouragements.take(3).map(
                      (Encouragement enc) => Padding(
                        padding: const EdgeInsets.only(bottom: 6),
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 12,
                            vertical: 8,
                          ),
                          decoration: BoxDecoration(
                            color: AppColors.muted,
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Row(
                            children: <Widget>[
                              Text(enc.emoji, style: const TextStyle(fontSize: 16)),
                              const SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  enc.text,
                                  style: const TextStyle(
                                    fontSize: 12.5,
                                    fontWeight: FontWeight.w700,
                                  ),
                                ),
                              ),
                              Text(
                                formatTime(enc.at),
                                style: const TextStyle(
                                  fontSize: 10.5,
                                  color: AppColors.mutedFg,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
              ],
            ],
          ),
        ),
        const SizedBox(height: 16),
        ...sharedPartnerGoals.map(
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
