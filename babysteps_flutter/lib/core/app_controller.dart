import 'dart:async';
import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:babysteps_app/core/models.dart';
import 'package:babysteps_app/core/seed_data.dart';
import 'package:babysteps_app/core/utils.dart';
import 'package:babysteps_app/services/api_config.dart';
import 'package:babysteps_app/services/backend_service.dart';
import 'package:babysteps_app/services/drive_backup_service.dart';
import 'package:babysteps_app/services/notification_service.dart';
import 'package:babysteps_app/services/push_service.dart';
import 'package:babysteps_app/services/socket_service.dart';

class AuthResult {
  const AuthResult({required this.ok, this.error, this.goToConnect = false});

  final bool ok;
  final String? error;
  final bool goToConnect;
}

class ToastEvent {
  const ToastEvent(this.message, {this.isSuccess = false, this.celebrate = false});

  final String message;
  final bool isSuccess;
  final bool celebrate;
}

class AppController extends ChangeNotifier {
  AppController({AppData? initialState})
      : _state = initialState ?? createEmptyState();

  AppData _state;
  bool _hydrated = false;
  bool _typing = false;
  bool _partnerOnline = false;
  bool _driveBusy = false;
  String _apiUrl = ApiConfig.defaultBaseUrl;
  String? _currentUserId;
  String? _roomId;
  String? _partnerId;
  String? _lastDriveBackupAt;
  List<Map<String, dynamic>> _incomingInvites = <Map<String, dynamic>>[];
  List<Map<String, dynamic>> _outgoingInvites = <Map<String, dynamic>>[];
  Timer? _typingStopTimer;
  Timer? _chatPollTimer;
  bool _chatOpen = false;
  bool _initialSyncDone = false;
  final Set<String> _knownPartnerGoalIds = <String>{};
  int _pendingUploads = 0;
  bool _hasUnsyncedChanges = false;
  final Set<String> _unsyncedMessageIds = <String>{};
  ToastEvent? _pendingToast;
  int _toastSeq = 0;

  final BackendService _backend = BackendService();
  final SocketService _socket = SocketService();
  final DriveBackupService _drive = DriveBackupService();

  AppData get state => _state;
  bool get hydrated => _hydrated;
  bool get typing => _typing;
  bool get partnerOnline => _partnerOnline;
  bool get socketConnected => _socket.isConnected;
  bool get isLiveSession => _backend.hasSession;
  bool get driveBusy => _driveBusy;
  int get pendingUploads => _pendingUploads;
  bool get isUploading => _pendingUploads > 0;
  bool get hasUnsyncedData =>
      _pendingUploads > 0 ||
      _unsyncedMessageIds.isNotEmpty ||
      _hasUnsyncedChanges;
  String get apiUrl => _apiUrl;
  String? get roomId => _roomId;
  String? get lastDriveBackupAt => _lastDriveBackupAt;
  List<Map<String, dynamic>> get incomingInvites => _incomingInvites;
  List<Map<String, dynamic>> get outgoingInvites => _outgoingInvites;
  bool get isLoggedIn => _state.sessionEmail != null;
  bool get isPartnerConnected => _state.partner.status == PartnerStatus.connected;
  ToastEvent? get pendingToast => _pendingToast;
  int get toastSeq => _toastSeq;

  int get unreadNotifications =>
      _state.notifications.where((AppNotification n) => !n.read).length;

  int get unreadMessages =>
      _state.messages.where((ChatMessage m) => m.from == 'partner' && !m.seen).length;

  void _emitToast(String message, {bool isSuccess = false, bool celebrate = false}) {
    _pendingToast = ToastEvent(message, isSuccess: isSuccess, celebrate: celebrate);
    _toastSeq += 1;
    notifyListeners();
  }

  Future<void> hydrate() async {
    _bindSocketHandlers();
    try {
      final SharedPreferences prefs = await SharedPreferences.getInstance();
      // In production builds, always use the configured build-time endpoint
      // and ignore any saved dev override.
      _apiUrl = kReleaseMode
          ? ApiConfig.defaultBaseUrl
          : (prefs.getString(ApiConfig.prefBaseUrl) ?? ApiConfig.defaultBaseUrl);
      final String? savedToken = prefs.getString(ApiConfig.prefToken);
      _currentUserId = prefs.getString(ApiConfig.prefUserId);
      _roomId = prefs.getString(ApiConfig.prefRoomId);
      _partnerId = prefs.getString(ApiConfig.prefPartnerId);
      _lastDriveBackupAt = prefs.getString(ApiConfig.prefDriveBackupAt);
      _backend.configure(baseUrl: _apiUrl, token: savedToken ?? '');

      final String? raw = prefs.getString(storageKey);
      if (raw != null && raw.isNotEmpty) {
        final Map<String, dynamic> decoded =
            jsonDecode(raw) as Map<String, dynamic>;
        final AppData parsed = AppData.fromJson(decoded);
        if (parsed.version == stateVersion && isLiveSession) {
          _state = parsed;
        }
      }
      if (isLiveSession) {
        _connectSocket();
        unawaited(syncFromBackend());
      } else {
        // Clear any leftover session without a real backend token
        _state = createEmptyState();
      }
      unawaited(NotificationService.instance.init());
      unawaited(PushService.instance.init());
      if (isLoggedIn) {
        if (_currentUserId != null && _currentUserId!.isNotEmpty) {
          unawaited(PushService.instance.loginUser(_currentUserId!));
        }
        unawaited(NotificationService.instance.syncAllTaskReminders(
          _state.tasks,
          enabled: _state.settings.reminders,
        ));
        unawaited(NotificationService.instance.setDailyStreakReminder(
          enabled: _state.settings.reminders,
          streak: _state.streak,
        ));
      }
    } catch (_) {
      _state = createEmptyState();
    }
    _hydrated = true;
    notifyListeners();
  }

