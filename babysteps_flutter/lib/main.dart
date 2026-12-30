import 'dart:async';

import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'package:babysteps_app/core/app_controller.dart';
import 'package:babysteps_app/core/theme.dart';
import 'package:babysteps_app/screens/app_shell.dart';
import 'package:babysteps_app/screens/auth_screens.dart';
import 'package:babysteps_app/widgets/walking_splash.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const BabystepsApp());
}

class BabystepsApp extends StatefulWidget {
  const BabystepsApp({super.key, this.controller});

  final AppController? controller;

  @override
  State<BabystepsApp> createState() => _BabystepsAppState();
}

class _BabystepsAppState extends State<BabystepsApp> {
  late final AppController _controller;
  late final bool _ownsController;

  @override
  void initState() {
    super.initState();
    _ownsController = widget.controller == null;
    _controller = widget.controller ?? AppController();
    unawaited(_controller.hydrate());
  }

  @override
  void dispose() {
    if (_ownsController) {
      _controller.dispose();
    }
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return ChangeNotifierProvider<AppController>.value(
      value: _controller,
      child: MaterialApp(
        title: 'babysteps.',
        debugShowCheckedModeBanner: false,
        theme: AppTheme.light(),
        home: const _RootGate(),
      ),
    );
  }
}

class _RootGate extends StatefulWidget {
  const _RootGate();

  @override
  State<_RootGate> createState() => _RootGateState();
}

class _RootGateState extends State<_RootGate> {
  bool _showConnect = false;
  bool _minSplashDone = false;
  Timer? _splashTimer;

  @override
  void initState() {
    super.initState();
    _splashTimer = Timer(const Duration(milliseconds: 2600), () {
      if (mounted) {
        setState(() => _minSplashDone = true);
      }
    });
  }

  @override
  void dispose() {
    _splashTimer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final AppController ctrl = context.watch<AppController>();

    final Widget screen;
    if (!ctrl.hydrated || !_minSplashDone) {
      screen = const WalkingSplashScreen(key: ValueKey<String>('splash'));
    } else if (!ctrl.isLoggedIn) {
      screen = WelcomeScreen(
        key: const ValueKey<String>('welcome'),
        onAuthenticated: ({required bool goToConnect}) {
          setState(() => _showConnect = goToConnect);
        },
      );
    } else if (_showConnect) {
      screen = ConnectPartnerScreen(
        key: const ValueKey<String>('connect'),
        onDone: () => setState(() => _showConnect = false),
      );
    } else {
      screen = AppShell(
        key: const ValueKey<String>('shell'),
        onNavigateConnect: () => setState(() => _showConnect = true),
      );
    }

    return AnimatedSwitcher(
      duration: const Duration(milliseconds: 350),
      child: screen,
    );
  }
}
