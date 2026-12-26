import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'package:babysteps_app/core/app_controller.dart';
import 'package:babysteps_app/core/models.dart';
import 'package:babysteps_app/core/theme.dart';
import 'package:babysteps_app/core/utils.dart';
import 'package:babysteps_app/widgets/common.dart';

class ReviewsScreen extends StatefulWidget {
  const ReviewsScreen({super.key});

  @override
  State<ReviewsScreen> createState() => _ReviewsScreenState();
}

class _ReviewsScreenState extends State<ReviewsScreen> {
  final TextEditingController _accomplished = TextEditingController();
  final TextEditingController _challenged = TextEditingController();
  final TextEditingController _proud = TextEditingController();
  final TextEditingController _improve = TextEditingController();
  final TextEditingController _support = TextEditingController();
  final Map<String, TextEditingController> _commentCtrls =
      <String, TextEditingController>{};
  bool _shared = true;
  bool _loadedCurrent = false;

  @override
  void dispose() {
    _accomplished.dispose();
    _challenged.dispose();
    _proud.dispose();
    _improve.dispose();
    _support.dispose();
    for (final TextEditingController c in _commentCtrls.values) {
      c.dispose();
    }
    super.dispose();
  }

  TextEditingController _commentCtrl(String id) {
    return _commentCtrls.putIfAbsent(id, () => TextEditingController());
  }

  void _syncCurrent(ReviewItem? current) {
    if (_loadedCurrent) return;
    _loadedCurrent = true;
    if (current == null) return;
    _accomplished.text = current.answers.accomplished;
    _challenged.text = current.answers.challenged;
    _proud.text = current.answers.proud;
    _improve.text = current.answers.improve;
    _support.text = current.answers.support;
    _shared = current.shared;
  }

