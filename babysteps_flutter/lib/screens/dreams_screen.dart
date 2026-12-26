import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'package:babysteps_app/core/app_controller.dart';
import 'package:babysteps_app/core/models.dart';
import 'package:babysteps_app/widgets/common.dart';
import 'package:babysteps_app/widgets/goal_widgets.dart';

class DreamsScreen extends StatefulWidget {
  const DreamsScreen({super.key});

  @override
  State<DreamsScreen> createState() => _DreamsScreenState();
}

class _DreamsScreenState extends State<DreamsScreen> {
  String _filter = 'all'; // all | active | done
  String _query = '';

  @override
  Widget build(BuildContext context) {
    final AppController ctrl = context.watch<AppController>();
    final List<Goal> goals = ctrl.state.goals.where((Goal g) {
      if (g.owner != Owner.me) return false;
      if (_filter == 'active' && g.progress >= 100) return false;
      if (_filter == 'done' && g.progress < 100) return false;
      if (_query.trim().isNotEmpty &&
          !g.title.toLowerCase().contains(_query.trim().toLowerCase())) {
        return false;
      }
      return true;
    }).toList();

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 28),
      children: <Widget>[
        PageHeader(
          eyebrow: 'My Dreams',
          title: 'Personal goals at your pace',
          subtitle: 'Private by default — share any goal whenever you want.',
          trailing: IconButton.filled(
            onPressed: () => showGoalFormSheet(context, initialOwner: Owner.me),
            icon: const Icon(Icons.add_rounded),
          ),
        ),
        const SizedBox(height: 14),
        TextField(
          onChanged: (String v) => setState(() => _query = v),
          decoration: const InputDecoration(
            hintText: 'Search your dreams…',
            prefixIcon: Icon(Icons.search_rounded),
          ),
        ),
        const SizedBox(height: 10),
        Wrap(
          spacing: 8,
          children: <Widget>[
            ChoiceChip(
              label: const Text('All'),
              selected: _filter == 'all',
              onSelected: (_) => setState(() => _filter = 'all'),
            ),
            ChoiceChip(
              label: const Text('Active'),
              selected: _filter == 'active',
              onSelected: (_) => setState(() => _filter = 'active'),
            ),
            ChoiceChip(
              label: const Text('Done'),
              selected: _filter == 'done',
              onSelected: (_) => setState(() => _filter = 'done'),
            ),
          ],
        ),
        const SizedBox(height: 14),
        if (goals.isEmpty)
          EmptyStateCard(
            icon: Icons.auto_awesome_rounded,
            title: 'No dreams match yet',
            message: 'Write down a goal you want to chase, big or small.',
            action: ElevatedButton.icon(
              onPressed: () => showGoalFormSheet(context, initialOwner: Owner.me),
              icon: const Icon(Icons.add_rounded),
              label: const Text('Add a dream'),
            ),
          )
        else
          ...goals.map(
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
