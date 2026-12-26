import 'dart:async';

import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'package:babysteps_app/core/app_controller.dart';
import 'package:babysteps_app/core/theme.dart';
import 'package:babysteps_app/screens/app_shell.dart';
import 'package:babysteps_app/screens/auth_screens.dart';
import 'package:babysteps_app/widgets/common.dart';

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

  @override
  Widget build(BuildContext context) {
    final AppController ctrl = context.watch<AppController>();

    if (!ctrl.hydrated) {
      return const DreamCanvas(
        child: Scaffold(
          backgroundColor: Colors.transparent,
          body: Center(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: <Widget>[
                BrandLogo(fontSize: 30),
                SizedBox(height: 16),
                CircularProgressIndicator(color: AppColors.her),
              ],
            ),
          ),
        ),
      );
    }

    if (!ctrl.isLoggedIn) {
      return WelcomeScreen(
        onAuthenticated: ({required bool goToConnect}) {
          setState(() => _showConnect = goToConnect);
        },
      );
    }

    if (_showConnect) {
      return ConnectPartnerScreen(
        onDone: () => setState(() => _showConnect = false),
      );
    }

    return AppShell(
      onNavigateConnect: () => setState(() => _showConnect = true),
    );
  }
}
