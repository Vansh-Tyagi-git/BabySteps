import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'package:babysteps_app/core/app_controller.dart';
import 'package:babysteps_app/core/models.dart';
import 'package:babysteps_app/core/theme.dart';
import 'package:babysteps_app/core/utils.dart';
import 'package:babysteps_app/screens/bet_arena_screen.dart';
import 'package:babysteps_app/screens/chat_screen.dart';
import 'package:babysteps_app/screens/dashboard_screen.dart';
import 'package:babysteps_app/screens/dreams_screen.dart';
import 'package:babysteps_app/screens/our_dreams_screen.dart';
import 'package:babysteps_app/screens/partner_screen.dart';
import 'package:babysteps_app/screens/settings_screen.dart';
import 'package:babysteps_app/screens/tasks_screen.dart';
import 'package:babysteps_app/services/update_service.dart';
import 'package:babysteps_app/widgets/common.dart';

class _NavDestination {
  const _NavDestination({
    required this.route,
    required this.label,
    required this.icon,
    this.badge,
  });

  final String route;
  final String label;
  final IconData icon;
  final String? badge;
}

const List<_NavDestination> _drawerItems = <_NavDestination>[
  _NavDestination(route: '/dashboard', label: 'Dashboard', icon: Icons.dashboard_rounded),
  _NavDestination(route: '/dreams', label: 'My Dreams', icon: Icons.auto_awesome_rounded),
  _NavDestination(route: '/tasks', label: 'My Tasks', icon: Icons.checklist_rounded),
  _NavDestination(route: '/partner', label: "Partner's Space", icon: Icons.volunteer_activism_rounded),
  _NavDestination(route: '/our-dreams', label: 'Our Dreams', icon: Icons.groups_rounded),
  _NavDestination(route: '/bet-arena', label: 'Bet Arena', icon: Icons.emoji_events_rounded, badge: 'new'),
  _NavDestination(route: '/chat', label: 'Chat', icon: Icons.chat_bubble_rounded),
  _NavDestination(route: '/settings', label: 'Settings', icon: Icons.settings_rounded),
];

class AppShell extends StatefulWidget {
  const AppShell({super.key, this.onNavigateConnect});

  final VoidCallback? onNavigateConnect;

  @override
  State<AppShell> createState() => _AppShellState();
}

