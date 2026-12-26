import 'dart:async';
import 'dart:math';

import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'package:babysteps_app/core/app_controller.dart';
import 'package:babysteps_app/core/models.dart';
import 'package:babysteps_app/core/theme.dart';
import 'package:babysteps_app/core/utils.dart';
import 'package:babysteps_app/widgets/common.dart';

class LittleThingsScreen extends StatefulWidget {
  const LittleThingsScreen({super.key});

  @override
  State<LittleThingsScreen> createState() => _LittleThingsScreenState();
}

class _LittleThingsScreenState extends State<LittleThingsScreen> {
  String _tab = 'jar';

  @override
  Widget build(BuildContext context) {
    const List<MapEntry<String, String>> tabs = <MapEntry<String, String>>[
      MapEntry<String, String>('jar', 'Dream Jar'),
      MapEntry<String, String>('letters', 'Letters'),
      MapEntry<String, String>('promises', 'Promises'),
      MapEntry<String, String>('memories', 'Memories'),
      MapEntry<String, String>('focus', 'Focus'),
      MapEntry<String, String>('garden', 'Garden'),
      MapEntry<String, String>('surprise', 'Surprise'),
    ];

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 28),
      children: <Widget>[
        const PageHeader(
          eyebrow: 'Little Things',
          title: 'The extras that make it yours',
          subtitle: 'Dream jar, future letters, promises, focus sessions, and your garden.',
        ),
        const SizedBox(height: 12),
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: tabs.map((MapEntry<String, String> t) {
              return Padding(
                padding: const EdgeInsets.only(right: 8),
                child: ChoiceChip(
                  label: Text(t.value),
                  selected: _tab == t.key,
                  onSelected: (_) => setState(() => _tab = t.key),
                ),
              );
            }).toList(),
          ),
        ),
        const SizedBox(height: 14),
        switch (_tab) {
          'jar' => const _DreamJarPanel(),
          'letters' => const _LettersPanel(),
          'promises' => const _PromisesPanel(),
          'memories' => const _MemoriesPanel(),
          'focus' => const _FocusPanel(),
          'garden' => const _GardenPanel(),
          _ => const _SurprisePanel(),
        },
      ],
    );
  }
}

class _DreamJarPanel extends StatefulWidget {
  const _DreamJarPanel();

  @override
  State<_DreamJarPanel> createState() => _DreamJarPanelState();
}