  @override
  Widget build(BuildContext context) {
    final AppController ctrl = context.watch<AppController>();
    final String thisWeek = weekStart(0);
    final int currentIdx = ctrl.state.reviews
        .indexWhere((ReviewItem r) => r.author == 'me' && r.week == thisWeek);
    final ReviewItem? myCurrent =
        currentIdx >= 0 ? ctrl.state.reviews[currentIdx] : null;
    _syncCurrent(myCurrent);

    final List<ReviewItem> past = ctrl.state.reviews
        .where((ReviewItem r) =>
            r.week != thisWeek && (r.author == 'me' || r.shared))
        .toList()
      ..sort((ReviewItem a, ReviewItem b) => b.week.compareTo(a.week));

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 28),
      children: <Widget>[
        const PageHeader(
          eyebrow: 'Reviews & Reflections',
          title: 'Look back, gently, together',
          subtitle: 'Five little questions at the end of each week.',
        ),
        const SizedBox(height: 14),
        SoftCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: <Widget>[
              Text(
                'This week · ${weekLabel(thisWeek)}',
                style: AppTheme.hand(fontSize: 23, color: AppColors.herDeep),
              ),
              const SizedBox(height: 10),
              _prompt('1. What did I accomplish this week?', _accomplished),
              _prompt('2. What challenged me?', _challenged),
              _prompt('3. What am I proud of?', _proud),
              _prompt('4. What do I want to improve next week?', _improve),
              _prompt('5. How can my partner support me?', _support),
              SwitchListTile(
                contentPadding: EdgeInsets.zero,
                activeTrackColor: AppColors.usBar,
                title: const Text(
                  'Share with my partner',
                  style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w800),
                ),
                value: _shared,
                onChanged: (bool v) => setState(() => _shared = v),
              ),
              ElevatedButton(
                onPressed: () {
                  if (_accomplished.text.trim().isEmpty) {
                    ctrl.showInfo('Write at least one thing you accomplished.');
                    return;
                  }
                  ctrl.saveReview(
                    ReviewAnswers(
                      accomplished: _accomplished.text.trim(),
                      challenged: _challenged.text.trim(),
                      proud: _proud.text.trim(),
                      improve: _improve.text.trim(),
                      support: _support.text.trim(),
                    ),
                    _shared,
                  );
                },
                child: const Text('Save Weekly Reflection (+30 XP)'),
              ),
            ],
          ),
        ),
        const SizedBox(height: 18),
        const Text(
          'Past reflections',
          style: TextStyle(fontSize: 16, fontWeight: FontWeight.w900),
        ),
        const SizedBox(height: 10),
        ...past.map((ReviewItem r) {
          final bool mine = r.author == 'me';
          final TextEditingController cCtrl = _commentCtrl(r.id);
          return Padding(
            padding: const EdgeInsets.only(bottom: 12),
            child: SoftCard(
              color: mine
                  ? Colors.white
                  : withOpacityColor(AppColors.herSoft, 0.5),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: <Widget>[
                      Text(
                        mine
                            ? ctrl.state.profile.nickname
                            : ctrl.state.partner.nickname,
                        style: const TextStyle(
                          fontWeight: FontWeight.w900,
                          fontSize: 15,
                        ),
                      ),
                      StatusPill(label: r.weekLabel, tone: PillTone.purple),
                    ],
                  ),
                  const SizedBox(height: 8),
                  _answerLine('Accomplished', r.answers.accomplished),
                  _answerLine('Challenged', r.answers.challenged),
                  _answerLine('Proud of', r.answers.proud),
                  _answerLine('Next week', r.answers.improve),
                  _answerLine('Support ask', r.answers.support),
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 6,
                    children: <String>['❤️', '⭐', '👏', '🎉'].map((String e) {
                      final bool active = r.reactions
                          .any((ReviewReaction x) => x.by == 'me' && x.emoji == e);
                      final int count = r.reactions
                          .where((ReviewReaction x) => x.emoji == e)
                          .length;
                      return ActionChip(
                        backgroundColor: active ? AppColors.herSoft : null,
                        label: Text(count > 0 ? '$e $count' : e),
                        onPressed: () => ctrl.toggleReviewReaction(r.id, e),
                      );
                    }).toList(),
                  ),
                  if (r.comments.isNotEmpty) ...<Widget>[
                    const SizedBox(height: 8),
                    ...r.comments.map(
                      (ReviewComment c) => Padding(
                        padding: const EdgeInsets.only(bottom: 4),
                        child: Text(
                          '${c.author == 'me' ? ctrl.state.profile.nickname : ctrl.state.partner.nickname}: ${c.text}',
                          style: const TextStyle(
                            fontSize: 12.5,
                            fontWeight: FontWeight.w700,
                            color: AppColors.mutedFg,
                          ),
                        ),
                      ),
                    ),
                  ],
                  const SizedBox(height: 8),
                  Row(
                    children: <Widget>[
                      Expanded(
                        child: TextField(
                          controller: cCtrl,
                          decoration: const InputDecoration(
                            hintText: 'Leave a kind note…',
                            isDense: true,
                          ),
                        ),
                      ),
                      const SizedBox(width: 6),
                      IconButton.filled(
                        onPressed: () {
                          ctrl.addReviewComment(r.id, cCtrl.text);
                          cCtrl.clear();
                        },
                        icon: const Icon(Icons.send_rounded, size: 17),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          );
        }),
      ],
    );
  }

  Widget _prompt(String label, TextEditingController controller) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Text(
            label,
            style: const TextStyle(
              fontSize: 12.5,
              fontWeight: FontWeight.w800,
              color: AppColors.ink,
            ),
          ),
          const SizedBox(height: 4),
          TextField(
            controller: controller,
            maxLines: 2,
            decoration: const InputDecoration(hintText: 'Write a short reflection…'),
          ),
        ],
      ),
    );
  }

  Widget _answerLine(String label, String text) {
    if (text.trim().isEmpty) return const SizedBox.shrink();
    return Padding(
      padding: const EdgeInsets.only(bottom: 5),
      child: Text.rich(
        TextSpan(
          style: const TextStyle(fontSize: 12.5, color: AppColors.ink),
          children: <InlineSpan>[
            TextSpan(
              text: '$label: ',
              style: const TextStyle(fontWeight: FontWeight.w900),
            ),
            TextSpan(
              text: text,
              style: const TextStyle(fontWeight: FontWeight.w600),
            ),
          ],
        ),
      ),
    );
  }
}
