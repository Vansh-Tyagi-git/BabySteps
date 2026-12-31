import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'package:babysteps_app/core/app_controller.dart';
import 'package:babysteps_app/core/models.dart';
import 'package:babysteps_app/core/theme.dart';
import 'package:babysteps_app/core/utils.dart';
import 'package:babysteps_app/widgets/common.dart';

BarTone ownerBarTone(Owner owner) {
  switch (owner) {
    case Owner.partner:
      return BarTone.her;
    case Owner.shared:
      return BarTone.us;
    case Owner.me:
      return BarTone.mine;
  }
}

Color ownerDeepColor(Owner owner) {
  switch (owner) {
    case Owner.partner:
      return AppColors.herDeep;
    case Owner.shared:
      return AppColors.usDeep;
    case Owner.me:
      return AppColors.mineDeep;
  }
}

PillTone goalStatusTone(Goal goal) {
  if (goal.progress >= 100) return PillTone.green;
  if (goal.progress <= 0) return PillTone.purple;
  switch (goal.owner) {
    case Owner.partner:
      return PillTone.pink;
    case Owner.shared:
      return PillTone.green;
    case Owner.me:
      return PillTone.amber;
  }
}

class GoalCard extends StatelessWidget {
  const GoalCard({
    super.key,
    required this.goal,
    required this.onTap,
  });

  final Goal goal;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final CategoryMeta meta = categoryMetaMap[goal.category]!;
    final bool overdue = daysUntil(goal.deadline) < 0 && goal.progress < 100;
    final String dueText = goal.progress >= 100
        ? 'Completed · ${formatDate(goal.deadline)}'
        : overdue
            ? 'Overdue · ${formatDate(goal.deadline)}'
            : 'Due: ${formatDate(goal.deadline)}';