  void _bindSocketHandlers() {
    _socket.onConnectionChanged = () {
      if (_socket.isConnected && isLiveSession) {
        unawaited(_refreshChatMessages());
      }
      notifyListeners();
    };

    _socket.onRoomJoined = (String? roomId, bool partnerOnline) {
      if (roomId != null && roomId.isNotEmpty) {
        _roomId = roomId;
      }
      _partnerOnline = partnerOnline;
      notifyListeners();
    };

    _socket.onPresence = (String userId, bool online) {
      if (userId == _currentUserId) return;
      _partnerOnline = online;
      notifyListeners();
    };

    _socket.onTyping = (String userId, bool isTyping) {
      if (userId == _currentUserId) return;
      _typing = isTyping;
      notifyListeners();
    };

    _socket.onMessage = (Map<String, dynamic> data) {
      final String id = data['id'] as String? ?? uid('msg');
      final String senderId = data['senderId'] as String? ?? '';
      final String from = senderId == _currentUserId ? 'me' : 'partner';
      final String serverAt = data['at'] as String? ?? nowUtcIso();
      _unsyncedMessageIds.remove(id);
      final int existingIdx =
          _state.messages.indexWhere((ChatMessage m) => m.id == id);
      if (existingIdx >= 0) {
        final ChatMessage existing = _state.messages[existingIdx];
        if (existing.at != serverAt) {
          final List<ChatMessage> updated = List<ChatMessage>.of(_state.messages);
          updated[existingIdx] = existing.copyWith(at: serverAt);
          _commit(_state.copyWith(messages: _sortMessages(updated)));
        }
        return;
      }
      final ChatMessage msg = ChatMessage(
        id: id,
        from: from,
        text: data['text'] as String? ?? '',
        at: serverAt,
        seen: data['seen'] as bool? ?? false,
        reaction: data['reaction'] as String?,
      );
      _commit(
        _state.copyWith(
          messages: _sortMessages(<ChatMessage>[..._state.messages, msg]),
        ),
      );
      if (from == 'partner') {
        unawaited(_backend.ackMessages(<String>[id]));
        if (_state.settings.inAppNotifications) {
          unawaited(NotificationService.instance.showChatNotification(
            senderName: _state.partner.nickname,
            message: msg.text,
          ));
        }
      }
    };

    _socket.onRead = (List<String> messageIds) {
      final Set<String> idSet = messageIds.toSet();
      final List<ChatMessage> updated = _state.messages.map((ChatMessage m) {
        if (m.from == 'me' && idSet.contains(m.id)) {
          return m.copyWith(seen: true);
        }
        return m;
      }).toList();
      _commit(_state.copyWith(messages: updated));
    };

    _socket.onReaction = (String messageId, String? emoji) {
      final List<ChatMessage> updated = _state.messages.map((ChatMessage m) {
        if (m.id != messageId) return m;
        return m.copyWith(reaction: emoji);
      }).toList();
      _commit(_state.copyWith(messages: updated));
    };

    _socket.onSyncUpdated = (Map<String, dynamic> data) {
      final String scope = data['scope'] as String? ?? 'all';
      final String byUserId = data['byUserId'] as String? ?? '';
      final String title = data['title'] as String? ?? '';
      final String partnerName = _state.partner.nickname.isNotEmpty
          ? _state.partner.nickname
          : 'Your partner';
      if (byUserId.isNotEmpty &&
          byUserId != _currentUserId &&
          _state.settings.inAppNotifications) {
        if (scope == 'encouragements') {
          unawaited(NotificationService.instance.showAlertNotification(
            title: '$partnerName sent a cheer!',
            body: title.isNotEmpty ? title : 'Open babysteps. to read it.',
          ));
        } else if (scope == 'bets') {
          unawaited(NotificationService.instance.showAlertNotification(
            title: 'New challenge from $partnerName',
            body: title.isNotEmpty ? title : 'Open Bet Arena to respond.',
          ));
        } else if (scope == 'goal_update') {
          unawaited(NotificationService.instance.showAlertNotification(
            title: '$partnerName cheered on a dream!',
            body: title.isNotEmpty ? title : 'Open babysteps. to see it.',
          ));
        } else if (scope == 'tasks' &&
            (data['action'] as String? ?? '') == 'created') {
          unawaited(NotificationService.instance.showAlertNotification(
            title: '$partnerName added a task',
            body: title.isNotEmpty ? title : 'Open Tasks to view it.',
          ));
        }
      }
      unawaited(syncFromBackend());
    };

    _socket.onPartnerConnected = () {
      _emitToast('Partner connected!', isSuccess: true, celebrate: true);
      if (_state.settings.inAppNotifications) {
        unawaited(NotificationService.instance.showAlertNotification(
          title: 'Partner connected!',
          body: 'You can now chat and share dreams in real time.',
        ));
      }
      unawaited(syncFromBackend());
    };

    _socket.onPartnerDisconnected = () {
      _partnerOnline = false;
      _roomId = null;
      _partnerId = null;
      unawaited(syncFromBackend());
    };

    _socket.onPartnerInvite = () {
      _emitToast('You received a partner invitation!');
      if (_state.settings.inAppNotifications) {
        unawaited(NotificationService.instance.showAlertNotification(
          title: 'New partner invitation',
          body: 'Open babysteps. to accept or decline.',
        ));
      }
      unawaited(refreshInvites());
    };
  }

  void _connectSocket() {
    final String? token = _backend.token;
    if (token == null || token.isEmpty) return;
    _socket.connect(baseUrl: _apiUrl, token: token);
  }

  Future<void> _saveBackendPrefs() async {
    try {
      final SharedPreferences prefs = await SharedPreferences.getInstance();
      await prefs.setString(ApiConfig.prefBaseUrl, _apiUrl);
      if (_backend.token != null) {
        await prefs.setString(ApiConfig.prefToken, _backend.token!);
      } else {
        await prefs.remove(ApiConfig.prefToken);
      }
      if (_currentUserId != null) {
        await prefs.setString(ApiConfig.prefUserId, _currentUserId!);
      } else {
        await prefs.remove(ApiConfig.prefUserId);
      }
      if (_roomId != null) {
        await prefs.setString(ApiConfig.prefRoomId, _roomId!);
      } else {
        await prefs.remove(ApiConfig.prefRoomId);
      }
      if (_partnerId != null) {
        await prefs.setString(ApiConfig.prefPartnerId, _partnerId!);
      } else {
        await prefs.remove(ApiConfig.prefPartnerId);
      }
      if (_lastDriveBackupAt != null) {
        await prefs.setString(ApiConfig.prefDriveBackupAt, _lastDriveBackupAt!);
      }
    } catch (_) {
      // Ignore storage error
    }
  }

  Future<void> updateApiUrl(String url) async {
    if (kReleaseMode) return;
    _apiUrl = ApiConfig.normalize(url);
    _backend.configure(baseUrl: _apiUrl);
    await _saveBackendPrefs();
    if (isLiveSession) {
      _connectSocket();
    }
    _emitToast('Backend URL saved.', isSuccess: true);
  }

  Future<bool> testBackendHealth() => _backend.healthCheck();

