import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'package:babysteps_app/core/app_controller.dart';
import 'package:babysteps_app/core/models.dart';
import 'package:babysteps_app/core/theme.dart';
import 'package:babysteps_app/core/utils.dart';
import 'package:babysteps_app/widgets/common.dart';

class TasksScreen extends StatefulWidget {
  const TasksScreen({super.key});

  @override
  State<TasksScreen> createState() => _TasksScreenState();
}

class _TasksScreenState extends State<TasksScreen> {
  String _tab = 'today'; // today | upcoming | completed | all
  String _ownerFilter = 'all'; // all | me | partner

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      final AppController ctrl = context.read<AppController>();
      if (ctrl.isLiveSession) {
        ctrl.syncFromBackend();
      }
    });
  }

  void _openAddTask(BuildContext context) {
    final TextEditingController titleCtrl = TextEditingController();
    final TextEditingController catCtrl =
        TextEditingController(text: 'Personal');
    final TextEditingController reminderCtrl = TextEditingController();
    Priority priority = Priority.medium;
    TaskRecurring recurring = TaskRecurring.none;
    String dueDate = todayISO();

    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (BuildContext ctx) {
        return StatefulBuilder(
          builder: (BuildContext context, StateSetter setModalState) {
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
                    const Text(
                      'Add a little task',
                      style:
                          TextStyle(fontSize: 20, fontWeight: FontWeight.w900),
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: titleCtrl,
                      decoration: const InputDecoration(hintText: 'Task title'),
                    ),
                    const SizedBox(height: 10),
                    Row(
                      children: <Widget>[
                        Expanded(
                          child: TextField(
                            controller: catCtrl,
                            decoration:
                                const InputDecoration(hintText: 'Category'),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: TextField(
                            controller: reminderCtrl,
                            decoration: const InputDecoration(
                                hintText: 'Reminder (7:00 PM)'),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    Wrap(
                      spacing: 6,
                      children: Priority.values.map((Priority p) {
                        return ChoiceChip(
                          label: Text(capitalize(p.name)),
                          selected: priority == p,
                          onSelected: (_) => setModalState(() => priority = p),
                        );
                      }).toList(),
                    ),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 6,
                      children: TaskRecurring.values.map((TaskRecurring r) {
                        return ChoiceChip(
                          label: Text(capitalize(r.name)),
                          selected: recurring == r,
                          onSelected: (_) => setModalState(() => recurring = r),
                        );
                      }).toList(),
                    ),
                    const SizedBox(height: 10),
                    OutlinedButton.icon(
                      onPressed: () async {
                        final DateTime? picked = await showDatePicker(
                          context: context,
                          initialDate: parseDate(dueDate),
                          firstDate: DateTime(2024),
                          lastDate: DateTime(2035),
                        );
                        if (picked != null) {
                          setModalState(() => dueDate = isoDate(picked));
                        }
                      },
                      icon: const Icon(Icons.calendar_today_rounded, size: 16),
                      label: Text(formatDue(dueDate)),
                    ),
                    const SizedBox(height: 14),
                    ElevatedButton(
                      onPressed: () {
                        if (titleCtrl.text.trim().isEmpty) return;
                        context.read<AppController>().addTask(
                              title: titleCtrl.text,
                              priority: priority,
                              dueDate: dueDate,
                              category: catCtrl.text,
                              recurring: recurring,
                              reminder: reminderCtrl.text,
                            );
                        Navigator.pop(ctx);
                      },
                      child: const Text('Save Task'),
                    ),
                  ],
                ),
              ),
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final AppController ctrl = context.watch<AppController>();
    final String today = todayISO();
    final bool connected = ctrl.isPartnerConnected;
    final String partnerLabel = ctrl.state.partner.nickname.isNotEmpty
        ? ctrl.state.partner.nickname
        : 'Partner';
    final List<TaskItem> filtered = ctrl.state.tasks.where((TaskItem t) {
      if (_ownerFilter == 'me' && t.owner != Owner.me) return false;
      if (_ownerFilter == 'partner' && t.owner != Owner.partner) return false;
      switch (_tab) {
        case 'today':
          return t.dueDate == today;
        case 'upcoming':
          return !t.completed && t.dueDate.compareTo(today) > 0;
        case 'completed':
          return t.completed;
        default:
          return true;
      }
    }).toList();

    return RefreshIndicator(
      onRefresh: ctrl.syncFromBackend,
      color: AppColors.her,
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 28),
      children: <Widget>[
        PageHeader(
          eyebrow: 'Tasks',
          subtitle: connected
              ? 'Your tasks & $partnerLabel’s daily steps.'
              : 'Your daily steps, notes & reminders.',
          trailing: IconButton.filled(
            onPressed: () => _openAddTask(context),
            icon: const Icon(Icons.add_rounded),
          ),
        ),
        if (connected) ...<Widget>[
          const SizedBox(height: 10),
          Wrap(
            spacing: 8,
            children: <Widget>[
              ChoiceChip(
                label: const Text('All'),
                selected: _ownerFilter == 'all',
                onSelected: (_) => setState(() => _ownerFilter = 'all'),
              ),
              ChoiceChip(
                label: const Text('Mine'),
                selected: _ownerFilter == 'me',
                onSelected: (_) => setState(() => _ownerFilter = 'me'),
              ),
              ChoiceChip(
                label: Text(partnerLabel),
                selected: _ownerFilter == 'partner',
                onSelected: (_) => setState(() => _ownerFilter = 'partner'),
              ),
            ],
          ),
        ],
        const SizedBox(height: 12),
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: <MapEntry<String, String>>[
              const MapEntry<String, String>('today', 'Today'),
              const MapEntry<String, String>('upcoming', 'Upcoming'),
              const MapEntry<String, String>('completed', 'Completed'),
              const MapEntry<String, String>('all', 'All'),
            ].map((MapEntry<String, String> entry) {
              return Padding(
                padding: const EdgeInsets.only(right: 8),
                child: ChoiceChip(
                  label: Text(entry.value),
                  selected: _tab == entry.key,
                  onSelected: (_) => setState(() => _tab = entry.key),
                ),
              );
            }).toList(),
          ),
        ),
        const SizedBox(height: 14),
        if (filtered.isEmpty)
          const EmptyStateCard(
            icon: Icons.task_alt_rounded,
            title: 'Nothing here right now',
            message: 'Add a small, doable step for today.',
          )
        else
          ...filtered.map((TaskItem t) {
            final bool isPartner = t.owner == Owner.partner;
            return Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: SoftCard(
                radius: 18,
                padding: const EdgeInsets.all(12),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: <Widget>[
                        GestureDetector(
                          onTap: isPartner ? null : () => ctrl.toggleTask(t.id),
                          child: Padding(
                            padding: const EdgeInsets.only(top: 1, right: 10),
                            child: Icon(
                              t.completed
                                  ? Icons.check_circle_rounded
                                  : Icons.radio_button_unchecked_rounded,
                              color: t.completed
                                  ? AppColors.us
                                  : AppColors.mutedFg,
                              size: 24,
                            ),
                          ),
                        ),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: <Widget>[
                              Text(
                                t.title,
                                style: TextStyle(
                                  fontSize: 14.5,
                                  fontWeight: FontWeight.w800,
                                  color: t.completed
                                      ? AppColors.mutedFg
                                      : AppColors.ink,
                                  decoration: t.completed
                                      ? TextDecoration.lineThrough
                                      : TextDecoration.none,
                                ),
                              ),
                              const SizedBox(height: 5),
                              Wrap(
                                spacing: 6,
                                runSpacing: 4,
                                children: <Widget>[
                                  if (isPartner)
                                    StatusPill(
                                      label: partnerLabel,
                                      tone: PillTone.pink,
                                      icon: Icons.favorite_rounded,
                                    ),
                                  PriorityPill(priority: t.priority.name),
                                  StatusPill(
                                      label: t.category, tone: PillTone.purple),
                                  StatusPill(
                                    label: formatDue(t.dueDate),
                                    tone: PillTone.amber,
                                  ),
                                  if (t.recurring != TaskRecurring.none)
                                    StatusPill(
                                      label: capitalize(t.recurring.name),
                                      tone: PillTone.green,
                                      icon: Icons.repeat_rounded,
                                    ),
                                  if (t.reminder != null && !isPartner)
                                    StatusPill(
                                      label: t.reminder!,
                                      tone: PillTone.pink,
                                      icon: Icons.alarm_rounded,
                                    ),
                                ],
                              ),
                            ],
                          ),
                        ),
                        if (!isPartner)
                          IconButton(
                            visualDensity: VisualDensity.compact,
                            onPressed: () => ctrl.deleteTask(t.id),
                            icon: const Icon(
                              Icons.delete_outline_rounded,
                              size: 19,
                              color: AppColors.mutedFg,
                            ),
                          ),
                      ],
                    ),
                    if (t.subtasks.isNotEmpty) ...<Widget>[
                      const SizedBox(height: 8),
                      Padding(
                        padding: const EdgeInsets.only(left: 34),
                        child: Column(
                          children: t.subtasks.map((SubTask st) {
                            return InkWell(
                              onTap: isPartner
                                  ? null
                                  : () => ctrl.toggleSubtask(t.id, st.id),
                              child: Padding(
                                padding:
                                    const EdgeInsets.symmetric(vertical: 3),
                                child: Row(
                                  children: <Widget>[
                                    Icon(
                                      st.done
                                          ? Icons.check_box_rounded
                                          : Icons
                                              .check_box_outline_blank_rounded,
                                      size: 18,
                                      color: st.done
                                          ? AppColors.us
                                          : AppColors.mutedFg,
                                    ),
                                    const SizedBox(width: 8),
                                    Expanded(
                                      child: Text(
                                        st.title,
                                        style: TextStyle(
                                          fontSize: 12.5,
                                          fontWeight: FontWeight.w700,
                                          color: st.done
                                              ? AppColors.mutedFg
                                              : AppColors.ink,
                                          decoration: st.done
                                              ? TextDecoration.lineThrough
                                              : TextDecoration.none,
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            );
                          }).toList(),
                        ),
                      ),
                    ],
                  ],
                ),
              ),
            );
          }),
        ],
      ),
    );
  }
}
