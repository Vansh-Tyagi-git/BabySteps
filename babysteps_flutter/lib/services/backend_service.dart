import 'dart:convert';

import 'package:http/http.dart' as http;

import 'package:babysteps_app/services/api_config.dart';

class ApiException implements Exception {
  const ApiException(this.message, {this.statusCode});

  final String message;
  final int? statusCode;

  @override
  String toString() => message;
}

/// REST client for the custom Node.js + Express + Supabase backend.
class BackendService {
  BackendService({String? baseUrl})
      : _baseUrl = ApiConfig.normalize(baseUrl ?? ApiConfig.defaultBaseUrl);

  String _baseUrl;
  String? _token;

  String get baseUrl => _baseUrl;
  String? get token => _token;
  bool get hasSession => _token != null && _token!.isNotEmpty;

  void configure({String? baseUrl, String? token}) {
    if (baseUrl != null) {
      _baseUrl = ApiConfig.normalize(baseUrl);
    }
    if (token != null) {
      _token = token.isEmpty ? null : token;
    }
  }

  void clearSession() {
    _token = null;
  }

  Map<String, String> _headers() => <String, String>{
        'Content-Type': 'application/json',
        if (_token != null) 'Authorization': 'Bearer $_token',
      };

  Uri _uri(String path) => Uri.parse('$_baseUrl$path');

  Future<Map<String, dynamic>> _decode(http.Response res) async {
    Map<String, dynamic> body = <String, dynamic>{};
    if (res.body.isNotEmpty) {
      final dynamic parsed = jsonDecode(res.body);
      if (parsed is Map<String, dynamic>) {
        body = parsed;
      }
    }
    if (res.statusCode >= 400) {
      throw ApiException(
        body['error'] as String? ?? 'Request failed (${res.statusCode})',
        statusCode: res.statusCode,
      );
    }
    return body;
  }

  Future<bool> healthCheck() async {
    try {
      final http.Response res =
          await http.get(_uri('/health')).timeout(const Duration(seconds: 5));
      return res.statusCode == 200;
    } catch (_) {
      return false;
    }
  }

  // ── Auth ──────────────────────────────────────────────────

  Future<Map<String, dynamic>> signup({
    required String name,
    required String email,
    required String password,
    String deviceLabel = 'Android App',
  }) async {
    final http.Response res = await http
        .post(
          _uri('/api/auth/signup'),
          headers: _headers(),
          body: jsonEncode(<String, dynamic>{
            'name': name,
            'email': email,
            'password': password,
            'deviceLabel': deviceLabel,
          }),
        )
        .timeout(const Duration(seconds: 12));
    return _decode(res);
  }

  Future<Map<String, dynamic>> login({
    required String email,
    required String password,
    String deviceLabel = 'Android App',
  }) async {
    final http.Response res = await http
        .post(
          _uri('/api/auth/login'),
          headers: _headers(),
          body: jsonEncode(<String, dynamic>{
            'email': email,
            'password': password,
            'deviceLabel': deviceLabel,
          }),
        )
        .timeout(const Duration(seconds: 12));
    return _decode(res);
  }

  Future<void> logout() async {
    if (!hasSession) return;
    try {
      await http
          .post(_uri('/api/auth/logout'), headers: _headers())
          .timeout(const Duration(seconds: 6));
    } catch (_) {
      // Clear local session even if offline.
    }
    clearSession();
  }

  // ── Partner ───────────────────────────────────────────────

  Future<Map<String, dynamic>> getInvites() async {
    final http.Response res = await http
        .get(_uri('/api/partner/invites'), headers: _headers())
        .timeout(const Duration(seconds: 10));
    return _decode(res);
  }

  Future<Map<String, dynamic>> sendInvite({
    required String email,
    required String nickname,
    required String pronouns,
  }) async {
    final http.Response res = await http
        .post(
          _uri('/api/partner/invite'),
          headers: _headers(),
          body: jsonEncode(<String, dynamic>{
            'email': email,
            'nickname': nickname,
            'pronouns': pronouns,
          }),
        )
        .timeout(const Duration(seconds: 10));
    return _decode(res);
  }

  Future<void> cancelInvite() async {
    final http.Response res = await http
        .delete(_uri('/api/partner/invite'), headers: _headers())
        .timeout(const Duration(seconds: 10));
    await _decode(res);
  }

  Future<Map<String, dynamic>> acceptInvite(String inviteId) async {
    final http.Response res = await http
        .post(_uri('/api/partner/invites/$inviteId/accept'), headers: _headers())
        .timeout(const Duration(seconds: 10));
    return _decode(res);
  }

  Future<void> declineInvite(String inviteId) async {
    final http.Response res = await http
        .post(_uri('/api/partner/invites/$inviteId/decline'), headers: _headers())
        .timeout(const Duration(seconds: 10));
    await _decode(res);
  }