  Future<void> syncFromBackend() async {
    if (!isLiveSession) return;
    try {
      final Map<String, dynamic> data = await _backend.fetchSync();
      final Map<String, dynamic>? userMap =
          data['user'] as Map<String, dynamic>?;
      final Map<String, dynamic>? partnerMap =
          data['partner'] as Map<String, dynamic>?;
      _roomId = data['roomId'] as String?;
      _partnerId = partnerMap?['id'] as String?;
      if (data.containsKey('partnerOnline')) {
        _partnerOnline = data['partnerOnline'] as bool? ?? false;
      }
      await _saveBackendPrefs();

      final PartnerState nextPartner = partnerMap != null
          ? PartnerState(
              status: PartnerStatus.connected,
              email: partnerMap['email'] as String? ?? '',
              nickname: partnerMap['nickname'] as String? ?? '',
              name: partnerMap['name'] as String? ?? '',
              pronouns: _state.partner.pronouns,
              avatar: partnerMap['avatar'] as String? ?? '',
              invitedAt: null,
            )
          : _state.partner.status == PartnerStatus.pending
              ? _state.partner
              : PartnerState.empty;

      final List<Goal> goals =
          (data['goals'] as List<dynamic>? ?? <dynamic>[])
              .map((dynamic e) => Goal.fromJson(e as Map<String, dynamic>))
              .toList();
      final List<TaskItem> tasks =
          (data['tasks'] as List<dynamic>? ?? <dynamic>[])
              .map((dynamic e) => TaskItem.fromJson(e as Map<String, dynamic>))
              .toList();
      final List<BetItem> bets =
          (data['bets'] as List<dynamic>? ?? <dynamic>[])
              .map((dynamic e) => BetItem.fromJson(e as Map<String, dynamic>))
              .toList();
      final List<Encouragement> encouragements =
          (data['encouragements'] as List<dynamic>? ?? <dynamic>[])
              .map((dynamic e) =>
                  Encouragement.fromJson(e as Map<String, dynamic>))
              .toList();
      final List<AppNotification> notifications =
          (data['notifications'] as List<dynamic>? ?? <dynamic>[])
              .map((dynamic e) =>
                  AppNotification.fromJson(e as Map<String, dynamic>))
              .toList();

      final List<Goal> newPartnerGoals = goals
          .where((Goal g) =>
              g.owner == Owner.partner && !_knownPartnerGoalIds.contains(g.id))
          .toList();
      _knownPartnerGoalIds
        ..clear()
        ..addAll(
          goals.where((Goal g) => g.owner == Owner.partner).map((Goal g) => g.id),
        );

      _commit(
        _state.copyWith(
          profile: userMap != null ? UserProfile.fromJson(userMap) : _state.profile,
          partner: nextPartner,
          streak: (userMap?['streak'] as num?)?.round() ?? _state.streak,
          goals: goals,
          tasks: tasks,
          bets: bets,
          encouragements: encouragements,
          notifications: notifications,
        ),
      );

      if (_initialSyncDone &&
          newPartnerGoals.isNotEmpty &&
          _state.settings.inAppNotifications) {
        final String partnerName = _state.partner.nickname.isNotEmpty
            ? _state.partner.nickname
            : 'Your partner';
        final Goal first = newPartnerGoals.first;
        unawaited(NotificationService.instance.showAlertNotification(
          title: newPartnerGoals.length == 1
              ? '$partnerName added a new dream!'
              : '$partnerName added ${newPartnerGoals.length} new dreams!',
          body: first.title,
        ));
      }
      unawaited(NotificationService.instance.syncAllTaskReminders(
        _state.tasks,
        enabled: _state.settings.reminders,
      ));
      unawaited(NotificationService.instance.setDailyStreakReminder(
        enabled: _state.settings.reminders,
        streak: _state.streak,
      ));

      // Catch up any offline chat messages held in Supabase chat_relay
      await _refreshChatMessages();
      _initialSyncDone = true;
      _hasUnsyncedChanges = false;
    } catch (_) {
      // Offline: keep cached local state.
    }
  }

  List<ChatMessage> _sortMessages(List<ChatMessage> list) {
    final List<ChatMessage> sorted = List<ChatMessage>.of(list);
    sorted.sort((ChatMessage a, ChatMessage b) {
      final int cmp = compareIsoTimestamps(a.at, b.at);
      return cmp != 0 ? cmp : a.id.compareTo(b.id);
    });
    return sorted;
  }

  Future<void> _trackUpload(
    Future<void> Function() task, {
    bool markUnsyncedOnError = true,
  }) async {
    _pendingUploads += 1;
    notifyListeners();
    try {
      await task();
    } catch (_) {
      if (markUnsyncedOnError) {
        _hasUnsyncedChanges = true;
      }
    } finally {
      _pendingUploads = (_pendingUploads - 1).clamp(0, 999999);
      notifyListeners();
    }
  }

  Future<void> retryPendingSync() async {
    if (!isLiveSession) return;
    final List<String> pendingMsgIds = _unsyncedMessageIds.toList();
    for (final String msgId in pendingMsgIds) {
      final int idx =
          _state.messages.indexWhere((ChatMessage m) => m.id == msgId);
      if (idx < 0) {
        _unsyncedMessageIds.remove(msgId);
        continue;
      }
      final ChatMessage msg = _state.messages[idx];
      await _trackUpload(() async {
        final Map<String, dynamic> res =
            await _backend.sendChatMessage(id: msg.id, text: msg.text);
        _unsyncedMessageIds.remove(msg.id);
        final Map<String, dynamic>? saved =
            res['message'] as Map<String, dynamic>?;
        final String? serverAt = saved?['at'] as String?;
        if (serverAt != null && serverAt != msg.at) {
          final List<ChatMessage> updated = _state.messages
              .map((ChatMessage m) =>
                  m.id == msg.id ? m.copyWith(at: serverAt) : m)
              .toList();
          _commit(_state.copyWith(messages: _sortMessages(updated)));
        }
      }, markUnsyncedOnError: false);
    }
    await syncFromBackend();
  }

  Future<void> _refreshChatMessages() async {
    if (!isLiveSession) return;
    try {
      final Map<String, dynamic> pending = await _backend.fetchPendingMessages();
      if (pending.containsKey('partnerOnline')) {
        final bool nextOnline = pending['partnerOnline'] as bool? ?? false;
        if (nextOnline != _partnerOnline) {
          _partnerOnline = nextOnline;
          notifyListeners();
        }
      }
      final List<ChatMessage> relayMsgs =
          (pending['messages'] as List<dynamic>? ?? <dynamic>[])
              .map((dynamic e) => ChatMessage.fromJson(e as Map<String, dynamic>))
              .toList();
      if (relayMsgs.isNotEmpty) {
        final Map<String, ChatMessage> byId = <String, ChatMessage>{
          for (final ChatMessage m in _state.messages) m.id: m,
        };
        bool changed = false;
        final List<ChatMessage> newPartnerMsgs = <ChatMessage>[];
        for (final ChatMessage incoming in relayMsgs) {
          _unsyncedMessageIds.remove(incoming.id);
          final ChatMessage? existing = byId[incoming.id];
          if (existing == null) {
            byId[incoming.id] = incoming;
            changed = true;
            if (incoming.from == 'partner') {
              newPartnerMsgs.add(incoming);
            }
          } else if (existing.at != incoming.at ||
              (incoming.seen && !existing.seen) ||
              incoming.reaction != existing.reaction) {
            byId[incoming.id] = existing.copyWith(
              at: incoming.at,
              seen: existing.seen || incoming.seen,
              reaction: incoming.reaction ?? existing.reaction,
            );
            changed = true;
          }
        }
        if (changed) {
          final List<ChatMessage> merged = _sortMessages(byId.values.toList());
          _commit(_state.copyWith(messages: merged));
          if (_chatOpen) {
            markMessagesSeen();
          } else if (_initialSyncDone &&
              newPartnerMsgs.isNotEmpty &&
              _state.settings.inAppNotifications) {
            final ChatMessage latest = newPartnerMsgs.last;
            unawaited(NotificationService.instance.showChatNotification(
              senderName: _state.partner.nickname,
              message: latest.text,
            ));
          }
        }
      }
    } catch (_) {}
  }

