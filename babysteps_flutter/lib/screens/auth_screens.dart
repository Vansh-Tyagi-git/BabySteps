import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'package:babysteps_app/core/app_controller.dart';
import 'package:babysteps_app/core/models.dart';
import 'package:babysteps_app/core/seed_data.dart';
import 'package:babysteps_app/core/theme.dart';
import 'package:babysteps_app/core/utils.dart';
import 'package:babysteps_app/widgets/common.dart';

class WelcomeScreen extends StatefulWidget {
  const WelcomeScreen({super.key, required this.onAuthenticated});

  final void Function({required bool goToConnect}) onAuthenticated;

  @override
  State<WelcomeScreen> createState() => _WelcomeScreenState();
}

class _WelcomeScreenState extends State<WelcomeScreen> {
  // 'landing' | 'login' | 'signup'
  String _mode = 'landing';
  final TextEditingController _nameCtrl = TextEditingController();
  final TextEditingController _emailCtrl = TextEditingController(text: demoEmail);
  final TextEditingController _passCtrl = TextEditingController(text: demoPassword);
  String? _error;

  @override
  void dispose() {
    _nameCtrl.dispose();
    _emailCtrl.dispose();
    _passCtrl.dispose();
    super.dispose();
  }

  void _doDemo() {
    final AuthResult res = context.read<AppController>().demoLogin();
    if (res.ok) widget.onAuthenticated(goToConnect: res.goToConnect);
  }

  void _doLogin() {
    final AuthResult res =
        context.read<AppController>().login(_emailCtrl.text, _passCtrl.text);
    if (res.ok) {
      widget.onAuthenticated(goToConnect: res.goToConnect);
    } else {
      setState(() => _error = res.error);
    }
  }

  void _doSignup() {
    final AuthResult res = context
        .read<AppController>()
        .signup(_nameCtrl.text, _emailCtrl.text, _passCtrl.text);
    if (res.ok) {
      widget.onAuthenticated(goToConnect: true);
    } else {
      setState(() => _error = res.error);
    }
  }