  Future<void> disconnectPartner() async {
    final http.Response res = await http
        .delete(_uri('/api/partner'), headers: _headers())
        .timeout(const Duration(seconds: 10));
    await _decode(res);
  }

  // ── Sync & CRUD ───────────────────────────────────────────

  Future<Map<String, dynamic>> fetchSync() async {
    final http.Response res = await http
        .get(_uri('/api/sync'), headers: _headers())
        .timeout(const Duration(seconds: 12));
    return _decode(res);
  }

  Future<void> updateProfile(Map<String, dynamic> patch) async {
    final http.Response res = await http
        .patch(
          _uri('/api/profile'),
          headers: _headers(),
          body: jsonEncode(patch),
        )
        .timeout(const Duration(seconds: 10));
    await _decode(res);
  }

  Future<void> updateSettings(Map<String, dynamic> settings) async {
    final http.Response res = await http
        .patch(
          _uri('/api/settings'),
          headers: _headers(),
          body: jsonEncode(settings),
        )
        .timeout(const Duration(seconds: 10));
    await _decode(res);
  }

  Future<void> markNotificationRead(String id) async {
    await http
        .post(_uri('/api/notifications/$id/read'), headers: _headers())
        .timeout(const Duration(seconds: 8));
  }

  Future<void> markAllNotificationsRead() async {
    await http
        .post(_uri('/api/notifications/read-all'), headers: _headers())
        .timeout(const Duration(seconds: 8));
  }

  Future<void> upsertGoal(Map<String, dynamic> goalJson) async {
    final http.Response res = await http
        .post(
          _uri('/api/goals'),
          headers: _headers(),
          body: jsonEncode(goalJson),
        )
        .timeout(const Duration(seconds: 10));
    await _decode(res);
  }

  Future<void> deleteGoal(String id) async {
    await http
        .delete(_uri('/api/goals/$id'), headers: _headers())
        .timeout(const Duration(seconds: 10));
  }

  Future<void> addGoalUpdate({
    required String goalId,
    required String id,
    required String text,
  }) async {
    final http.Response res = await http
        .post(
          _uri('/api/goals/$goalId/updates'),
          headers: _headers(),
          body: jsonEncode(<String, dynamic>{'id': id, 'text': text}),
        )
        .timeout(const Duration(seconds: 10));
    await _decode(res);
  }

  Future<void> upsertTask(Map<String, dynamic> taskJson) async {
    final http.Response res = await http
        .post(
          _uri('/api/tasks'),
          headers: _headers(),
          body: jsonEncode(taskJson),
        )
        .timeout(const Duration(seconds: 10));
    await _decode(res);
  }

  Future<void> deleteTask(String id) async {
    await http
        .delete(_uri('/api/tasks/$id'), headers: _headers())
        .timeout(const Duration(seconds: 10));
  }

  Future<void> createBet(Map<String, dynamic> betJson) async {
    final http.Response res = await http
        .post(
          _uri('/api/bets'),
          headers: _headers(),
          body: jsonEncode(betJson),
        )
        .timeout(const Duration(seconds: 10));
    await _decode(res);
  }

  Future<void> patchBet(String id, Map<String, dynamic> patch) async {
    final http.Response res = await http
        .patch(
          _uri('/api/bets/$id'),
          headers: _headers(),
          body: jsonEncode(patch),
        )
        .timeout(const Duration(seconds: 10));
    await _decode(res);
  }

  Future<void> sendEncouragement(String text, String emoji) async {
    final http.Response res = await http
        .post(
          _uri('/api/encouragements'),
          headers: _headers(),
          body: jsonEncode(<String, dynamic>{'text': text, 'emoji': emoji}),
        )
        .timeout(const Duration(seconds: 10));
    await _decode(res);
  }

  // ── Chat Offline Relay ────────────────────────────────────

  Future<Map<String, dynamic>> fetchPendingMessages() async {
    final http.Response res = await http
        .get(_uri('/api/chat/pending'), headers: _headers())
        .timeout(const Duration(seconds: 10));
    return _decode(res);
  }

  Future<Map<String, dynamic>> sendChatMessage({
    required String id,
    required String text,
  }) async {
    final http.Response res = await http
        .post(
          _uri('/api/chat/send'),
          headers: _headers(),
          body: jsonEncode(<String, dynamic>{'id': id, 'text': text}),
        )
        .timeout(const Duration(seconds: 12));
    return _decode(res);
  }

  Future<void> ackMessages(List<String> messageIds) async {
    if (messageIds.isEmpty) return;
    await http
        .post(
          _uri('/api/chat/ack'),
          headers: _headers(),
          body: jsonEncode(<String, dynamic>{'messageIds': messageIds}),
        )
        .timeout(const Duration(seconds: 8));
  }
}