  Future<AuthResult> loginWithBackend(String rawEmail, String password) async {
    try {
      final Map<String, dynamic> res = await _backend.login(
        email: rawEmail.trim().toLowerCase(),
        password: password,
      );
      _applyAuthResponse(res);
      await syncFromBackend();
      return AuthResult(ok: true, goToConnect: res['partner'] == null);
    } on ApiException catch (e) {
      return AuthResult(ok: false, error: e.message);
    } catch (_) {
      return const AuthResult(
        ok: false,
        error: 'Could not connect right now. Please check your internet and try again.',
      );
    }
  }

  Future<AuthResult> signupWithBackend(
    String name,
    String rawEmail,
    String password,
  ) async {
    try {
      final Map<String, dynamic> res = await _backend.signup(
        name: name.trim(),
        email: rawEmail.trim().toLowerCase(),
        password: password,
      );
      _applyAuthResponse(res);
      return const AuthResult(ok: true, goToConnect: true);
    } on ApiException catch (e) {
      return AuthResult(ok: false, error: e.message);
    } catch (_) {
      return const AuthResult(
        ok: false,
        error: 'Could not connect right now. Please check your internet and try again.',
      );
    }
  }

  void _applyAuthResponse(Map<String, dynamic> res) {
    final String token = res['token'] as String? ?? '';
    final Map<String, dynamic> userMap =
        res['user'] as Map<String, dynamic>? ?? <String, dynamic>{};
    final Map<String, dynamic>? partnerMap =
        res['partner'] as Map<String, dynamic>?;
    _currentUserId = userMap['id'] as String?;
    _roomId = res['roomId'] as String?;
    _partnerId = partnerMap?['id'] as String?;
    _backend.configure(baseUrl: _apiUrl, token: token);
    unawaited(_saveBackendPrefs());

    final UserProfile profile = UserProfile.fromJson(userMap);
    final AppData fresh = createFreshData(profile).copyWith(
      streak: (userMap['streak'] as num?)?.round() ?? 0,
      partner: partnerMap != null
          ? PartnerState(
              status: PartnerStatus.connected,
              email: partnerMap['email'] as String? ?? '',
              nickname: partnerMap['nickname'] as String? ?? '',
              name: partnerMap['name'] as String? ?? '',
              pronouns: PartnerPronouns.none,
              avatar: partnerMap['avatar'] as String? ?? '',
              invitedAt: null,
            )
          : PartnerState.empty,
    );
    _commit(fresh);
    _connectSocket();
    if (_currentUserId != null && _currentUserId!.isNotEmpty) {
      unawaited(PushService.instance.loginUser(_currentUserId!));
    }
  }

  Future<void> backupChatsToDrive() async {
    if (_driveBusy) return;
    _driveBusy = true;
    notifyListeners();
    final DriveBackupResult res = await _drive.backupChats(
      messages: _state.messages,
      roomId: _roomId,
    );
    _driveBusy = false;
    if (res.ok && res.timestamp != null) {
      _lastDriveBackupAt = res.timestamp;
      await _saveBackendPrefs();
    }
    _emitToast(res.message, isSuccess: res.ok);
  }

  Future<void> restoreChatsFromDrive() async {
    if (_driveBusy) return;
    _driveBusy = true;
    notifyListeners();
    final DriveBackupResult res = await _drive.restoreChats();
    _driveBusy = false;
    if (res.ok && res.messages != null) {
      final Set<String> ids =
          _state.messages.map((ChatMessage m) => m.id).toSet();
      final List<ChatMessage> merged = _sortMessages(<ChatMessage>[
        ..._state.messages,
        ...res.messages!.where((ChatMessage m) => !ids.contains(m.id)),
      ]);
      _commit(_state.copyWith(messages: merged));
    }
    _emitToast(res.message, isSuccess: res.ok);
  }

  Future<void> _persist() async {
    try {
      final SharedPreferences prefs = await SharedPreferences.getInstance();
      await prefs.setString(storageKey, jsonEncode(_state.toJson()));
    } catch (_) {
      // Keep running in memory if storage fails.
    }
  }

  AppData _withNotification(
    AppData s, {
    required String text,
    required NotificationKind kind,
    required String route,
  }) {
    final AppNotification n = AppNotification(
      id: uid('nt'),
      text: text,
      kind: kind,
      at: DateTime.now().toIso8601String(),
      read: false,
      route: route,
    );
    final List<AppNotification> list = <AppNotification>[n, ...s.notifications];
    return s.copyWith(notifications: list.take(40).toList());
  }

  void _commit(AppData next, {String? toastMessage, bool isSuccess = false, bool celebrate = false}) {
    _state = next;
    if (toastMessage != null) {
      _pendingToast = ToastEvent(toastMessage, isSuccess: isSuccess, celebrate: celebrate);
      _toastSeq += 1;
    }
    notifyListeners();
    unawaited(_persist());
  }

  // ── Auth ──────────────────────────────────────────────────

  void logout() {
    _typingStopTimer?.cancel();
    _chatPollTimer?.cancel();
    _chatOpen = false;
    _typing = false;
    _partnerOnline = false;
    _socket.disconnect();
    if (_backend.hasSession) {
      unawaited(_backend.logout());
    }
    unawaited(NotificationService.instance.syncAllTaskReminders(
      _state.tasks,
      enabled: false,
    ));
    unawaited(NotificationService.instance.setDailyStreakReminder(
      enabled: false,
      streak: 0,
    ));
    unawaited(PushService.instance.logoutUser());
    _unsyncedMessageIds.clear();
    _knownPartnerGoalIds.clear();
    _initialSyncDone = false;
    _hasUnsyncedChanges = false;
    _pendingUploads = 0;
    _currentUserId = null;
    _roomId = null;
    _partnerId = null;
    _incomingInvites = <Map<String, dynamic>>[];
    _outgoingInvites = <Map<String, dynamic>>[];
    unawaited(_saveBackendPrefs());
    _commit(createEmptyState());
  }