  @override
  Widget build(BuildContext context) {
    return DreamCanvas(
      child: Scaffold(
        backgroundColor: Colors.transparent,
        body: SafeArea(
          child: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(20, 18, 20, 28),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: <Widget>[
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: <Widget>[
                    const BrandLogo(fontSize: 24),
                    if (_mode != 'landing')
                      TextButton(
                        onPressed: () => setState(() {
                          _mode = 'landing';
                          _error = null;
                        }),
                        child: const Text('Back'),
                      ),
                  ],
                ),
                const SizedBox(height: 20),
                if (_mode == 'landing') ...<Widget>[
                  ClipRRect(
                    borderRadius: BorderRadius.circular(28),
                    child: Stack(
                      children: <Widget>[
                        AspectRatio(
                          aspectRatio: 16 / 11,
                          child: Image.asset(
                            'assets/images/hero-couple.png',
                            fit: BoxFit.cover,
                          ),
                        ),
                        Positioned(
                          left: 14,
                          bottom: 14,
                          child: Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 12,
                              vertical: 6,
                            ),
                            decoration: BoxDecoration(
                              color: withOpacityColor(Colors.white, 0.9),
                              borderRadius: BorderRadius.circular(999),
                            ),
                            child: const Text(
                              'Your dreams. My dreams. Us.',
                              style: TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.w800,
                                color: AppColors.purpleDeep,
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 22),
                  Text(
                    'Little steps. Big dreams. Us.',
                    style: AppTheme.hand(fontSize: 40, color: AppColors.purpleDeep),
                  ),
                  const SizedBox(height: 8),
                  const Text(
                    'A cosy little space for two people to chase personal goals, build shared dreams, keep daily habits, and cheer each other on.',
                    style: TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w600,
                      color: AppColors.mutedFg,
                      height: 1.45,
                    ),
                  ),
                  const SizedBox(height: 20),
                  ElevatedButton.icon(
                    onPressed: _doDemo,
                    icon: const Icon(Icons.auto_awesome_rounded, size: 18),
                    label: const Text('Explore Demo (Vansh & Shona)'),
                  ),
                  const SizedBox(height: 10),
                  Row(
                    children: <Widget>[
                      Expanded(
                        child: OutlinedButton(
                          onPressed: () => setState(() {
                            _mode = 'login';
                            _error = null;
                          }),
                          child: const Text('Log in'),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: OutlinedButton(
                          onPressed: () => setState(() {
                            _mode = 'signup';
                            _emailCtrl.clear();
                            _passCtrl.clear();
                            _error = null;
                          }),
                          child: const Text('Create account'),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 24),
                  const _FeatureTile(
                    icon: Icons.favorite_rounded,
                    tint: AppColors.herSoft,
                    fg: AppColors.herDeep,
                    title: 'Two spaces & one shared universe',
                    subtitle: 'Keep personal dreams private or share them with your partner.',
                  ),
                  const SizedBox(height: 10),
                  const _FeatureTile(
                    icon: Icons.emoji_events_rounded,
                    tint: AppColors.mineSoft,
                    fg: AppColors.mineDeep,
                    title: 'Bet Arena & gentle streaks',
                    subtitle: 'Friendly challenges with fun rewards and XP badges.',
                  ),
                  const SizedBox(height: 10),
                  const _FeatureTile(
                    icon: Icons.card_giftcard_rounded,
                    tint: AppColors.usSoft,
                    fg: AppColors.usDeep,
                    title: 'Little Things extras',
                    subtitle: 'Dream Jar, Future Letters, Promise Wall, Focus timer & Garden.',
                  ),
                ] else ...<Widget>[
                  ClipRRect(
                    borderRadius: BorderRadius.circular(24),
                    child: AspectRatio(
                      aspectRatio: 16 / 9,
                      child: Image.asset(
                        'assets/images/login-sunset.png',
                        fit: BoxFit.cover,
                      ),
                    ),
                  ),
                  const SizedBox(height: 18),
                  SoftCard(
                    padding: const EdgeInsets.all(20),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: <Widget>[
                        Text(
                          _mode == 'login' ? 'Welcome back' : 'Start your little space',
                          style: const TextStyle(
                            fontSize: 22,
                            fontWeight: FontWeight.w900,
                            color: AppColors.ink,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          _mode == 'login'
                              ? 'Demo login: $demoEmail / $demoPassword'
                              : 'Create a local profile to begin chasing dreams.',
                          style: const TextStyle(
                            fontSize: 12.5,
                            fontWeight: FontWeight.w700,
                            color: AppColors.mutedFg,
                          ),
                        ),
                        const SizedBox(height: 16),
                        if (_mode == 'signup') ...<Widget>[
                          TextField(
                            controller: _nameCtrl,
                            decoration: const InputDecoration(
                              hintText: 'Your name',
                              prefixIcon: Icon(Icons.person_outline_rounded),
                            ),
                          ),
                          const SizedBox(height: 10),
                        ],
                        TextField(
                          controller: _emailCtrl,
                          keyboardType: TextInputType.emailAddress,
                          decoration: const InputDecoration(
                            hintText: 'Email address',
                            prefixIcon: Icon(Icons.mail_outline_rounded),
                          ),
                        ),
                        const SizedBox(height: 10),
                        TextField(
                          controller: _passCtrl,
                          obscureText: true,
                          decoration: const InputDecoration(
                            hintText: 'Password',
                            prefixIcon: Icon(Icons.lock_outline_rounded),
                          ),
                        ),
                        if (_error != null) ...<Widget>[
                          const SizedBox(height: 10),
                          Text(
                            _error!,
                            style: const TextStyle(
                              fontSize: 12.5,
                              fontWeight: FontWeight.w700,
                              color: AppColors.destructive,
                            ),
                          ),
                        ],
                        const SizedBox(height: 16),
                        ElevatedButton(
                          onPressed: _mode == 'login' ? _doLogin : _doSignup,
                          child: Text(_mode == 'login' ? 'Sign in' : 'Create account'),
                        ),
                        const SizedBox(height: 8),
                        TextButton(
                          onPressed: _doDemo,
                          child: const Text('Or jump right into the Demo'),
                        ),
                      ],
                    ),
                  ),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _FeatureTile extends StatelessWidget {
  const _FeatureTile({
    required this.icon,
    required this.tint,
    required this.fg,
    required this.title,
    required this.subtitle,
  });

  final IconData icon;
  final Color tint;
  final Color fg;
  final String title;
  final String subtitle;

  @override
  Widget build(BuildContext context) {
    return SoftCard(
      radius: 20,
      padding: const EdgeInsets.all(14),
      child: Row(
        children: <Widget>[
          Container(
            width: 44,
            height: 44,
            decoration: BoxDecoration(
              color: tint,
              borderRadius: BorderRadius.circular(14),
            ),
            child: Icon(icon, color: fg, size: 22),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                Text(
                  title,
                  style: const TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w900,
                    color: AppColors.ink,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  subtitle,
                  style: const TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                    color: AppColors.mutedFg,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class ConnectPartnerScreen extends StatefulWidget {
  const ConnectPartnerScreen({super.key, required this.onDone});

  final VoidCallback onDone;

  @override
  State<ConnectPartnerScreen> createState() => _ConnectPartnerScreenState();
}

class _ConnectPartnerScreenState extends State<ConnectPartnerScreen> {
  final TextEditingController _emailCtrl = TextEditingController();
  final TextEditingController _nickCtrl = TextEditingController();
  PartnerPronouns _pronouns = PartnerPronouns.none;

  @override
  void dispose() {
    _emailCtrl.dispose();
    _nickCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final AppController ctrl = context.watch<AppController>();
    final PartnerState partner = ctrl.state.partner;

    return DreamCanvas(
      child: Scaffold(
        backgroundColor: Colors.transparent,
        appBar: AppBar(
          title: const Text('Connect Partner'),
          actions: <Widget>[
            TextButton(
              onPressed: widget.onDone,
              child: const Text('Skip'),
            ),
          ],
        ),
        body: SafeArea(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: <Widget>[
                ClipRRect(
                  borderRadius: BorderRadius.circular(26),
                  child: AspectRatio(
                    aspectRatio: 16 / 10,
                    child: Image.asset(
                      'assets/images/connect-couple.png',
                      fit: BoxFit.cover,
                    ),
                  ),
                ),
                const SizedBox(height: 18),
                Text(
                  'Better together',
                  style: AppTheme.hand(fontSize: 32, color: AppColors.herDeep),
                ),
                const SizedBox(height: 4),
                const Text(
                  'Invite your partner to share dreams, send cheers, and build your little universe side by side.',
                  style: TextStyle(
                    fontSize: 13.5,
                    fontWeight: FontWeight.w600,
                    color: AppColors.mutedFg,
                  ),
                ),
                const SizedBox(height: 16),
                if (partner.status == PartnerStatus.pending) ...<Widget>[
                  SoftCard(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: <Widget>[
                        StatusPill(
                          label: 'Invite pending for ${partner.nickname}',
                          tone: PillTone.amber,
                          icon: Icons.hourglass_top_rounded,
                        ),
                        const SizedBox(height: 10),
                        Text(
                          'We sent a demo invitation to ${partner.email}.',
                          style: const TextStyle(
                            fontWeight: FontWeight.w700,
                            fontSize: 13.5,
                          ),
                        ),
                        const SizedBox(height: 14),
                        ElevatedButton(
                          onPressed: () {
                            ctrl.simulateAcceptInvite();
                            widget.onDone();
                          },
                          child: const Text('Simulate partner accepting'),
                        ),
                        const SizedBox(height: 8),
                        OutlinedButton(
                          onPressed: ctrl.cancelInvite,
                          child: const Text('Cancel invitation'),
                        ),
                      ],
                    ),
                  ),
                ] else ...<Widget>[
                  SoftCard(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: <Widget>[
                        TextField(
                          controller: _nickCtrl,
                          decoration: const InputDecoration(
                            hintText: "Partner's nickname (e.g. Shona)",
                          ),
                        ),
                        const SizedBox(height: 10),
                        TextField(
                          controller: _emailCtrl,
                          keyboardType: TextInputType.emailAddress,
                          decoration: const InputDecoration(
                            hintText: "Partner's email",
                          ),
                        ),
                        const SizedBox(height: 12),
                        const Text(
                          'Pronouns (optional)',
                          style: TextStyle(
                            fontSize: 12.5,
                            fontWeight: FontWeight.w800,
                            color: AppColors.ink,
                          ),
                        ),
                        const SizedBox(height: 6),
                        Wrap(
                          spacing: 8,
                          children: <PartnerPronouns>[
                            PartnerPronouns.sheHer,
                            PartnerPronouns.heHim,
                            PartnerPronouns.theyThem,
                          ].map((PartnerPronouns p) {
                            return ChoiceChip(
                              label: Text(partnerPronounLabel(p)),
                              selected: _pronouns == p,
                              onSelected: (bool sel) => setState(
                                () => _pronouns = sel ? p : PartnerPronouns.none,
                              ),
                            );
                          }).toList(),
                        ),
                        const SizedBox(height: 14),
                        ElevatedButton(
                          onPressed: () {
                            if (_nickCtrl.text.trim().isEmpty ||
                                _emailCtrl.text.trim().isEmpty) {
                              return;
                            }
                            ctrl.connectPartner(
                              _emailCtrl.text,
                              _nickCtrl.text,
                              _pronouns,
                            );
                          },
                          child: const Text('Send invitation'),
                        ),
                      ],
                    ),
                  ),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }
}
