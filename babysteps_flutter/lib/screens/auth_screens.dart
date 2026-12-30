import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'package:babysteps_app/core/app_controller.dart';
import 'package:babysteps_app/core/models.dart';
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
  final TextEditingController _emailCtrl = TextEditingController();
  final TextEditingController _passCtrl = TextEditingController();
  String? _error;
  bool _submitting = false;

  @override
  void dispose() {
    _nameCtrl.dispose();
    _emailCtrl.dispose();
    _passCtrl.dispose();
    super.dispose();
  }

  Future<void> _showServerDialog() async {
    final AppController ctrl = context.read<AppController>();
    final TextEditingController urlCtrl =
        TextEditingController(text: ctrl.apiUrl);
    String? status;
    await showDialog<void>(
      context: context,
      builder: (BuildContext ctx) {
        return StatefulBuilder(
          builder: (BuildContext _, StateSetter setDialogState) {
            return AlertDialog(
              backgroundColor: AppColors.cream,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(24),
              ),
              title: const Text(
                'Backend Server',
                style: TextStyle(
                  fontWeight: FontWeight.w900,
                  color: AppColors.ink,
                ),
              ),
              content: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: <Widget>[
                  TextField(
                    controller: urlCtrl,
                    decoration: const InputDecoration(
                      labelText: 'Server URL',
                      hintText: 'http://localhost:4000',
                    ),
                  ),
                  const SizedBox(height: 8),
                  const Text(
                    'Web/PC: http://localhost:4000\nEmulator: http://10.0.2.2:4000\nPhone (Wi-Fi): http://<PC_IP>:4000',
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                      color: AppColors.mutedFg,
                    ),
                  ),
                  if (status != null) ...<Widget>[
                    const SizedBox(height: 8),
                    Text(
                      status!,
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w800,
                        color: status!.startsWith('Connected')
                            ? AppColors.usDeep
                            : AppColors.destructive,
                      ),
                    ),
                  ],
                ],
              ),
              actions: <Widget>[
                TextButton(
                  onPressed: () async {
                    await ctrl.updateApiUrl(urlCtrl.text);
                    final bool ok = await ctrl.testBackendHealth();
                    setDialogState(() {
                      status = ok
                          ? 'Connected to ${ctrl.apiUrl}'
                          : 'Could not reach ${ctrl.apiUrl}';
                    });
                  },
                  child: const Text('Test'),
                ),
                ElevatedButton(
                  onPressed: () async {
                    await ctrl.updateApiUrl(urlCtrl.text);
                    if (ctx.mounted) Navigator.pop(ctx);
                  },
                  child: const Text('Save'),
                ),
              ],
            );
          },
        );
      },
    );
    urlCtrl.dispose();
  }

  Future<void> _doLogin() async {
    final String email = _emailCtrl.text.trim();
    if (email.isEmpty || _passCtrl.text.isEmpty) {
      setState(() => _error = 'Please enter your email and password.');
      return;
    }
    setState(() {
      _submitting = true;
      _error = null;
    });
    final AuthResult res = await context
        .read<AppController>()
        .loginWithBackend(email, _passCtrl.text);
    if (!mounted) return;
    setState(() => _submitting = false);
    if (res.ok) {
      widget.onAuthenticated(goToConnect: res.goToConnect);
    } else {
      setState(() => _error = res.error);
    }
  }

  Future<void> _doSignup() async {
    final String name = _nameCtrl.text.trim();
    final String email = _emailCtrl.text.trim();
    if (name.isEmpty || !email.contains('@') || _passCtrl.text.length < 6) {
      setState(
        () => _error =
            'Enter your name, a valid email, and a password (6+ characters).',
      );
      return;
    }
    setState(() {
      _submitting = true;
      _error = null;
    });
    final AuthResult res = await context
        .read<AppController>()
        .signupWithBackend(name, email, _passCtrl.text);
    if (!mounted) return;
    setState(() => _submitting = false);
    if (res.ok) {
      widget.onAuthenticated(goToConnect: true);
    } else {
      setState(() => _error = res.error);
    }
  }

  Future<void> _handleWelcomeBack() async {
    if (_mode != 'landing') {
      setState(() {
        _mode = 'landing';
        _error = null;
      });
      return;
    }
    final bool? shouldLeave = await showDialog<bool>(
      context: context,
      builder: (BuildContext ctx) => AlertDialog(
        backgroundColor: AppColors.cream,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
        title: const Text(
          'Confirm leaving',
          style: TextStyle(fontWeight: FontWeight.w900, color: AppColors.ink),
        ),
        content: const Text(
          'Are you sure you want to leave babysteps.?',
          style:
              TextStyle(fontWeight: FontWeight.w600, color: AppColors.mutedFg),
        ),
        actions: <Widget>[
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: const Text('Stay'),
          ),
          ElevatedButton(
            onPressed: () => Navigator.pop(ctx, true),
            child: const Text('Leave'),
          ),
        ],
      ),
    );
    if (shouldLeave == true) {
      await SystemNavigator.pop();
    }
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (bool didPop, Object? _) {
        if (!didPop) {
          _handleWelcomeBack();
        }
      },
      child: DreamCanvas(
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
                      Row(
                        mainAxisSize: MainAxisSize.min,
                        children: <Widget>[
                          IconButton(
                            tooltip: 'Server URL',
                            onPressed: _showServerDialog,
                            icon: const Icon(Icons.settings_outlined),
                          ),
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
                              'assets/images/hero-couple.webp',
                              fit: BoxFit.cover,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 20),
                    ElevatedButton(
                      onPressed: () => setState(() {
                        _mode = 'login';
                        _error = null;
                      }),
                      child: const Text('Log in'),
                    ),
                    const SizedBox(height: 10),
                    OutlinedButton(
                      onPressed: () => setState(() {
                        _mode = 'signup';
                        _error = null;
                      }),
                      child: const Text('Create account'),
                    ),
                    const SizedBox(height: 24),
                  ] else ...<Widget>[
                    ClipRRect(
                      borderRadius: BorderRadius.circular(24),
                      child: AspectRatio(
                        aspectRatio: 16 / 9,
                        child: Image.asset(
                          'assets/images/login-sunset.webp',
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
                            _mode == 'login'
                                ? 'Welcome back'
                                : 'Start your little space',
                            style: const TextStyle(
                              fontSize: 22,
                              fontWeight: FontWeight.w900,
                              color: AppColors.ink,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            _mode == 'login'
                                ? 'Sign in with your babysteps. account.'
                                : 'Create your account to start chasing dreams together.',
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
                            onPressed: _submitting
                                ? null
                                : (_mode == 'login' ? _doLogin : _doSignup),
                            child: Text(
                              _submitting
                                  ? 'Please wait…'
                                  : (_mode == 'login'
                                      ? 'Sign in'
                                      : 'Create account'),
                            ),
                          ),
                          const SizedBox(height: 8),
                          TextButton(
                            onPressed: () => setState(() {
                              _mode = _mode == 'login' ? 'signup' : 'login';
                              _error = null;
                            }),
                            child: Text(
                              _mode == 'login'
                                  ? 'New here? Create an account'
                                  : 'Already have an account? Sign in',
                            ),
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
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) {
        context.read<AppController>().refreshInvites();
      }
    });
  }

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
                if (ctrl.incomingInvites.isNotEmpty) ...<Widget>[
                  ...ctrl.incomingInvites.map((Map<String, dynamic> inv) {
                    final Map<String, dynamic>? inviter =
                        inv['inviter'] as Map<String, dynamic>?;
                    final String inviterName =
                        (inviter?['nickname'] as String?) ??
                            (inviter?['name'] as String?) ??
                            (inviter?['email'] as String?) ??
                            'Someone special';
                    final String invId = inv['id'] as String? ?? '';
                    return Padding(
                      padding: const EdgeInsets.only(bottom: 12),
                      child: SoftCard(
                        color: withOpacityColor(AppColors.herSoft, 0.72),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: <Widget>[
                            const StatusPill(
                              label: 'Incoming invitation',
                              tone: PillTone.pink,
                              icon: Icons.favorite_rounded,
                            ),
                            const SizedBox(height: 8),
                            Text(
                              '$inviterName wants to connect with you!',
                              style: const TextStyle(
                                fontSize: 15,
                                fontWeight: FontWeight.w900,
                                color: AppColors.ink,
                              ),
                            ),
                            const SizedBox(height: 12),
                            Row(
                              children: <Widget>[
                                Expanded(
                                  child: ElevatedButton(
                                    onPressed: () async {
                                      final bool ok = await ctrl
                                          .acceptIncomingInvite(invId);
                                      if (ok && mounted) widget.onDone();
                                    },
                                    child: const Text('Accept'),
                                  ),
                                ),
                                const SizedBox(width: 8),
                                Expanded(
                                  child: OutlinedButton(
                                    onPressed: () =>
                                        ctrl.declineIncomingInvite(invId),
                                    child: const Text('Decline'),
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                    );
                  }),
                ],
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
                          'Waiting for ${partner.email} to accept your invitation.',
                          style: const TextStyle(
                            fontWeight: FontWeight.w700,
                            fontSize: 13.5,
                          ),
                        ),
                        const SizedBox(height: 14),
                        ElevatedButton.icon(
                          onPressed: () async {
                            await ctrl.syncFromBackend();
                            if (ctrl.isPartnerConnected && mounted) {
                              widget.onDone();
                            }
                          },
                          icon: const Icon(Icons.refresh_rounded, size: 18),
                          label: const Text('Check acceptance status'),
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
                            hintText: "Partner's nickname",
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
                                () =>
                                    _pronouns = sel ? p : PartnerPronouns.none,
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
