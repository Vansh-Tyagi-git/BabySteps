import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'package:babysteps_app/core/app_controller.dart';
import 'package:babysteps_app/core/models.dart';
import 'package:babysteps_app/core/theme.dart';
import 'package:babysteps_app/core/utils.dart';
import 'package:babysteps_app/widgets/common.dart';

class BetArenaScreen extends StatefulWidget {
  const BetArenaScreen({super.key});

  @override
  State<BetArenaScreen> createState() => _BetArenaScreenState();
}

class _BetArenaScreenState extends State<BetArenaScreen> {
  String _tab = 'active'; // active | pending | completed | all

  void _openNewBet(BuildContext context) {
    final TextEditingController titleCtrl = TextEditingController();
    final TextEditingController descCtrl = TextEditingController();
    final TextEditingController rewardCtrl = TextEditingController();
    final TextEditingController proofCtrl = TextEditingController();
    String target = 'partner';
    bool proofRequired = false;
    String deadline = addDays(14);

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
                      'New Friendly Challenge',
                      style:
                          TextStyle(fontSize: 20, fontWeight: FontWeight.w900),
                    ),
                    const SizedBox(height: 12),
                    Wrap(
                      spacing: 8,
                      children: <Widget>[
                        ChoiceChip(
                          label: const Text('Challenge partner'),
                          selected: target == 'partner',
                          onSelected: (_) => setModal(() => target = 'partner'),
                        ),
                        ChoiceChip(
                          label: const Text('Self challenge'),
                          selected: target == 'me',
                          onSelected: (_) => setModal(() => target = 'me'),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: titleCtrl,
                      decoration:
                          const InputDecoration(hintText: 'Challenge title'),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: descCtrl,
                      maxLines: 2,
                      decoration: const InputDecoration(
                          hintText: 'What are the rules?'),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: rewardCtrl,
                      decoration: const InputDecoration(
                          hintText: 'Reward (e.g. Chai & movie night)'),
                    ),
                    const SizedBox(height: 8),
                    SwitchListTile(
                      contentPadding: EdgeInsets.zero,
                      activeTrackColor: AppColors.her,
                      title: const Text(
                        'Require proof',
                        style: TextStyle(
                            fontWeight: FontWeight.w800, fontSize: 13.5),
                      ),
                      value: proofRequired,
                      onChanged: (bool v) => setModal(() => proofRequired = v),
                    ),
                    if (proofRequired)
                      TextField(
                        controller: proofCtrl,
                        decoration: const InputDecoration(
                            hintText: 'What counts as proof?'),
                      ),
                    const SizedBox(height: 10),
                    OutlinedButton.icon(
                      onPressed: () async {
                        final DateTime? picked = await showDatePicker(
                          context: context,
                          initialDate: parseDate(deadline),
                          firstDate: DateTime(2024),
                          lastDate: DateTime(2035),
                        );
                        if (picked != null) {
                          setModal(() => deadline = isoDate(picked));
                        }
                      },
                      icon: const Icon(Icons.calendar_today_rounded, size: 16),
                      label: Text('By ${formatDate(deadline)}'),
                    ),
                    const SizedBox(height: 14),
                    ElevatedButton(
                      onPressed: () {
                        if (titleCtrl.text.trim().isEmpty ||
                            rewardCtrl.text.trim().isEmpty) {
                          return;
                        }
                        context.read<AppController>().addBet(
                              title: titleCtrl.text,
                              description: descCtrl.text,
                              challenger: 'me',
                              target: target,
                              deadline: deadline,
                              reward: rewardCtrl.text,
                              proofRequired: proofRequired,
                              proofNote: proofCtrl.text,
                            );
                        Navigator.pop(ctx);
                      },
                      child: const Text('Send Challenge'),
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

  PillTone _statusTone(BetStatus status) {
    switch (status) {
      case BetStatus.active:
        return PillTone.pink;
      case BetStatus.completed:
        return PillTone.green;
      case BetStatus.pending:
      case BetStatus.negotiating:
        return PillTone.amber;
      case BetStatus.declined:
      case BetStatus.cancelled:
        return PillTone.purple;
    }
  }

  @override
  Widget build(BuildContext context) {
    final AppController ctrl = context.watch<AppController>();
    final String partnerName = ctrl.state.partner.nickname.isNotEmpty
        ? ctrl.state.partner.nickname
        : 'Partner';

    final List<BetItem> bets = ctrl.state.bets.where((BetItem b) {
      if (_tab == 'all') return true;
      if (_tab == 'active') return b.status == BetStatus.active;
      if (_tab == 'pending') {
        return b.status == BetStatus.pending ||
            b.status == BetStatus.negotiating;
      }
      return b.status == BetStatus.completed;
    }).toList();

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 28),
      children: <Widget>[
        PageHeader(
          eyebrow: 'Bet Arena',
          trailing: IconButton.filled(
            onPressed: () => _openNewBet(context),
            icon: const Icon(Icons.add_rounded),
          ),
        ),
        const SizedBox(height: 12),
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: <MapEntry<String, String>>[
              const MapEntry<String, String>('active', 'Active'),
              const MapEntry<String, String>('pending', 'Pending'),
              const MapEntry<String, String>('completed', 'Completed'),
              const MapEntry<String, String>('all', 'All'),
            ].map((MapEntry<String, String> e) {
              return Padding(
                padding: const EdgeInsets.only(right: 8),
                child: ChoiceChip(
                  label: Text(e.value),
                  selected: _tab == e.key,
                  onSelected: (_) => setState(() => _tab = e.key),
                ),
              );
            }).toList(),
          ),
        ),
        const SizedBox(height: 14),
        if (bets.isEmpty)
          const EmptyStateCard(
            icon: Icons.emoji_events_rounded,
            title: 'No challenges here',
            message: 'Start a playful challenge with a fun reward!',
          )
        else
          ...bets.map((BetItem bet) {
            final String who = bet.target == 'me'
                ? 'For you (from $partnerName)'
                : 'For $partnerName (from you)';
            return Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: SoftCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: <Widget>[
                        Expanded(
                          child: Text(
                            bet.title,
                            style: const TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w900,
                              color: AppColors.ink,
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        StatusPill(
                          label: capitalize(bet.status.name),
                          tone: _statusTone(bet.status),
                        ),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Text(
                      '$who · By ${formatDate(bet.deadline)}',
                      style: const TextStyle(
                        fontSize: 11.5,
                        fontWeight: FontWeight.w700,
                        color: AppColors.mutedFg,
                      ),
                    ),
                    if (bet.description.isNotEmpty) ...<Widget>[
                      const SizedBox(height: 8),
                      Text(
                        bet.description,
                        style: const TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w600,
                          color: AppColors.ink,
                        ),
                      ),
                    ],
                    const SizedBox(height: 10),
                    Container(
                      width: double.infinity,
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        color: AppColors.mineSoft,
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Row(
                        children: <Widget>[
                          const Icon(
                            Icons.card_giftcard_rounded,
                            size: 16,
                            color: AppColors.mineDeep,
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              'Reward: ${bet.reward}',
                              style: const TextStyle(
                                fontSize: 12.5,
                                fontWeight: FontWeight.w800,
                                color: AppColors.mineDeep,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                    if (bet.proofRequired &&
                        bet.proofNote.isNotEmpty) ...<Widget>[
                      const SizedBox(height: 6),
                      Text(
                        'Proof: ${bet.proofNote}',
                        style: const TextStyle(
                          fontSize: 11.5,
                          fontWeight: FontWeight.w700,
                          color: AppColors.mutedFg,
                        ),
                      ),
                    ],
                    const SizedBox(height: 12),
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: <Widget>[
                        if (bet.status == BetStatus.pending &&
                            bet.target == 'me') ...<Widget>[
                          ElevatedButton(
                            onPressed: () => ctrl.betRespond(bet.id, 'accept'),
                            child: const Text('Accept'),
                          ),
                          OutlinedButton(
                            onPressed: () =>
                                ctrl.betRespond(bet.id, 'negotiate'),
                            child: const Text('Negotiate'),
                          ),
                          OutlinedButton(
                            onPressed: () => ctrl.betRespond(bet.id, 'decline'),
                            child: const Text('Decline'),
                          ),
                        ],
                        if (bet.status == BetStatus.pending &&
                            bet.target == 'partner')
                          OutlinedButton(
                            onPressed: () => ctrl.betCancel(bet.id),
                            child: const Text('Cancel'),
                          ),
                        if (bet.status == BetStatus.active &&
                            bet.target == 'me' &&
                            !bet.proofSubmitted)
                          ElevatedButton(
                            onPressed: () => ctrl.betSubmitDone(bet.id),
                            child: Text(bet.proofRequired
                                ? 'Submit Proof'
                                : 'Mark Done'),
                          ),
                        if (bet.status == BetStatus.active &&
                            bet.proofSubmitted)
                          ElevatedButton(
                            onPressed: () => ctrl.betConfirm(bet.id),
                            child: const Text('Confirm Win'),
                          ),
                        if (bet.status == BetStatus.completed &&
                            !bet.rewardFulfilled)
                          ElevatedButton(
                            style: ElevatedButton.styleFrom(
                              backgroundColor: AppColors.us,
                            ),
                            onPressed: () => ctrl.betFulfill(bet.id),
                            child: const Text('Mark Reward Fulfilled'),
                          ),
                        if (bet.status == BetStatus.completed &&
                            bet.rewardFulfilled)
                          const StatusPill(
                            label: 'Reward fulfilled',
                            tone: PillTone.green,
                            icon: Icons.check_circle_rounded,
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
}