  // ── Profile & Partner ─────────────────────────────────────

  Future<void> _pushGoal(Goal goal) async {
    if (!isLiveSession || goal.owner == Owner.partner) return;
    await _trackUpload(() => _backend.upsertGoal(goal.toJson()));
  }

  Future<void> _pushTask(TaskItem task) async {
    if (!isLiveSession || task.owner != Owner.me) return;
    await _trackUpload(() => _backend.upsertTask(task.toJson()));
  }

  Future<void> _pushBetPatch(String id, Map<String, dynamic> patch) async {
    if (!isLiveSession) return;
    await _trackUpload(() => _backend.patchBet(id, patch));
  }

  Future<void> refreshInvites() async {
    if (!isLiveSession) return;
    try {
      final Map<String, dynamic> res = await _backend.getInvites();
      _incomingInvites = (res['incoming'] as List<dynamic>? ?? <dynamic>[])
          .map((dynamic e) => Map<String, dynamic>.from(e as Map))
          .toList();
      _outgoingInvites = (res['outgoing'] as List<dynamic>? ?? <dynamic>[])
          .map((dynamic e) => Map<String, dynamic>.from(e as Map))
          .toList();
      if (_outgoingInvites.isNotEmpty &&
          _state.partner.status == PartnerStatus.none) {
        final Map<String, dynamic> inv = _outgoingInvites.first;
        _state = _state.copyWith(
          partner: PartnerState(
            status: PartnerStatus.pending,
            email: inv['invitee_email'] as String? ?? '',
            nickname: inv['invitee_nickname'] as String? ?? '',
            name: inv['invitee_nickname'] as String? ?? '',
            pronouns: PartnerPronouns.none,
            avatar: '',
            invitedAt: inv['created_at'] as String?,
          ),
        );
      }
      notifyListeners();
    } catch (_) {}
  }

  Future<bool> acceptIncomingInvite(String inviteId) async {
    if (!isLiveSession) return false;
    try {
      await _backend.acceptInvite(inviteId);
      _incomingInvites = <Map<String, dynamic>>[];
      _socket.refreshRoom();
      await syncFromBackend();
      _emitToast('Connected with your partner!', isSuccess: true, celebrate: true);
      return true;
    } on ApiException catch (e) {
      _emitToast(e.message);
      return false;
    } catch (_) {
      _emitToast('Could not accept invitation right now.');
      return false;
    }
  }

  Future<void> declineIncomingInvite(String inviteId) async {
    if (!isLiveSession) return;
    try {
      await _backend.declineInvite(inviteId);
      _incomingInvites = _incomingInvites
          .where((Map<String, dynamic> i) => i['id'] != inviteId)
          .toList();
      notifyListeners();
      _emitToast('Invitation declined.');
    } catch (_) {
      _emitToast('Could not decline invitation.');
    }
  }

  void updateProfile({String? name, String? nickname, String? email}) {
    final UserProfile updated = _state.profile.copyWith(
      name: name ?? _state.profile.name,
      nickname: nickname ?? _state.profile.nickname,
      email: email ?? _state.profile.email,
    );
    _commit(
      _state.copyWith(profile: updated),
      toastMessage: 'Profile saved.',
      isSuccess: true,
    );
    if (isLiveSession) {
      unawaited(
        _trackUpload(
          () => _backend.updateProfile(<String, dynamic>{
            'name': updated.name,
            'nickname': updated.nickname,
          }),
        ),
      );
    }
  }

  void connectPartner(String email, String nickname, PartnerPronouns pronouns) {
    final String cleanEmail = email.trim().toLowerCase();
    final String cleanNick = nickname.trim();
    _commit(
      _state.copyWith(
        partner: PartnerState(
          status: PartnerStatus.pending,
          email: cleanEmail,
          nickname: cleanNick,
          name: cleanNick,
          pronouns: pronouns,
          avatar: '',
          invitedAt: DateTime.now().toIso8601String(),
        ),
      ),
      toastMessage: 'Invitation sent!',
      isSuccess: true,
    );
    if (isLiveSession) {
      unawaited(() async {
        try {
          await _backend.sendInvite(
            email: cleanEmail,
            nickname: cleanNick,
            pronouns: pronouns.name,
          );
          await refreshInvites();
        } on ApiException catch (e) {
          _emitToast(e.message);
        } catch (_) {}
      }());
    }
  }

  void cancelInvite() {
    _outgoingInvites = <Map<String, dynamic>>[];
    _commit(_state.copyWith(partner: PartnerState.empty));
    if (isLiveSession) {
      unawaited(_backend.cancelInvite().catchError((_) {}));
    }
  }

  void disconnectPartner() {
    _typing = false;
    _partnerOnline = false;
    _roomId = null;
    _partnerId = null;
    _commit(_state.copyWith(partner: PartnerState.empty), toastMessage: 'Partner disconnected.');
    if (isLiveSession) {
      unawaited(_backend.disconnectPartner().catchError((_) {}));
    }
  }

  void updatePartnerNickname(String nickname) {
    final String clean = nickname.trim();
    if (clean.isEmpty) return;
    _commit(
      _state.copyWith(partner: _state.partner.copyWith(nickname: clean, name: clean)),
      toastMessage: 'Nickname updated.',
    );
  }

  void updatePartnerPronouns(PartnerPronouns pronouns) {
    _commit(_state.copyWith(partner: _state.partner.copyWith(pronouns: pronouns)));
  }

  void updateSettings(AppSettings settings) {
    _commit(_state.copyWith(settings: settings));
    unawaited(NotificationService.instance.syncAllTaskReminders(
      _state.tasks,
      enabled: settings.reminders,
    ));
    unawaited(NotificationService.instance.setDailyStreakReminder(
      enabled: settings.reminders,
      streak: _state.streak,
    ));
    if (isLiveSession) {
      unawaited(_trackUpload(() => _backend.updateSettings(settings.toJson())));
    }
  }

  // ── Goals ─────────────────────────────────────────────────

  void addGoal({
    required Owner owner,
    required String title,
    required String description,
    required GoalCategory category,
    required String deadline,
    required Priority priority,
    required VisibilityMode visibility,
    required List<String> milestoneTitles,
    String notes = '',
  }) {
    final List<Milestone> milestones = milestoneTitles
        .map((String t) => t.trim())
        .where((String t) => t.isNotEmpty)
        .map((String t) => Milestone(id: uid('ms'), title: t, done: false))
        .toList();
    final Goal goal = Goal(
      id: uid('goal'),
      owner: owner,
      title: title.trim(),
      description: description.trim(),
      category: category,
      deadline: deadline,
      priority: priority,
      visibility: VisibilityMode.shared,
      progress: computeGoalProgress(milestones, 0),
      milestones: milestones,
      notes: notes.trim(),
      createdAt: todayISO(),
      updates: const <GoalUpdate>[],
    );
    _commit(
      _state.copyWith(goals: <Goal>[goal, ..._state.goals]),
      toastMessage: owner == Owner.shared
          ? 'Shared goal created for both of you.'
          : 'Dream saved — one step closer.',
      isSuccess: true,
    );
    unawaited(_pushGoal(goal));
  }