class _DreamJarPanelState extends State<_DreamJarPanel> {
  final TextEditingController _ctrl = TextEditingController();
  DreamJarCategory _cat = DreamJarCategory.date;
  DreamJarItem? _picked;

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final AppController app = context.watch<AppController>();
    final List<DreamJarItem> items = app.state.dreamJar;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: <Widget>[
        SoftCard(
          color: withOpacityColor(AppColors.herSoft, 0.5),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: <Widget>[
              TextField(
                controller: _ctrl,
                decoration: const InputDecoration(hintText: 'Drop a someday idea into the jar…'),
              ),
              const SizedBox(height: 8),
              Wrap(
                spacing: 6,
                children: DreamJarCategory.values.map((DreamJarCategory c) {
                  return ChoiceChip(
                    label: Text(capitalize(c.name)),
                    selected: _cat == c,
                    onSelected: (_) => setState(() => _cat = c),
                  );
                }).toList(),
              ),
              const SizedBox(height: 10),
              Row(
                children: <Widget>[
                  Expanded(
                    child: ElevatedButton(
                      onPressed: () {
                        app.addDreamJar(_ctrl.text, _cat);
                        _ctrl.clear();
                      },
                      child: const Text('Drop in jar'),
                    ),
                  ),
                  const SizedBox(width: 8),
                  OutlinedButton(
                    onPressed: items.isEmpty
                        ? null
                        : () => setState(
                              () => _picked = items[Random().nextInt(items.length)],
                            ),
                    child: const Text('Pick one'),
                  ),
                ],
              ),
              if (_picked != null) ...<Widget>[
                const SizedBox(height: 10),
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(14),
                  ),
                  child: Text(
                    '✨ ${_picked!.text}',
                    textAlign: TextAlign.center,
                    style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 15),
                  ),
                ),
              ],
            ],
          ),
        ),
        const SizedBox(height: 12),
        ...items.map(
          (DreamJarItem d) => Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: SoftCard(
              radius: 16,
              padding: const EdgeInsets.all(12),
              child: Row(
                children: <Widget>[
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: <Widget>[
                        Text(d.text, style: const TextStyle(fontWeight: FontWeight.w800)),
                        const SizedBox(height: 4),
                        StatusPill(label: capitalize(d.category.name), tone: PillTone.pink),
                      ],
                    ),
                  ),
                  IconButton(
                    icon: const Icon(Icons.close_rounded, size: 18),
                    onPressed: () => app.removeDreamJar(d.id),
                  ),
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class _LettersPanel extends StatefulWidget {
  const _LettersPanel();

  @override
  State<_LettersPanel> createState() => _LettersPanelState();
}

class _LettersPanelState extends State<_LettersPanel> {
  final TextEditingController _title = TextEditingController();
  final TextEditingController _body = TextEditingController();
  LetterRecipient _to = LetterRecipient.us;
  String _unlock = addDays(30);

  @override
  void dispose() {
    _title.dispose();
    _body.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final AppController app = context.watch<AppController>();
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: <Widget>[
        SoftCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: <Widget>[
              TextField(
                controller: _title,
                decoration: const InputDecoration(hintText: 'Letter title'),
              ),
              const SizedBox(height: 8),
              TextField(
                controller: _body,
                maxLines: 3,
                decoration: const InputDecoration(hintText: 'Write something for the future…'),
              ),
              const SizedBox(height: 8),
              Wrap(
                spacing: 6,
                children: LetterRecipient.values.map((LetterRecipient r) {
                  return ChoiceChip(
                    label: Text('To ${r.name}'),
                    selected: _to == r,
                    onSelected: (_) => setState(() => _to = r),
                  );
                }).toList(),
              ),
              const SizedBox(height: 8),
              OutlinedButton.icon(
                onPressed: () async {
                  final DateTime? picked = await showDatePicker(
                    context: context,
                    initialDate: parseDate(_unlock),
                    firstDate: DateTime(2024),
                    lastDate: DateTime(2035),
                  );
                  if (picked != null) {
                    setState(() => _unlock = isoDate(picked));
                  }
                },
                icon: const Icon(Icons.lock_clock_rounded, size: 16),
                label: Text('Unlocks ${formatDate(_unlock)}'),
              ),
              const SizedBox(height: 8),
              ElevatedButton(
                onPressed: () {
                  if (_title.text.trim().isEmpty || _body.text.trim().isEmpty) return;
                  app.addLetter(
                    title: _title.text,
                    body: _body.text,
                    to: _to,
                    unlockDate: _unlock,
                  );
                  _title.clear();
                  _body.clear();
                },
                child: const Text('Seal Letter'),
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        ...app.state.letters.map((FutureLetter l) {
          final bool unlocked = daysUntil(l.unlockDate) <= 0;
          return Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: SoftCard(
              color: l.opened
                  ? Colors.white
                  : withOpacityColor(AppColors.lavSoft, 0.8),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  Row(
                    children: <Widget>[
                      Icon(
                        unlocked ? Icons.mail_rounded : Icons.lock_rounded,
                        color: AppColors.purple,
                        size: 20,
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          l.title,
                          style: const TextStyle(fontWeight: FontWeight.w900),
                        ),
                      ),
                      StatusPill(
                        label: unlocked ? 'Unlocked' : formatDate(l.unlockDate, includeYear: false),
                        tone: unlocked ? PillTone.green : PillTone.purple,
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  if (l.opened)
                    Text(
                      l.body,
                      style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
                    )
                  else if (unlocked)
                    OutlinedButton(
                      onPressed: () => app.openLetter(l.id),
                      child: const Text('Open letter'),
                    )
                  else
                    const Text(
                      'Sealed until its unlock date.',
                      style: TextStyle(
                        fontSize: 12.5,
                        fontWeight: FontWeight.w600,
                        color: AppColors.mutedFg,
                      ),
                    ),
                ],
              ),
            ),
          );
        }),
      ],
    );
  }
}

class _PromisesPanel extends StatefulWidget {
  const _PromisesPanel();

  @override
  State<_PromisesPanel> createState() => _PromisesPanelState();
}

class _PromisesPanelState extends State<_PromisesPanel> {
  final TextEditingController _ctrl = TextEditingController();

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final AppController app = context.watch<AppController>();
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: <Widget>[
        Row(
          children: <Widget>[
            Expanded(
              child: TextField(
                controller: _ctrl,
                decoration: const InputDecoration(hintText: 'I promise to…'),
              ),
            ),
            const SizedBox(width: 8),
            IconButton.filled(
              style: IconButton.styleFrom(
                backgroundColor: AppColors.mine,
                foregroundColor: Colors.white,
              ),
              onPressed: () {
                app.addPromise(_ctrl.text);
                _ctrl.clear();
              },
              icon: const Icon(Icons.add_rounded),
            ),
          ],
        ),
        const SizedBox(height: 12),
        ...app.state.promises.map(
          (PromiseItem p) => Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: SoftCard(
              radius: 16,
              padding: const EdgeInsets.all(12),
              color: p.kept ? withOpacityColor(AppColors.usSoft, 0.65) : Colors.white,
              onTap: () => app.togglePromiseKept(p.id),
              child: Row(
                children: <Widget>[
                  Icon(
                    p.kept
                        ? Icons.check_circle_rounded
                        : Icons.radio_button_unchecked_rounded,
                    color: p.kept ? AppColors.us : AppColors.mutedFg,
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Text(
                      p.text,
                      style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13.5),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class _MemoriesPanel extends StatefulWidget {
  const _MemoriesPanel();

  @override
  State<_MemoriesPanel> createState() => _MemoriesPanelState();
}

class _MemoriesPanelState extends State<_MemoriesPanel> {
  final TextEditingController _title = TextEditingController();
  final TextEditingController _note = TextEditingController();

  @override
  void dispose() {
    _title.dispose();
    _note.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final AppController app = context.watch<AppController>();
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: <Widget>[
        SoftCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: <Widget>[
              TextField(
                controller: _title,
                decoration: const InputDecoration(hintText: 'Memory title'),
              ),
              const SizedBox(height: 8),
              TextField(
                controller: _note,
                decoration: const InputDecoration(hintText: 'What made it special?'),
              ),
              const SizedBox(height: 10),
              ElevatedButton(
                onPressed: () {
                  if (_title.text.trim().isEmpty) return;
                  app.addMemory(
                    title: _title.text,
                    note: _note.text,
                    date: todayISO(),
                  );
                  _title.clear();
                  _note.clear();
                },
                child: const Text('Save Memory'),
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        ...app.state.memories.map(
          (MemoryItem m) => Padding(
            padding: const EdgeInsets.only(bottom: 12),
            child: SoftCard(
              padding: EdgeInsets.zero,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  if (m.image != null && m.image!.isNotEmpty)
                    ClipRRect(
                      borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
                      child: AspectRatio(
                        aspectRatio: 16 / 9,
                        child: Image.asset(
                          mapAssetPath(m.image!),
                          fit: BoxFit.cover,
                          errorBuilder: (_, __, ___) => const SizedBox.shrink(),
                        ),
                      ),
                    ),
                  Padding(
                    padding: const EdgeInsets.all(14),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: <Widget>[
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: <Widget>[
                            Expanded(
                              child: Text(
                                m.title,
                                style: const TextStyle(
                                  fontWeight: FontWeight.w900,
                                  fontSize: 15,
                                ),
                              ),
                            ),
                            Text(
                              formatDate(m.date),
                              style: const TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w700,
                                color: AppColors.mutedFg,
                              ),
                            ),
                          ],
                        ),
                        if (m.note.isNotEmpty) ...<Widget>[
                          const SizedBox(height: 4),
                          Text(
                            m.note,
                            style: const TextStyle(
                              fontSize: 13,
                              fontWeight: FontWeight.w600,
                              color: AppColors.mutedFg,
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class _FocusPanel extends StatefulWidget {
  const _FocusPanel();

  @override
  State<_FocusPanel> createState() => _FocusPanelState();
}

class _FocusPanelState extends State<_FocusPanel> {
  static const int _focusSec = 25 * 60;
  static const int _breakSec = 5 * 60;

  bool _isBreak = false;
  int _left = _focusSec;
  bool _running = false;
  Timer? _timer;

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  void _toggle() {
    if (_running) {
      _timer?.cancel();
      setState(() => _running = false);
      return;
    }
    setState(() => _running = true);
    _timer = Timer.periodic(const Duration(seconds: 1), (Timer t) {
      if (!mounted) return;
      if (_left <= 1) {
        t.cancel();
        setState(() {
          _left = 0;
          _running = false;
        });
        context.read<AppController>().showInfo(
              _isBreak ? 'Break over — ready when you are!' : 'Focus session complete!',
            );
      } else {
        setState(() => _left -= 1);
      }
    });
  }

  void _switchMode(bool toBreak) {
    _timer?.cancel();
    setState(() {
      _isBreak = toBreak;
      _running = false;
      _left = toBreak ? _breakSec : _focusSec;
    });
  }

  @override
  Widget build(BuildContext context) {
    final int total = _isBreak ? _breakSec : _focusSec;
    final String mm = (_left ~/ 60).toString().padLeft(2, '0');
    final String ss = (_left % 60).toString().padLeft(2, '0');
    final double progress = 1.0 - (_left / total);

    return SoftCard(
      color: withOpacityColor(AppColors.lavSoft, 0.72),
      child: Column(
        children: <Widget>[
          Wrap(
            spacing: 8,
            children: <Widget>[
              ChoiceChip(
                label: const Text('Focus · 25m'),
                selected: !_isBreak,
                onSelected: (_) => _switchMode(false),
              ),
              ChoiceChip(
                label: const Text('Break · 5m'),
                selected: _isBreak,
                onSelected: (_) => _switchMode(true),
              ),
            ],
          ),
          const SizedBox(height: 20),
          SizedBox(
            width: 190,
            height: 190,
            child: Stack(
              fit: StackFit.expand,
              children: <Widget>[
                CircularProgressIndicator(
                  value: progress,
                  strokeWidth: 10,
                  backgroundColor: Colors.white,
                  valueColor: AlwaysStoppedAnimation<Color>(
                    _isBreak ? AppColors.usBar : AppColors.her,
                  ),
                ),
                Center(
                  child: Text(
                    '$mm:$ss',
                    style: const TextStyle(
                      fontSize: 40,
                      fontWeight: FontWeight.w900,
                      color: AppColors.ink,
                    ),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 20),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: <Widget>[
              ElevatedButton.icon(
                onPressed: _toggle,
                icon: Icon(_running ? Icons.pause_rounded : Icons.play_arrow_rounded),
                label: Text(_running ? 'Pause' : 'Start'),
              ),
              const SizedBox(width: 10),
              OutlinedButton.icon(
                onPressed: () => _switchMode(_isBreak),
                icon: const Icon(Icons.refresh_rounded, size: 18),
                label: const Text('Reset'),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _GardenPanel extends StatelessWidget {
  const _GardenPanel();

  @override
  Widget build(BuildContext context) {
    final AppData s = context.watch<AppController>().state;
    final int flowers =
        s.tasks.where((TaskItem t) => t.completed).length.clamp(0, 18);
    final int trees =
        s.goals.where((Goal g) => g.progress >= 100).length.clamp(0, 6);
    final int sprouts = s.goals
        .fold<int>(
          0,
          (int n, Goal g) => n + g.milestones.where((Milestone m) => m.done).length,
        )
        .clamp(0, 12);

    return SoftCard(
      color: withOpacityColor(AppColors.usSoft, 0.72),
      child: Column(
        children: <Widget>[
          Text(
            'Our little garden',
            style: AppTheme.hand(fontSize: 30, color: AppColors.usDeep),
          ),
          const SizedBox(height: 6),
          Text(
            'Every task plants a flower, every milestone adds a sprout, and every finished goal grows a tree.',
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: 12.5,
              fontWeight: FontWeight.w700,
              color: withOpacityColor(AppColors.ink, 0.75),
            ),
          ),
          const SizedBox(height: 14),
          Wrap(
            spacing: 8,
            runSpacing: 6,
            alignment: WrapAlignment.center,
            children: <Widget>[
              StatusPill(label: '$flowers flowers', tone: PillTone.pink),
              StatusPill(label: '$sprouts sprouts', tone: PillTone.green),
              StatusPill(label: '$trees trees', tone: PillTone.amber),
            ],
          ),
          const SizedBox(height: 18),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            alignment: WrapAlignment.center,
            children: <Widget>[
              ...List<Widget>.generate(
                trees,
                (_) => const Icon(Icons.park_rounded, size: 42, color: AppColors.usDeep),
              ),
              ...List<Widget>.generate(
                sprouts,
                (_) => const Icon(Icons.eco_rounded, size: 28, color: AppColors.us),
              ),
              ...List<Widget>.generate(
                flowers,
                (int i) => Icon(
                  Icons.local_florist_rounded,
                  size: 30,
                  color: i.isEven ? AppColors.her : AppColors.purple,
                ),
              ),
            ],
          ),
          const SizedBox(height: 14),
          Text(
            'Grown with ${s.xp} XP of little steps',
            style: const TextStyle(
              fontSize: 11.5,
              fontWeight: FontWeight.w900,
              color: AppColors.usDeep,
            ),
          ),
        ],
      ),
    );
  }
}

class _SurprisePanel extends StatefulWidget {
  const _SurprisePanel();

  @override
  State<_SurprisePanel> createState() => _SurprisePanelState();
}

class _SurprisePanelState extends State<_SurprisePanel> {
  static const List<String> _ideas = <String>[
    'Send a 2-sentence voice note about one tiny thing you appreciate.',
    'Make masala chai or coffee and share a 10-minute screen-free break.',
    'Pick a song that reminds you of them and send it right now.',
    'Plan a surprise sunset walk this weekend — no phones allowed.',
    'Write down three memories from this month in Memory Lane.',
    'Leave a cheeky mini-challenge in Bet Arena with a fun reward.',
  ];

  String _current = _ideas.first;

  @override
  Widget build(BuildContext context) {
    return SoftCard(
      color: withOpacityColor(AppColors.herSoft, 0.58),
      child: Column(
        children: <Widget>[
          const Icon(Icons.auto_fix_high_rounded, size: 40, color: AppColors.herDeep),
          const SizedBox(height: 10),
          Text(
            _current,
            textAlign: TextAlign.center,
            style: AppTheme.hand(fontSize: 26, color: AppColors.ink),
          ),
          const SizedBox(height: 16),
          ElevatedButton.icon(
            onPressed: () {
              setState(() {
                _current = _ideas[Random().nextInt(_ideas.length)];
              });
            },
            icon: const Icon(Icons.shuffle_rounded, size: 18),
            label: const Text('Surprise me'),
          ),
        ],
      ),
    );
  }
}