class _AppShellState extends State<AppShell> with WidgetsBindingObserver {
  String _route = '/dashboard';
  final List<String> _history = <String>[];
  int _lastToastSeq = 0;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    WidgetsBinding.instance.addPostFrameCallback((_) => _checkForUpdate());
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed && mounted) {
      final AppController ctrl = context.read<AppController>();
      if (ctrl.isLiveSession) {
        ctrl.syncFromBackend();
      }
    }
  }

  Future<void> _checkForUpdate() async {
    if (!mounted) return;
    final String url = context.read<AppController>().apiUrl;
    final AppUpdateInfo? update = await UpdateService.checkForUpdate(url);
    if (update != null && update.hasUpdate && mounted) {
      await UpdateService.showUpdateDialog(context, update);
    }
  }

  void _go(String route) {
    if (route == _route) return;
    setState(() {
      if (route == '/dashboard') {
        _history.clear();
      } else {
        _history.add(_route);
      }
      _route = route;
    });
    if (route == '/chat') {
      context.read<AppController>().markMessagesSeen();
    } else if (route == '/tasks' ||
        route == '/dashboard' ||
        route == '/dreams' ||
        route == '/partner' ||
        route == '/our-dreams') {
      final AppController ctrl = context.read<AppController>();
      if (ctrl.isLiveSession) {
        ctrl.syncFromBackend();
      }
    }
  }

  Future<void> _handleBack() async {
    if (_route != '/dashboard') {
      final String previous =
          _history.isNotEmpty ? _history.removeLast() : '/dashboard';
      setState(() => _route = previous);
      if (previous == '/chat') {
        context.read<AppController>().markMessagesSeen();
      }
      return;
    }
    final AppController appCtrl = context.read<AppController>();
    final bool? shouldLeave = await showDialog<bool>(
      context: context,
      builder: (BuildContext ctx) {
        return Consumer<AppController>(
          builder: (BuildContext _, AppController c, Widget? __) {
            final bool uploading = c.isUploading;
            final bool unsynced = c.hasUnsyncedData;
            if (uploading) {
              return AlertDialog(
                backgroundColor: AppColors.cream,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(24),
                ),
                title: const Row(
                  children: <Widget>[
                    SizedBox(
                      width: 20,
                      height: 20,
                      child: CircularProgressIndicator(
                        strokeWidth: 2.5,
                        color: AppColors.her,
                      ),
                    ),
                    SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        'Data is uploading',
                        style: TextStyle(
                          fontWeight: FontWeight.w900,
                          color: AppColors.ink,
                        ),
                      ),
                    ),
                  ],
                ),
                content: const Text(
                  'Please do not leave — your chats or recent changes are still being saved. Leaving now may cause data to be lost.',
                  style: TextStyle(
                    fontWeight: FontWeight.w600,
                    color: AppColors.mutedFg,
                  ),
                ),
                actions: <Widget>[
                  TextButton(
                    style: TextButton.styleFrom(
                      foregroundColor: AppColors.destructive,
                    ),
                    onPressed: () => Navigator.pop(ctx, true),
                    child: const Text('Leave anyway'),
                  ),
                  ElevatedButton(
                    onPressed: () => Navigator.pop(ctx, false),
                    child: const Text('Wait & Stay'),
                  ),
                ],
              );
            }
            if (unsynced) {
              return AlertDialog(
                backgroundColor: AppColors.cream,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(24),
                ),
                title: const Row(
                  children: <Widget>[
                    Icon(
                      Icons.cloud_off_rounded,
                      color: AppColors.destructive,
                      size: 22,
                    ),
                    SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        'Unsaved data',
                        style: TextStyle(
                          fontWeight: FontWeight.w900,
                          color: AppColors.ink,
                        ),
                      ),
                    ),
                  ],
                ),
                content: const Text(
                  'Some chats or changes have not been pushed to the server yet. Do not leave — your data may be lost.',
                  style: TextStyle(
                    fontWeight: FontWeight.w600,
                    color: AppColors.mutedFg,
                  ),
                ),
                actions: <Widget>[
                  TextButton(
                    style: TextButton.styleFrom(
                      foregroundColor: AppColors.destructive,
                    ),
                    onPressed: () => Navigator.pop(ctx, true),
                    child: const Text('Leave anyway'),
                  ),
                  ElevatedButton(
                    onPressed: () {
                      Navigator.pop(ctx, false);
                      appCtrl.retryPendingSync();
                    },
                    child: const Text('Stay & Retry'),
                  ),
                ],
              );
            }
            return AlertDialog(
              backgroundColor: AppColors.cream,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(24),
              ),
              title: const Text(
                'Confirm leaving',
                style: TextStyle(
                  fontWeight: FontWeight.w900,
                  color: AppColors.ink,
                ),
              ),
              content: const Text(
                'Are you sure you want to leave babysteps.?',
                style: TextStyle(
                  fontWeight: FontWeight.w600,
                  color: AppColors.mutedFg,
                ),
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
            );
          },
        );
      },
    );
    if (shouldLeave == true) {
      await SystemNavigator.pop();
    }
  }

  void _showNotifications(BuildContext context) {
    final AppController ctrl = context.read<AppController>();
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: Colors.transparent,
      builder: (BuildContext ctx) {
        return Consumer<AppController>(
          builder: (BuildContext _, AppController c, Widget? __) {
            return Container(
              padding: const EdgeInsets.fromLTRB(20, 14, 20, 24),
              decoration: const BoxDecoration(
                color: AppColors.cream,
                borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: <Widget>[
                  Container(
                    width: 42,
                    height: 4,
                    decoration: BoxDecoration(
                      color: AppColors.input,
                      borderRadius: BorderRadius.circular(999),
                    ),
                  ),
                  const SizedBox(height: 12),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: <Widget>[
                      const Text(
                        'Notifications',
                        style: TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.w900,
                          color: AppColors.ink,
                        ),
                      ),
                      TextButton(
                        onPressed: c.markAllNotificationsRead,
                        child: const Text('Mark all read'),
                      ),
                    ],
                  ),
                  Flexible(
                    child: ListView.builder(
                      shrinkWrap: true,
                      itemCount: c.state.notifications.length,
                      itemBuilder: (BuildContext _, int i) {
                        final AppNotification n = c.state.notifications[i];
                        return Container(
                          margin: const EdgeInsets.only(bottom: 8),
                          decoration: BoxDecoration(
                            color: n.read
                                ? withOpacityColor(Colors.white, 0.7)
                                : Colors.white,
                            borderRadius: BorderRadius.circular(14),
                            border: Border.all(
                              color: n.read ? AppColors.border : AppColors.herSoft,
                            ),
                          ),
                          child: ListTile(
                            dense: true,
                            leading: Icon(
                              n.read
                                  ? Icons.notifications_none_rounded
                                  : Icons.notifications_active_rounded,
                              color: n.read ? AppColors.mutedFg : AppColors.her,
                            ),
                            title: Text(
                              n.text,
                              style: TextStyle(
                                fontSize: 13,
                                fontWeight:
                                    n.read ? FontWeight.w600 : FontWeight.w800,
                                color: AppColors.ink,
                              ),
                            ),
                            subtitle: Text(
                              formatTime(n.at),
                              style: const TextStyle(fontSize: 11),
                            ),
                            onTap: () {
                              ctrl.markNotificationRead(n.id);
                              Navigator.pop(ctx);
                              _go(n.route);
                            },
                          ),
                        );
                      },
                    ),
                  ),
                ],
              ),
            );
          },
        );
      },
    );
  }

  Widget _buildBody() {
    switch (_route) {
      case '/dreams':
        return const DreamsScreen();
      case '/tasks':
        return const TasksScreen();
      case '/partner':
        return PartnerScreen(onConnect: widget.onNavigateConnect);
      case '/our-dreams':
        return const OurDreamsScreen();
      case '/bet-arena':
        return const BetArenaScreen();
      case '/chat':
        return const ChatScreen();
      case '/settings':
        return SettingsScreen(onConnect: widget.onNavigateConnect);
      case '/dashboard':
      default:
        return DashboardScreen(onNavigate: _go);
    }
  }

  int _bottomIndex() {
    switch (_route) {
      case '/dashboard':
        return 0;
      case '/dreams':
        return 1;
      case '/tasks':
        return 2;
      case '/chat':
        return 3;
      default:
        return 0;
    }
  }

  @override
  Widget build(BuildContext context) {
    final AppController ctrl = context.watch<AppController>();

    if (ctrl.toastSeq != _lastToastSeq && ctrl.pendingToast != null) {
      _lastToastSeq = ctrl.toastSeq;
      final ToastEvent event = ctrl.pendingToast!;
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (!mounted) return;
        ScaffoldMessenger.of(context)
          ..hideCurrentSnackBar()
          ..showSnackBar(
            SnackBar(
              backgroundColor: event.isSuccess ? AppColors.usDeep : AppColors.ink,
              content: Row(
                children: <Widget>[
                  Icon(
                    event.celebrate
                        ? Icons.celebration_rounded
                        : event.isSuccess
                            ? Icons.check_circle_rounded
                            : Icons.auto_awesome_rounded,
                    color: Colors.white,
                    size: 18,
                  ),
                  const SizedBox(width: 8),
                  Expanded(child: Text(event.message)),
                ],
              ),
            ),
          );
      });
    }

    final int unreadN = ctrl.unreadNotifications;
    final int unreadM = ctrl.unreadMessages;
    final bool isHome = _route == '/dashboard';

    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (bool didPop, Object? _) {
        if (!didPop) {
          _handleBack();
        }
      },
      child: DreamCanvas(
        child: Scaffold(
          backgroundColor: Colors.transparent,
          appBar: AppBar(
            leading: isHome
                ? null
                : IconButton(
                    tooltip: 'Back',
                    onPressed: _handleBack,
                    icon: const Icon(Icons.arrow_back_rounded),
                  ),
            title: const BrandLogo(fontSize: 21),
          actions: <Widget>[
            Stack(
              children: <Widget>[
                IconButton(
                  tooltip: 'Notifications',
                  onPressed: () => _showNotifications(context),
                  icon: const Icon(Icons.notifications_rounded),
                ),
                if (unreadN > 0)
                  Positioned(
                    right: 8,
                    top: 8,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1),
                      decoration: const BoxDecoration(
                        color: AppColors.her,
                        shape: BoxShape.circle,
                      ),
                      child: Text(
                        '$unreadN',
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 10,
                          fontWeight: FontWeight.w900,
                        ),
                      ),
                    ),
                  ),
              ],
            ),
            Padding(
              padding: const EdgeInsets.only(right: 12),
              child: GestureDetector(
                onTap: () => _go('/settings'),
                child: AppAvatar(
                  name: ctrl.state.profile.name,
                  assetPath: ctrl.state.profile.avatar,
                  size: 36,
                  bg: AppColors.mineSoft,
                  fg: AppColors.mineDeep,
                ),
              ),
            ),
          ],
        ),
        drawer: Drawer(
          backgroundColor: AppColors.cream,
          child: SafeArea(
            child: Column(
              children: <Widget>[
                Padding(
                  padding: const EdgeInsets.fromLTRB(20, 14, 16, 10),
                  child: Row(
                    children: <Widget>[
                      const BrandLogo(fontSize: 23),
                      const Spacer(),
                      IconButton(
                        onPressed: () => Navigator.pop(context),
                        icon: const Icon(Icons.close_rounded),
                      ),
                    ],
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
                  child: SoftCard(
                    padding: const EdgeInsets.all(12),
                    radius: 18,
                    child: Row(
                      children: <Widget>[
                        AppAvatar(
                          name: ctrl.state.profile.name,
                          assetPath: ctrl.state.profile.avatar,
                          size: 40,
                          bg: AppColors.mineSoft,
                          fg: AppColors.mineDeep,
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: <Widget>[
                              Text(
                                ctrl.state.profile.nickname,
                                style: const TextStyle(
                                  fontWeight: FontWeight.w900,
                                  fontSize: 14,
                                ),
                              ),
                              Text(
                                '${ctrl.state.streak} day streak',
                                style: const TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w700,
                                  color: AppColors.mutedFg,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
                Expanded(
                  child: ListView(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                    children: _drawerItems.map((_NavDestination item) {
                      final bool active = _route == item.route;
                      final bool showChatBadge =
                          item.route == '/chat' && unreadM > 0;
                      return Container(
                        margin: const EdgeInsets.only(bottom: 2),
                        decoration: BoxDecoration(
                          color: active ? Colors.white : Colors.transparent,
                          borderRadius: BorderRadius.circular(14),
                        ),
                        child: ListTile(
                          dense: true,
                          leading: Icon(
                            item.icon,
                            color: active ? AppColors.her : AppColors.mutedFg,
                          ),
                          title: Text(
                            item.label,
                            style: TextStyle(
                              fontWeight: active ? FontWeight.w900 : FontWeight.w700,
                              color: active ? AppColors.ink : AppColors.mutedFg,
                            ),
                          ),
                          trailing: showChatBadge
                              ? StatusPill(label: '$unreadM', tone: PillTone.pink)
                              : item.badge != null
                                  ? StatusPill(label: item.badge!, tone: PillTone.green)
                                  : null,
                          onTap: () {
                            Navigator.pop(context);
                            _go(item.route);
                          },
                        ),
                      );
                    }).toList(),
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 4, 16, 12),
                  child: OutlinedButton.icon(
                    style: OutlinedButton.styleFrom(
                      minimumSize: const Size.fromHeight(44),
                    ),
                    onPressed: () {
                      Navigator.pop(context);
                      ctrl.logout();
                    },
                    icon: const Icon(Icons.logout_rounded, size: 18),
                    label: const Text('Log out'),
                  ),
                ),
              ],
            ),
          ),
        ),
        body: AnimatedSwitcher(
          duration: const Duration(milliseconds: 220),
          child: KeyedSubtree(
            key: ValueKey<String>(_route),
            child: _buildBody(),
          ),
        ),
        bottomNavigationBar: NavigationBar(
          backgroundColor: withOpacityColor(Colors.white, 0.94),
          indicatorColor: AppColors.herSoft,
          selectedIndex: _bottomIndex(),
          onDestinationSelected: (int index) {
            switch (index) {
              case 0:
                _go('/dashboard');
              case 1:
                _go('/dreams');
              case 2:
                _go('/tasks');
              case 3:
                _go('/chat');
            }
          },
          destinations: <NavigationDestination>[
            const NavigationDestination(
              icon: Icon(Icons.dashboard_outlined),
              selectedIcon: Icon(Icons.dashboard_rounded, color: AppColors.herDeep),
              label: 'Home',
            ),
            const NavigationDestination(
              icon: Icon(Icons.auto_awesome_outlined),
              selectedIcon: Icon(Icons.auto_awesome_rounded, color: AppColors.herDeep),
              label: 'Dreams',
            ),
            const NavigationDestination(
              icon: Icon(Icons.checklist_rounded),
              selectedIcon: Icon(Icons.checklist_rounded, color: AppColors.herDeep),
              label: 'Tasks',
            ),
            NavigationDestination(
              icon: Badge(
                isLabelVisible: unreadM > 0,
                label: Text('$unreadM'),
                backgroundColor: AppColors.her,
                child: const Icon(Icons.chat_bubble_outline_rounded),
              ),
              selectedIcon: const Icon(Icons.chat_bubble_rounded, color: AppColors.herDeep),
              label: 'Chat',
            ),
          ],
        ),
      ),
    ),
    );
  }
}