  void deleteGoal(String id) {
    _commit(
      _state.copyWith(
        goals: _state.goals.where((Goal g) => g.id != id).toList(),
      ),
      toastMessage: 'Goal removed.',
    );
    if (isLiveSession) {
      unawaited(_trackUpload(() => _backend.deleteGoal(id)));
    }
  }

  void toggleMilestone(String goalId, String milestoneId) {
    bool checkedNow = false;
    bool completedNow = false;
    Goal? updatedGoal;
    final List<Goal> goals = _state.goals.map((Goal g) {
      if (g.id != goalId) return g;
      final List<Milestone> milestones = g.milestones.map((Milestone m) {
        if (m.id != milestoneId) return m;
        checkedNow = !m.done;
        return m.copyWith(done: !m.done);
      }).toList();
      final int progress = computeGoalProgress(milestones, g.progress);
      completedNow = progress >= 100 && g.progress < 100;
      updatedGoal = g.copyWith(milestones: milestones, progress: progress);
      return updatedGoal!;
    }).toList();
    _commit(
      _state.copyWith(goals: goals),
      toastMessage: checkedNow
          ? (completedNow ? 'Goal complete!' : 'Milestone checked!')
          : null,
      isSuccess: checkedNow,
      celebrate: completedNow,
    );
    if (updatedGoal != null) unawaited(_pushGoal(updatedGoal!));
  }

  void addMilestone(String goalId, String title) {
    final String clean = title.trim();
    if (clean.isEmpty) return;
    Goal? updatedGoal;
    final List<Goal> goals = _state.goals.map((Goal g) {
      if (g.id != goalId) return g;
      final List<Milestone> ms = <Milestone>[
        ...g.milestones,
        Milestone(id: uid('ms'), title: clean, done: false),
      ];
      updatedGoal = g.copyWith(milestones: ms, progress: computeGoalProgress(ms, g.progress));
      return updatedGoal!;
    }).toList();
    _commit(_state.copyWith(goals: goals));
    if (updatedGoal != null) unawaited(_pushGoal(updatedGoal!));
  }

  void removeMilestone(String goalId, String milestoneId) {
    Goal? updatedGoal;
    final List<Goal> goals = _state.goals.map((Goal g) {
      if (g.id != goalId) return g;
      final List<Milestone> ms =
          g.milestones.where((Milestone m) => m.id != milestoneId).toList();
      updatedGoal = g.copyWith(milestones: ms, progress: computeGoalProgress(ms, g.progress));
      return updatedGoal!;
    }).toList();
    _commit(_state.copyWith(goals: goals));
    if (updatedGoal != null) unawaited(_pushGoal(updatedGoal!));
  }

  void setGoalProgress(String goalId, int progress) {
    final int clamped = clampPercent(progress);
    bool completedNow = false;
    Goal? updatedGoal;
    final List<Goal> goals = _state.goals.map((Goal g) {
      if (g.id != goalId) return g;
      if (clamped >= 100 && g.progress < 100) completedNow = true;
      updatedGoal = g.copyWith(progress: clamped);
      return updatedGoal!;
    }).toList();
    _commit(
      _state.copyWith(goals: goals),
      toastMessage: completedNow ? 'Dream completed!' : null,
      isSuccess: completedNow,
      celebrate: completedNow,
    );
    if (updatedGoal != null) unawaited(_pushGoal(updatedGoal!));
  }

  void addGoalUpdate(String goalId, String text, {String author = 'me'}) {
    final String clean = text.trim();
    if (clean.isEmpty) return;
    final GoalUpdate update = GoalUpdate(
      id: uid('gu'),
      author: author,
      text: clean,
      at: DateTime.now().toIso8601String(),
    );
    Goal? updatedGoal;
    final List<Goal> goals = _state.goals.map((Goal g) {
      if (g.id != goalId) return g;
      updatedGoal = g.copyWith(updates: <GoalUpdate>[update, ...g.updates]);
      return updatedGoal!;
    }).toList();
    _commit(
      _state.copyWith(goals: goals),
      toastMessage: author == 'me' ? 'Update shared.' : null,
      isSuccess: true,
    );
    if (isLiveSession) {
      unawaited(
        _trackUpload(
          () => _backend.addGoalUpdate(
            goalId: goalId,
            id: update.id,
            text: clean,
          ),
        ),
      );
    } else if (updatedGoal != null) {
      unawaited(_pushGoal(updatedGoal!));
    }
  }

  // ── Tasks ─────────────────────────────────────────────────

  void addTask({
    required String title,
    required Priority priority,
    required String dueDate,
    required String category,
    required TaskRecurring recurring,
    String? reminder,
    List<String> subtaskTitles = const <String>[],
  }) {
    final TaskItem task = TaskItem(
      id: uid('task'),
      title: title.trim(),
      priority: priority,
      dueDate: dueDate,
      category: category.trim().isEmpty ? 'Personal' : category.trim(),
      completed: false,
      completedAt: null,
      subtasks: subtaskTitles
          .map((String s) => s.trim())
          .where((String s) => s.isNotEmpty)
          .map((String s) => SubTask(id: uid('st'), title: s, done: false))
          .toList(),
      recurring: recurring,
      reminder: (reminder != null && reminder.trim().isNotEmpty) ? reminder.trim() : null,
    );
    _commit(
      _state.copyWith(tasks: <TaskItem>[task, ..._state.tasks]),
      toastMessage: 'Task added.',
      isSuccess: true,
    );
    if (_state.settings.reminders) {
      unawaited(NotificationService.instance.scheduleTaskReminder(task));
    }
    unawaited(_pushTask(task));
  }

  void deleteTask(String id) {
    final int idx = _state.tasks.indexWhere((TaskItem t) => t.id == id);
    if (idx >= 0 && _state.tasks[idx].owner != Owner.me) return;
    _commit(
      _state.copyWith(
        tasks: _state.tasks.where((TaskItem t) => t.id != id).toList(),
      ),
      toastMessage: 'Task removed.',
    );
    unawaited(NotificationService.instance.cancelTaskReminder(id));
    if (isLiveSession) {
      unawaited(_trackUpload(() => _backend.deleteTask(id)));
    }
  }