    return SoftCard(
      onTap: onTap,
      radius: 18,
      padding: const EdgeInsets.all(12),
      color: withOpacityColor(Colors.white, 0.92),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Container(
            width: 42,
            height: 42,
            decoration: BoxDecoration(
              color: meta.bg,
              borderRadius: BorderRadius.circular(13),
            ),
            child: Icon(meta.icon, color: meta.fg, size: 21),
          ),
          const SizedBox(width: 11),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    Expanded(
                      child: Text(
                        goal.title,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(
                          fontSize: 13.5,
                          fontWeight: FontWeight.w800,
                          color: AppColors.ink,
                          height: 1.25,
                        ),
                      ),
                    ),
                    const SizedBox(width: 6),
                    StatusPill(
                      label: goalStatusLabel(goal.progress),
                      tone: goalStatusTone(goal),
                      icon: goal.progress >= 100
                          ? Icons.check_circle_rounded
                          : null,
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Row(
                  children: <Widget>[
                    Expanded(
                      child: ProgressBar(
                        value: goal.progress,
                        tone: ownerBarTone(goal.owner),
                        height: 7,
                      ),
                    ),
                    const SizedBox(width: 8),
                    SizedBox(
                      width: 34,
                      child: Text(
                        '${goal.progress}%',
                        textAlign: TextAlign.right,
                        style: TextStyle(
                          fontSize: 11.5,
                          fontWeight: FontWeight.w800,
                          color: ownerDeepColor(goal.owner),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 6),
                Row(
                  children: <Widget>[
                    Icon(
                      overdue
                          ? Icons.schedule_rounded
                          : Icons.calendar_today_rounded,
                      size: 12,
                      color: overdue ? AppColors.destructive : AppColors.mutedFg,
                    ),
                    const SizedBox(width: 4),
                    Text(
                      dueText,
                      style: TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w700,
                        color: overdue ? AppColors.destructive : AppColors.mutedFg,
                      ),
                    ),
                    if (goal.milestones.isNotEmpty) ...<Widget>[
                      const Spacer(),
                      Text(
                        '${goal.milestones.where((Milestone m) => m.done).length}/${goal.milestones.length} steps',
                        style: const TextStyle(
                          fontSize: 10.5,
                          fontWeight: FontWeight.w700,
                          color: AppColors.mutedFg,
                        ),
                      ),
                    ],
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

void showGoalDetailSheet(BuildContext context, String goalId) {
  showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    backgroundColor: Colors.transparent,
    builder: (BuildContext ctx) => _GoalDetailSheet(goalId: goalId),
  );
}

class _GoalDetailSheet extends StatefulWidget {
  const _GoalDetailSheet({required this.goalId});

  final String goalId;

  @override
  State<_GoalDetailSheet> createState() => _GoalDetailSheetState();
}

class _GoalDetailSheetState extends State<_GoalDetailSheet> {
  final TextEditingController _milestoneCtrl = TextEditingController();
  final TextEditingController _updateCtrl = TextEditingController();

  @override
  void dispose() {
    _milestoneCtrl.dispose();
    _updateCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final AppController ctrl = context.watch<AppController>();
    final int idx =
        ctrl.state.goals.indexWhere((Goal g) => g.id == widget.goalId);
    if (idx < 0) return const SizedBox.shrink();
    final Goal goal = ctrl.state.goals[idx];
    final CategoryMeta meta = categoryMetaMap[goal.category]!;
    final bool canEdit = goal.owner != Owner.partner;

    return DraggableScrollableSheet(
      initialChildSize: 0.78,
      minChildSize: 0.45,
      maxChildSize: 0.94,
      builder: (BuildContext context, ScrollController scrollCtrl) {
        return Container(
          decoration: const BoxDecoration(
            color: AppColors.cream,
            borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
          ),
          child: Column(
            children: <Widget>[
              const SizedBox(height: 10),
              Container(
                width: 42,
                height: 4,
                decoration: BoxDecoration(
                  color: AppColors.input,
                  borderRadius: BorderRadius.circular(999),
                ),
              ),
              Expanded(
                child: ListView(
                  controller: scrollCtrl,
                  padding: EdgeInsets.fromLTRB(
                    20,
                    16,
                    20,
                    MediaQuery.of(context).viewInsets.bottom + 24,
                  ),
                  children: <Widget>[
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: <Widget>[
                        Container(
                          width: 48,
                          height: 48,
                          decoration: BoxDecoration(
                            color: meta.bg,
                            borderRadius: BorderRadius.circular(15),
                          ),
                          child: Icon(meta.icon, color: meta.fg, size: 24),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: <Widget>[
                              Text(
                                goal.title,
                                style: const TextStyle(
                                  fontSize: 19,
                                  fontWeight: FontWeight.w900,
                                  color: AppColors.ink,
                                ),
                              ),
                              const SizedBox(height: 4),
                              Wrap(
                                spacing: 6,
                                runSpacing: 4,
                                children: <Widget>[
                                  StatusPill(
                                    label: goalStatusLabel(goal.progress),
                                    tone: goalStatusTone(goal),
                                  ),
                                  StatusPill(
                                    label: meta.label,
                                    tone: PillTone.purple,
                                  ),
                                  StatusPill(
                                    label: goal.owner == Owner.shared
                                        ? 'Both of us'
                                        : goal.owner == Owner.partner
                                            ? (ctrl.state.partner.nickname.isNotEmpty
                                                ? ctrl.state.partner.nickname
                                                : 'Partner')
                                            : 'My dream',
                                    tone: goal.owner == Owner.shared
                                        ? PillTone.green
                                        : goal.owner == Owner.partner
                                            ? PillTone.pink
                                            : PillTone.amber,
                                  ),
                                ],
                              ),
                            ],
                          ),
                        ),
                        if (canEdit)
                          IconButton(
                            tooltip: 'Delete goal',
                            onPressed: () {
                              ctrl.deleteGoal(goal.id);
                              Navigator.pop(context);
                            },
                            icon: const Icon(
                              Icons.delete_outline_rounded,
                              color: AppColors.destructive,
                            ),
                          ),
                      ],
                    ),
                    if (goal.description.isNotEmpty) ...<Widget>[
                      const SizedBox(height: 12),
                      Text(
                        goal.description,
                        style: const TextStyle(
                          fontSize: 13.5,
                          fontWeight: FontWeight.w600,
                          color: AppColors.mutedFg,
                          height: 1.45,
                        ),
                      ),
                    ],
                    const SizedBox(height: 16),
                    SoftCard(
                      padding: const EdgeInsets.all(14),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: <Widget>[
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: <Widget>[
                              const Text(
                                'Overall progress',
                                style: TextStyle(
                                  fontWeight: FontWeight.w800,
                                  fontSize: 13.5,
                                ),
                              ),
                              Text(
                                '${goal.progress}%',
                                style: TextStyle(
                                  fontWeight: FontWeight.w900,
                                  color: ownerDeepColor(goal.owner),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 8),
                          ProgressBar(
                            value: goal.progress,
                            tone: ownerBarTone(goal.owner),
                            height: 10,
                          ),
                          if (canEdit && goal.milestones.isEmpty) ...<Widget>[
                            const SizedBox(height: 8),
                            Slider(
                              value: goal.progress.toDouble(),
                              min: 0,
                              max: 100,
                              activeColor: AppColors.her,
                              onChanged: (double v) =>
                                  ctrl.setGoalProgress(goal.id, v.round()),
                            ),
                          ],
                          const SizedBox(height: 8),
                          Text(
                            'Target date: ${formatDate(goal.deadline)}',
                            style: const TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w700,
                              color: AppColors.mutedFg,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 18),
                    const Text(
                      'Milestones',
                      style: TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w900,
                        color: AppColors.ink,
                      ),
                    ),
                    const SizedBox(height: 8),
                    if (goal.milestones.isEmpty)
                      const Text(
                        'No milestones yet. Break this dream into tiny steps!',
                        style: TextStyle(
                          fontSize: 12.5,
                          fontWeight: FontWeight.w600,
                          color: AppColors.mutedFg,
                        ),
                      ),
                    ...goal.milestones.map((Milestone m) {
                      return Container(
                        margin: const EdgeInsets.only(bottom: 6),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(color: AppColors.border),
                        ),
                        child: ListTile(
                          dense: true,
                          contentPadding:
                              const EdgeInsets.symmetric(horizontal: 10),
                          leading: IconButton(
                            onPressed: canEdit
                                ? () => ctrl.toggleMilestone(goal.id, m.id)
                                : null,
                            icon: Icon(
                              m.done
                                  ? Icons.check_circle_rounded
                                  : Icons.radio_button_unchecked_rounded,
                              color: m.done ? AppColors.us : AppColors.mutedFg,
                            ),
                          ),
                          title: Text(
                            m.title,
                            style: TextStyle(
                              fontSize: 13.5,
                              fontWeight: FontWeight.w700,
                              color: m.done ? AppColors.mutedFg : AppColors.ink,
                              decoration: m.done
                                  ? TextDecoration.lineThrough
                                  : TextDecoration.none,
                            ),
                          ),
                          trailing: canEdit
                              ? IconButton(
                                  icon: const Icon(Icons.close_rounded, size: 18),
                                  color: AppColors.mutedFg,
                                  onPressed: () =>
                                      ctrl.removeMilestone(goal.id, m.id),
                                )
                              : null,
                        ),
                      );
                    }),
                    if (canEdit) ...<Widget>[
                      const SizedBox(height: 6),
                      Row(
                        children: <Widget>[
                          Expanded(
                            child: TextField(
                              controller: _milestoneCtrl,
                              decoration: const InputDecoration(
                                hintText: 'Add a small milestone…',
                              ),
                              onSubmitted: (String v) {
                                ctrl.addMilestone(goal.id, v);
                                _milestoneCtrl.clear();
                              },
                            ),
                          ),
                          const SizedBox(width: 8),
                          IconButton.filled(
                            style: IconButton.styleFrom(
                              backgroundColor: AppColors.her,
                              foregroundColor: Colors.white,
                            ),
                            onPressed: () {
                              ctrl.addMilestone(goal.id, _milestoneCtrl.text);
                              _milestoneCtrl.clear();
                            },
                            icon: const Icon(Icons.add_rounded),
                          ),
                        ],
                      ),
                    ],
                    if (goal.notes.isNotEmpty) ...<Widget>[
                      const SizedBox(height: 18),
                      const Text(
                        'Notes',
                        style: TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.w900,
                          color: AppColors.ink,
                        ),
                      ),
                      const SizedBox(height: 6),
                      SoftCard(
                        padding: const EdgeInsets.all(13),
                        child: Text(
                          goal.notes,
                          style: const TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w600,
                            color: AppColors.ink,
                          ),
                        ),
                      ),
                    ],
                    const SizedBox(height: 18),
                    const Text(
                      'Cheers & updates',
                      style: TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w900,
                        color: AppColors.ink,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Row(
                      children: <Widget>[
                        Expanded(
                          child: TextField(
                            controller: _updateCtrl,
                            decoration: InputDecoration(
                              hintText: goal.owner == Owner.partner
                                  ? 'Leave a cheer for ${ctrl.state.partner.nickname}…'
                                  : 'Share a quick update…',
                            ),
                            onSubmitted: (String v) {
                              ctrl.addGoalUpdate(goal.id, v);
                              _updateCtrl.clear();
                            },
                          ),
                        ),
                        const SizedBox(width: 8),
                        IconButton.filled(
                          style: IconButton.styleFrom(
                            backgroundColor: AppColors.purple,
                            foregroundColor: Colors.white,
                          ),
                          onPressed: () {
                            ctrl.addGoalUpdate(goal.id, _updateCtrl.text);
                            _updateCtrl.clear();
                          },
                          icon: const Icon(Icons.send_rounded, size: 18),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    ...goal.updates.map((GoalUpdate u) {
                      final bool fromMe = u.author == 'me';
                      return Container(
                        margin: const EdgeInsets.only(bottom: 8),
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: fromMe ? AppColors.mineSoft : AppColors.herSoft,
                          borderRadius: BorderRadius.circular(14),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: <Widget>[
                            Text(
                              fromMe
                                  ? ctrl.state.profile.nickname
                                  : (ctrl.state.partner.nickname.isNotEmpty
                                      ? ctrl.state.partner.nickname
                                      : 'Partner'),
                              style: TextStyle(
                                fontSize: 11.5,
                                fontWeight: FontWeight.w900,
                                color: fromMe
                                    ? AppColors.mineDeep
                                    : AppColors.herDeep,
                              ),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              u.text,
                              style: const TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w700,
                                color: AppColors.ink,
                              ),
                            ),
                            const SizedBox(height: 3),
                            Text(
                              formatTime(u.at),
                              style: const TextStyle(
                                fontSize: 10.5,
                                fontWeight: FontWeight.w600,
                                color: AppColors.mutedFg,
                              ),
                            ),
                          ],
                        ),
                      );
                    }),
                  ],
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}

void showGoalFormSheet(BuildContext context, {Owner initialOwner = Owner.me}) {
  showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    backgroundColor: Colors.transparent,
    builder: (BuildContext ctx) => _GoalFormSheet(initialOwner: initialOwner),
  );
}

class _GoalFormSheet extends StatefulWidget {
  const _GoalFormSheet({required this.initialOwner});

  final Owner initialOwner;

  @override
  State<_GoalFormSheet> createState() => _GoalFormSheetState();
}

class _GoalFormSheetState extends State<_GoalFormSheet> {
  final TextEditingController _titleCtrl = TextEditingController();
  final TextEditingController _descCtrl = TextEditingController();
  final TextEditingController _milestonesCtrl = TextEditingController();
  late Owner _owner;
  GoalCategory _category = GoalCategory.personal;
  Priority _priority = Priority.medium;
  late VisibilityMode _visibility;
  String _deadline = addDays(30);

  @override
  void initState() {
    super.initState();
    _owner = widget.initialOwner;
    _visibility = VisibilityMode.shared;
  }

  @override
  void dispose() {
    _titleCtrl.dispose();
    _descCtrl.dispose();
    _milestonesCtrl.dispose();
    super.dispose();
  }

  Future<void> _pickDeadline() async {
    final DateTime initial = parseDate(_deadline);
    final DateTime? picked = await showDatePicker(
      context: context,
      initialDate: initial,
      firstDate: DateTime(2024),
      lastDate: DateTime(2035),
    );
    if (picked != null) {
      setState(() => _deadline = isoDate(picked));
    }
  }

  void _save() {
    if (_titleCtrl.text.trim().isEmpty) return;
    final List<String> milestones = _milestonesCtrl.text
        .split('\n')
        .map((String s) => s.trim())
        .where((String s) => s.isNotEmpty)
        .toList();
    context.read<AppController>().addGoal(
          owner: _owner,
          title: _titleCtrl.text,
          description: _descCtrl.text,
          category: _category,
          deadline: _deadline,
          priority: _priority,
          visibility: _owner == Owner.shared ? VisibilityMode.shared : _visibility,
          milestoneTitles: milestones,
        );
    Navigator.pop(context);
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.fromLTRB(
        20,
        14,
        20,
        MediaQuery.of(context).viewInsets.bottom + 24,
      ),
      decoration: const BoxDecoration(
        color: AppColors.cream,
        borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
      ),
      child: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          mainAxisSize: MainAxisSize.min,
          children: <Widget>[
            Center(
              child: Container(
                width: 42,
                height: 4,
                decoration: BoxDecoration(
                  color: AppColors.input,
                  borderRadius: BorderRadius.circular(999),
                ),
              ),
            ),
            const SizedBox(height: 14),
            Text(
              _owner == Owner.shared ? 'New Shared Dream' : 'Write down a dream',
              style: const TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.w900,
                color: AppColors.ink,
              ),
            ),
            const SizedBox(height: 12),
            Wrap(
              spacing: 8,
              children: <Widget>[
                ChoiceChip(
                  label: const Text('My Dream'),
                  selected: _owner == Owner.me,
                  onSelected: (_) => setState(() => _owner = Owner.me),
                ),
                ChoiceChip(
                  label: const Text('Our Dream'),
                  selected: _owner == Owner.shared,
                  onSelected: (_) => setState(() {
                    _owner = Owner.shared;
                    _visibility = VisibilityMode.shared;
                  }),
                ),
              ],
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _titleCtrl,
              decoration: const InputDecoration(hintText: 'Goal title'),
            ),
            const SizedBox(height: 10),
            TextField(
              controller: _descCtrl,
              maxLines: 2,
              decoration: const InputDecoration(hintText: 'Why does this matter?'),
            ),
            const SizedBox(height: 10),
            Wrap(
              spacing: 6,
              runSpacing: 6,
              children: GoalCategory.values.map((GoalCategory c) {
                final CategoryMeta meta = categoryMetaMap[c]!;
                return ChoiceChip(
                  label: Text(meta.label, style: const TextStyle(fontSize: 12)),
                  selected: _category == c,
                  onSelected: (_) => setState(() => _category = c),
                );
              }).toList(),
            ),
            const SizedBox(height: 10),
            Row(
              children: <Widget>[
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: _pickDeadline,
                    icon: const Icon(Icons.calendar_today_rounded, size: 16),
                    label: Text(formatDate(_deadline)),
                  ),
                ),
                const SizedBox(width: 8),
                ChoiceChip(
                  label: const Text('High'),
                  selected: _priority == Priority.high,
                  onSelected: (_) => setState(() => _priority = Priority.high),
                ),
                const SizedBox(width: 4),
                ChoiceChip(
                  label: const Text('Med'),
                  selected: _priority == Priority.medium,
                  onSelected: (_) => setState(() => _priority = Priority.medium),
                ),
              ],
            ),
            if (_owner != Owner.shared) ...<Widget>[
              const SizedBox(height: 8),
              const Row(
                children: <Widget>[
                  Icon(Icons.visibility_rounded, size: 16, color: AppColors.usDeep),
                  SizedBox(width: 6),
                  Expanded(
                    child: Text(
                      'Visible to your partner once connected. Personal tasks stay private.',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w700,
                        color: AppColors.mutedFg,
                      ),
                    ),
                  ),
                ],
              ),
            ],
            const SizedBox(height: 6),
            TextField(
              controller: _milestonesCtrl,
              maxLines: 3,
              decoration: const InputDecoration(
                hintText: 'Milestones (one per line, optional)',
              ),
            ),
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: _save,
              child: const Text('Save Dream'),
            ),
          ],
        ),
      ),
    );
  }
}
