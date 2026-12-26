import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'package:babysteps_app/core/app_controller.dart';
import 'package:babysteps_app/core/models.dart';
import 'package:babysteps_app/core/theme.dart';
import 'package:babysteps_app/core/utils.dart';
import 'package:babysteps_app/widgets/common.dart';

class CalendarScreen extends StatefulWidget {
  const CalendarScreen({super.key});

  @override
  State<CalendarScreen> createState() => _CalendarScreenState();
}

class _CalendarScreenState extends State<CalendarScreen> {
  DateTime _month = DateTime(DateTime.now().year, DateTime.now().month, 1);
  String _selectedDate = todayISO();

  Color _typeColor(CalendarEventType t) {
    switch (t) {
      case CalendarEventType.date:
      case CalendarEventType.partner:
        return AppColors.her;
      case CalendarEventType.shared:
        return AppColors.us;
      case CalendarEventType.mine:
        return AppColors.mine;
      case CalendarEventType.task:
        return AppColors.purple;
    }
  }

  void _openAddEvent(BuildContext context) {
    final TextEditingController titleCtrl = TextEditingController();
    final TextEditingController timeCtrl = TextEditingController();
    final TextEditingController noteCtrl = TextEditingController();
    CalendarEventType type = CalendarEventType.date;
    String date = _selectedDate;

    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (BuildContext ctx) {
        return StatefulBuilder(
          builder: (BuildContext context, StateSetter setModal) {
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
                      'Add Calendar Event',
                      style: TextStyle(fontSize: 20, fontWeight: FontWeight.w900),
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: titleCtrl,
                      decoration: const InputDecoration(hintText: 'Event title'),
                    ),
                    const SizedBox(height: 10),
                    Row(
                      children: <Widget>[
                        Expanded(
                          child: OutlinedButton.icon(
                            onPressed: () async {
                              final DateTime? picked = await showDatePicker(
                                context: context,
                                initialDate: parseDate(date),
                                firstDate: DateTime(2024),
                                lastDate: DateTime(2035),
                              );
                              if (picked != null) {
                                setModal(() => date = isoDate(picked));
                              }
                            },
                            icon: const Icon(Icons.calendar_today_rounded, size: 15),
                            label: Text(formatDate(date, includeYear: false)),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: TextField(
                            controller: timeCtrl,
                            decoration: const InputDecoration(hintText: 'Time (19:00)'),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    Wrap(
                      spacing: 6,
                      children: CalendarEventType.values.map((CalendarEventType t) {
                        return ChoiceChip(
                          label: Text(capitalize(t.name)),
                          selected: type == t,
                          onSelected: (_) => setModal(() => type = t),
                        );
                      }).toList(),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: noteCtrl,
                      decoration: const InputDecoration(hintText: 'Note (optional)'),
                    ),
                    const SizedBox(height: 14),
                    ElevatedButton(
                      onPressed: () {
                        if (titleCtrl.text.trim().isEmpty) return;
                        context.read<AppController>().addEvent(
                              title: titleCtrl.text,
                              date: date,
                              time: timeCtrl.text,
                              type: type,
                              note: noteCtrl.text,
                            );
                        Navigator.pop(ctx);
                      },
                      child: const Text('Save Event'),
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
    final List<CalendarEvent> allEvents = ctrl.state.events;

    final int daysInMonth = DateTime(_month.year, _month.month + 1, 0).day;
    final int firstWeekday = DateTime(_month.year, _month.month, 1).weekday % 7;
    final String today = todayISO();

    final List<CalendarEvent> selectedEvents =
        allEvents.where((CalendarEvent e) => e.date == _selectedDate).toList();
    final List<CalendarEvent> upcoming = List<CalendarEvent>.from(allEvents)
      ..sort((CalendarEvent a, CalendarEvent b) => a.date.compareTo(b.date));

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 28),
      children: <Widget>[
        PageHeader(
          eyebrow: 'Calendar',
          title: 'Dates, deadlines & little plans',
          trailing: IconButton.filled(
            onPressed: () => _openAddEvent(context),
            icon: const Icon(Icons.add_rounded),
          ),
        ),
        const SizedBox(height: 14),
        SoftCard(
          padding: const EdgeInsets.all(14),
          child: Column(
            children: <Widget>[
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: <Widget>[
                  IconButton(
                    onPressed: () => setState(() {
                      _month = DateTime(_month.year, _month.month - 1, 1);
                    }),
                    icon: const Icon(Icons.chevron_left_rounded),
                  ),
                  Text(
                    formatMonthYear(_month),
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w900,
                      color: AppColors.ink,
                    ),
                  ),
                  IconButton(
                    onPressed: () => setState(() {
                      _month = DateTime(_month.year, _month.month + 1, 1);
                    }),
                    icon: const Icon(Icons.chevron_right_rounded),
                  ),
                ],
              ),
              const SizedBox(height: 4),
              Row(
                children: const <String>['S', 'M', 'T', 'W', 'T', 'F', 'S']
                    .map(
                      (String d) => Expanded(
                        child: Center(
                          child: Text(
                            d,
                            style: const TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w900,
                              color: AppColors.mutedFg,
                            ),
                          ),
                        ),
                      ),
                    )
                    .toList(),
              ),
              const SizedBox(height: 6),
              GridView.builder(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                itemCount: firstWeekday + daysInMonth,
                gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: 7,
                  mainAxisSpacing: 4,
                  crossAxisSpacing: 4,
                ),
                itemBuilder: (BuildContext _, int index) {
                  if (index < firstWeekday) return const SizedBox.shrink();
                  final int day = index - firstWeekday + 1;
                  final String key = isoDate(DateTime(_month.year, _month.month, day));
                  final bool isSelected = key == _selectedDate;
                  final bool isToday = key == today;
                  final List<CalendarEvent> dayEvents =
                      allEvents.where((CalendarEvent e) => e.date == key).toList();
                  return GestureDetector(
                    onTap: () => setState(() => _selectedDate = key),
                    child: Container(
                      decoration: BoxDecoration(
                        color: isSelected
                            ? AppColors.her
                            : isToday
                                ? AppColors.lavSoft
                                : Colors.transparent,
                        borderRadius: BorderRadius.circular(11),
                      ),
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: <Widget>[
                          Text(
                            '$day',
                            style: TextStyle(
                              fontSize: 12.5,
                              fontWeight: FontWeight.w800,
                              color: isSelected ? Colors.white : AppColors.ink,
                            ),
                          ),
                          if (dayEvents.isNotEmpty) ...<Widget>[
                            const SizedBox(height: 2),
                            Row(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: dayEvents.take(3).map((CalendarEvent e) {
                                return Container(
                                  width: 5,
                                  height: 5,
                                  margin: const EdgeInsets.symmetric(horizontal: 1),
                                  decoration: BoxDecoration(
                                    color: isSelected ? Colors.white : _typeColor(e.type),
                                    shape: BoxShape.circle,
                                  ),
                                );
                              }).toList(),
                            ),
                          ],
                        ],
                      ),
                    ),
                  );
                },
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        Text(
          'Events on ${formatDate(_selectedDate)}',
          style: const TextStyle(fontSize: 15.5, fontWeight: FontWeight.w900),
        ),
        const SizedBox(height: 8),
        if (selectedEvents.isEmpty)
          const Text(
            'No events on this day. Tap + to plan something lovely.',
            style: TextStyle(
              fontSize: 13,
              fontWeight: FontWeight.w600,
              color: AppColors.mutedFg,
            ),
          )
        else
          ...selectedEvents.map((CalendarEvent e) => _eventTile(ctrl, e)),
        const SizedBox(height: 18),
        const Text(
          'All upcoming',
          style: TextStyle(fontSize: 15.5, fontWeight: FontWeight.w900),
        ),
        const SizedBox(height: 8),
        ...upcoming
            .where((CalendarEvent e) => e.date.compareTo(today) >= 0)
            .take(6)
            .map((CalendarEvent e) => _eventTile(ctrl, e)),
      ],
    );
  }

  Widget _eventTile(AppController ctrl, CalendarEvent e) {
    final Color c = _typeColor(e.type);
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: SoftCard(
        radius: 16,
        padding: const EdgeInsets.all(12),
        child: Row(
          children: <Widget>[
            Container(
              width: 10,
              height: 36,
              decoration: BoxDecoration(
                color: c,
                borderRadius: BorderRadius.circular(999),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  Text(
                    e.title,
                    style: const TextStyle(
                      fontWeight: FontWeight.w800,
                      fontSize: 14,
                    ),
                  ),
                  Text(
                    '${formatDate(e.date)}${e.time != null ? ' · ${e.time}' : ''}',
                    style: const TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                      color: AppColors.mutedFg,
                    ),
                  ),
                  if (e.note.isNotEmpty)
                    Text(
                      e.note,
                      style: const TextStyle(
                        fontSize: 12,
                        color: AppColors.ink,
                      ),
                    ),
                ],
              ),
            ),
            IconButton(
              icon: const Icon(Icons.delete_outline_rounded, size: 19),
              color: AppColors.mutedFg,
              onPressed: () => ctrl.deleteEvent(e.id),
            ),
          ],
        ),
      ),
    );
  }
}