  void toggleTask(String id) {
    final int existingIdx = _state.tasks.indexWhere((TaskItem t) => t.id == id);
    if (existingIdx >= 0 && _state.tasks[existingIdx].owner != Owner.me) return;
    bool completedNow = false;
    TaskItem? spawned;
    TaskItem? updatedTask;
    final List<TaskItem> tasks = _state.tasks.map((TaskItem t) {
      if (t.id != id) return t;
      completedNow = !t.completed;
      if (completedNow && t.recurring != TaskRecurring.none) {
        final int days = t.recurring == TaskRecurring.daily ? 1 : 7;
        spawned = t.copyWith(
          id: uid('task'),
          completed: false,
          completedAt: null,
          dueDate: addDays(days),
          subtasks: t.subtasks
              .map((SubTask s) => s.copyWith(id: uid('st'), done: false))
              .toList(),
        );
      }
      updatedTask = t.copyWith(
        completed: completedNow,
        completedAt: completedNow ? DateTime.now().toIso8601String() : null,
        subtasks: completedNow
            ? t.subtasks.map((SubTask s) => s.copyWith(done: true)).toList()
            : t.subtasks,
      );
      return updatedTask!;
    }).toList();
    if (spawned != null) tasks.add(spawned!);
    _commit(
      _state.copyWith(tasks: tasks),
      toastMessage: completedNow ? 'Task done!' : null,
      isSuccess: completedNow,
    );
    if (updatedTask != null) {
      if (updatedTask!.completed) {
        unawaited(NotificationService.instance.cancelTaskReminder(updatedTask!.id));
      } else if (_state.settings.reminders) {
        unawaited(NotificationService.instance.scheduleTaskReminder(updatedTask!));
      }
      unawaited(_pushTask(updatedTask!));
    }
    if (spawned != null) {
      if (_state.settings.reminders) {
        unawaited(NotificationService.instance.scheduleTaskReminder(spawned!));
      }
      unawaited(_pushTask(spawned!));
    }
  }

  void toggleSubtask(String taskId, String subtaskId) {
    final int existingIdx =
        _state.tasks.indexWhere((TaskItem t) => t.id == taskId);
    if (existingIdx >= 0 && _state.tasks[existingIdx].owner != Owner.me) return;
    TaskItem? updatedTask;
    final List<TaskItem> tasks = _state.tasks.map((TaskItem t) {
      if (t.id != taskId) return t;
      updatedTask = t.copyWith(
        subtasks: t.subtasks
            .map((SubTask s) => s.id == subtaskId ? s.copyWith(done: !s.done) : s)
            .toList(),
      );
      return updatedTask!;
    }).toList();
    _commit(_state.copyWith(tasks: tasks));
    if (updatedTask != null) unawaited(_pushTask(updatedTask!));
  }

  // ── Bet Arena ─────────────────────────────────────────────

  void addBet({
    required String title,
    required String description,
    required String challenger,
    required String target,
    required String deadline,
    required String reward,
    required bool proofRequired,
    String proofNote = '',
    String notes = '',
  }) {
    final BetItem bet = BetItem(
      id: uid('bet'),
      title: title.trim(),
      description: description.trim(),
      challenger: challenger,
      target: target,
      deadline: deadline,
      reward: reward.trim(),
      proofRequired: proofRequired,
      proofNote: proofNote.trim(),
      proofSubmitted: false,
      notes: notes.trim(),
      status: challenger == target ? BetStatus.active : BetStatus.pending,
      createdAt: todayISO(),
      rewardFulfilled: false,
    );
    _commit(
      _withNotification(
        _state.copyWith(bets: <BetItem>[bet, ..._state.bets]),
        text: target == 'me'
            ? 'New challenge: “${bet.title}”'
            : 'Challenge sent: “${bet.title}”',
        kind: NotificationKind.bet,
        route: '/bet-arena',
      ),
      toastMessage: target == 'me'
          ? 'Challenge created — it is all yours.'
          : 'Challenge sent to your partner.',
      isSuccess: true,
    );
    if (isLiveSession) {
      unawaited(_trackUpload(() => _backend.createBet(bet.toJson())));
    }
  }

  void betRespond(String id, String action) {
    final BetStatus nextStatus = action == 'accept'
        ? BetStatus.active
        : action == 'decline'
            ? BetStatus.declined
            : BetStatus.negotiating;
    final List<BetItem> bets = _state.bets.map((BetItem b) {
      if (b.id != id || b.status != BetStatus.pending) return b;
      return b.copyWith(status: nextStatus);
    }).toList();
    _commit(
      _withNotification(
        _state.copyWith(bets: bets),
        text: action == 'accept'
            ? 'You accepted the challenge. Game on!'
            : action == 'decline'
                ? 'Challenge declined — no hard feelings.'
                : 'You asked to negotiate the terms.',
        kind: NotificationKind.bet,
        route: '/bet-arena',
      ),
      toastMessage: action == 'accept'
          ? 'Challenge accepted. Let’s go!'
          : action == 'decline'
              ? 'Challenge declined kindly.'
              : 'Negotiation requested.',
      isSuccess: action == 'accept',
      celebrate: action == 'accept',
    );
    unawaited(_pushBetPatch(id, <String, dynamic>{'status': nextStatus.name}));
  }

  void betSubmitDone(String id) {
    bool finished = false;
    final List<BetItem> bets = _state.bets.map((BetItem b) {
      if (b.id != id) return b;
      finished = !b.proofRequired;
      return b.copyWith(
        proofSubmitted: true,
        status: b.proofRequired ? b.status : BetStatus.completed,
      );
    }).toList();
    _commit(
      _state.copyWith(bets: bets),
      toastMessage: finished
          ? 'Challenge complete!'
          : 'Proof submitted for your partner to confirm.',
      isSuccess: true,
      celebrate: finished,
    );
    unawaited(_pushBetPatch(id, <String, dynamic>{
      'proofSubmitted': true,
      if (finished) 'status': BetStatus.completed.name,
    }));
  }

  void betConfirm(String id) {
    final List<BetItem> bets = _state.bets
        .map((BetItem b) => b.id == id ? b.copyWith(status: BetStatus.completed) : b)
        .toList();
    _commit(
      _state.copyWith(bets: bets),
      toastMessage: 'Completion confirmed. Challenge won!',
      isSuccess: true,
      celebrate: true,
    );
    unawaited(_pushBetPatch(id, <String, dynamic>{'status': BetStatus.completed.name}));
  }

  void betFulfill(String id) {
    final List<BetItem> bets = _state.bets
        .map((BetItem b) => b.id == id ? b.copyWith(rewardFulfilled: true) : b)
        .toList();
    _commit(
      _state.copyWith(bets: bets),
      toastMessage: 'Reward marked as fulfilled. Everybody wins.',
      isSuccess: true,
      celebrate: true,
    );
    unawaited(_pushBetPatch(id, <String, dynamic>{'rewardFulfilled': true}));
  }

  void betCancel(String id) {
    final List<BetItem> bets = _state.bets
        .map((BetItem b) => b.id == id ? b.copyWith(status: BetStatus.cancelled) : b)
        .toList();
    _commit(_state.copyWith(bets: bets), toastMessage: 'Challenge cancelled.');
    unawaited(_pushBetPatch(id, <String, dynamic>{'status': BetStatus.cancelled.name}));
  }

  // ── Chat ──────────────────────────────────────────────────

  void onChatOpened() {
    _chatOpen = true;
    markMessagesSeen();
    if (isLiveSession) {
      _socket.refreshRoom();
      _socket.checkPresence();
      unawaited(_refreshChatMessages());
    }
    _chatPollTimer?.cancel();
    _chatPollTimer = Timer.periodic(const Duration(seconds: 4), (_) {
      if (!_chatOpen || !isLiveSession) return;
      if (!_socket.isConnected) {
        unawaited(_refreshChatMessages());
      } else {
        _socket.checkPresence();
      }
    });
  }

  void onChatClosed() {
    _chatOpen = false;
    _chatPollTimer?.cancel();
    _chatPollTimer = null;
  }

  void markMessagesSeen() {
    final List<String> unseenIds = _state.messages
        .where((ChatMessage m) => m.from == 'partner' && !m.seen)
        .map((ChatMessage m) => m.id)
        .toList();
    if (unseenIds.isEmpty) return;

    final List<ChatMessage> updated = _state.messages
        .map((ChatMessage m) => m.from == 'partner' ? m.copyWith(seen: true) : m)
        .toList();
    _commit(_state.copyWith(messages: updated));

    if (isLiveSession) {
      _socket.sendReadReceipts(unseenIds);
    }
  }

  void notifyTypingChanged(String text) {
    if (!isLiveSession || !isPartnerConnected) return;
    _socket.sendTyping(text.trim().isNotEmpty);
    _typingStopTimer?.cancel();
    if (text.trim().isNotEmpty) {
      _typingStopTimer = Timer(const Duration(seconds: 2), () {
        _socket.sendTyping(false);
      });
    }
  }

  void sendMessage(String text) {
    final String clean = text.trim();
    if (clean.isEmpty) return;
    final String id = uid('msg');
    final ChatMessage msg = ChatMessage(
      id: id,
      from: 'me',
      text: clean,
      at: nowUtcIso(),
      seen: false,
      reaction: null,
    );
    _commit(
      _state.copyWith(
        messages: _sortMessages(<ChatMessage>[..._state.messages, msg]),
      ),
    );

    if (isLiveSession) {
      _socket.sendTyping(false);
      _unsyncedMessageIds.add(id);
      _pendingUploads += 1;
      notifyListeners();
      bool settled = false;

      void finishUpload({required bool ok, String? serverAt}) {
        if (settled) return;
        settled = true;
        if (ok) {
          _unsyncedMessageIds.remove(id);
          if (serverAt != null) {
            final List<ChatMessage> updated = _state.messages
                .map((ChatMessage m) =>
                    m.id == id ? m.copyWith(at: serverAt) : m)
                .toList();
            _commit(_state.copyWith(messages: _sortMessages(updated)));
          }
        }
        _pendingUploads = (_pendingUploads - 1).clamp(0, 999999);
        notifyListeners();
      }

      Future<void> sendViaRest() async {
        if (settled) return;
        try {
          final Map<String, dynamic> res =
              await _backend.sendChatMessage(id: id, text: clean);
          if (res.containsKey('partnerOnline')) {
            _partnerOnline = res['partnerOnline'] as bool? ?? false;
          }
          final Map<String, dynamic>? saved =
              res['message'] as Map<String, dynamic>?;
          finishUpload(ok: true, serverAt: saved?['at'] as String?);
        } catch (_) {
          finishUpload(ok: false);
          _emitToast('Could not send message. Check your internet connection.');
        }
      }

      if (_socket.isConnected) {
        final Timer fallbackTimer = Timer(
          const Duration(seconds: 3),
          () => unawaited(sendViaRest()),
        );
        _socket.sendMessage(
          id: id,
          text: clean,
          onAck: (bool ok) {
            fallbackTimer.cancel();
            if (ok) {
              finishUpload(ok: true);
            } else {
              unawaited(sendViaRest());
            }
          },
        );
      } else {
        unawaited(sendViaRest());
      }
    }
  }

  void reactToMessage(String id, String emoji) {
    String? nextEmoji;
    final List<ChatMessage> messages = _state.messages.map((ChatMessage m) {
      if (m.id != id) return m;
      nextEmoji = m.reaction == emoji ? null : emoji;
      return m.copyWith(reaction: nextEmoji);
    }).toList();
    _commit(_state.copyWith(messages: messages));
    if (isLiveSession) {
      _socket.sendReaction(id, nextEmoji);
    }
  }

  // ── Notifications ─────────────────────────────────────────

  void markNotificationRead(String id) {
    final List<AppNotification> items = _state.notifications
        .map((AppNotification n) => n.id == id ? n.copyWith(read: true) : n)
        .toList();
    _commit(_state.copyWith(notifications: items));
    if (isLiveSession) {
      unawaited(_trackUpload(() => _backend.markNotificationRead(id)));
    }
  }

  void markAllNotificationsRead() {
    final List<AppNotification> items =
        _state.notifications.map((AppNotification n) => n.copyWith(read: true)).toList();
    _commit(_state.copyWith(notifications: items), toastMessage: 'All caught up.');
    if (isLiveSession) {
      unawaited(_trackUpload(() => _backend.markAllNotificationsRead()));
    }
  }

  // ── Encouragements ────────────────────────────────────────

  void sendEncouragement(String text, {String emoji = '❤️'}) {
    final String clean = text.trim();
    if (clean.isEmpty) return;
    final Encouragement item = Encouragement(
      id: uid('enc'),
      text: clean,
      emoji: emoji,
      at: nowUtcIso(),
    );
    _commit(
      _state.copyWith(
        encouragements: <Encouragement>[item, ..._state.encouragements].take(30).toList(),
      ),
      toastMessage: 'Cheer sent!',
      isSuccess: true,
    );
    if (isLiveSession) {
      unawaited(_trackUpload(() => _backend.sendEncouragement(clean, emoji)));
    }
  }

  Future<void> sendTestNotification() async {
    await NotificationService.instance.showAlertNotification(
      title: 'babysteps. notifications are working!',
      body: 'You will get alerts for new dreams, cheers, and partner chats.',
    );
    _emitToast('Test notification sent! Check your notification shade.', isSuccess: true);
  }

  void showInfo(String message) => _emitToast(message);

  @override
  void dispose() {
    _typingStopTimer?.cancel();
    _chatPollTimer?.cancel();
    _socket.disconnect();
    super.dispose();
  }
}
