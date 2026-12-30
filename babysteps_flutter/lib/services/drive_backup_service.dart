import 'dart:convert';

import 'package:google_sign_in/google_sign_in.dart';
import 'package:http/http.dart' as http;

import 'package:babysteps_app/core/models.dart';

class DriveBackupResult {
  const DriveBackupResult({
    required this.ok,
    required this.message,
    this.messages,
    this.timestamp,
  });

  final bool ok;
  final String message;
  final List<ChatMessage>? messages;
  final String? timestamp;
}

/// Stores and restores chat backups strictly in each user's own hidden
/// Google Drive `appDataFolder` via Google Drive REST API v3.
///
/// Requires the `https://www.googleapis.com/auth/drive.appdata` OAuth scope
/// configured in Google Cloud Console for Android.
class DriveBackupService {
  DriveBackupService()
      : _googleSignIn =  GoogleSignIn(
          scopes: const <String>[
            'email',
            'https://www.googleapis.com/auth/drive.appdata',
          ],
        );

  static const String _backupFileName = 'babysteps_chat_backup.json';
  final GoogleSignIn _googleSignIn;

  Future<Map<String, String>?> _authHeaders() async {
    GoogleSignInAccount? account = _googleSignIn.currentUser;
    account ??= await _googleSignIn.signInSilently();
    account ??= await _googleSignIn.signIn();
    if (account == null) return null;
    return account.authHeaders;
  }

  Future<String?> _findBackupFileId(Map<String, String> headers) async {
    final Uri uri = Uri.https(
      'www.googleapis.com',
      '/drive/v3/files',
      <String, String>{
        'spaces': 'appDataFolder',
        'q': "name = '$_backupFileName' and trashed = false",
        'fields': 'files(id, name, modifiedTime)',
        'pageSize': '1',
      },
    );
    final http.Response res = await http.get(uri, headers: headers);
    if (res.statusCode != 200) return null;
    final Map<String, dynamic> data =
        jsonDecode(res.body) as Map<String, dynamic>;
    final List<dynamic> files = data['files'] as List<dynamic>? ?? <dynamic>[];
    if (files.isEmpty) return null;
    return (files.first as Map<String, dynamic>)['id'] as String?;
  }

  Future<DriveBackupResult> backupChats({
    required List<ChatMessage> messages,
    required String? roomId,
  }) async {
    try {
      final Map<String, String>? headers = await _authHeaders();
      if (headers == null) {
        return const DriveBackupResult(
          ok: false,
          message: 'Google sign-in cancelled.',
        );
      }

      final String now = DateTime.now().toIso8601String();
      final String payload = jsonEncode(<String, dynamic>{
        'version': 1,
        'roomId': roomId,
        'backedUpAt': now,
        'messages': messages.map((ChatMessage m) => m.toJson()).toList(),
      });

      final String? existingId = await _findBackupFileId(headers);

      if (existingId != null) {
        final Uri patchUri = Uri.parse(
          'https://www.googleapis.com/upload/drive/v3/files/$existingId?uploadType=media',
        );
        final http.Response res = await http.patch(
          patchUri,
          headers: <String, String>{
            ...headers,
            'Content-Type': 'application/json',
          },
          body: payload,
        );
        if (res.statusCode >= 400) {
          return DriveBackupResult(
            ok: false,
            message: 'Drive backup failed (${res.statusCode}).',
          );
        }
      } else {
        const String boundary = 'babysteps_drive_boundary';
        final String metadata = jsonEncode(<String, dynamic>{
          'name': _backupFileName,
          'parents': <String>['appDataFolder'],
          'mimeType': 'application/json',
        });
        final String multipartBody = '--$boundary\r\n'
            'Content-Type: application/json; charset=UTF-8\r\n\r\n'
            '$metadata\r\n'
            '--$boundary\r\n'
            'Content-Type: application/json; charset=UTF-8\r\n\r\n'
            '$payload\r\n'
            '--$boundary--';

        final Uri createUri = Uri.parse(
          'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
        );
        final http.Response res = await http.post(
          createUri,
          headers: <String, String>{
            ...headers,
            'Content-Type': 'multipart/related; boundary=$boundary',
          },
          body: multipartBody,
        );
        if (res.statusCode >= 400) {
          return DriveBackupResult(
            ok: false,
            message: 'Drive backup failed (${res.statusCode}).',
          );
        }
      }

      return DriveBackupResult(
        ok: true,
        message: 'Backed up ${messages.length} messages to Google Drive.',
        timestamp: now,
      );
    } catch (e) {
      return DriveBackupResult(
        ok: false,
        message: 'Google Drive backup failed: $e',
      );
    }
  }

  Future<DriveBackupResult> restoreChats() async {
    try {
      final Map<String, String>? headers = await _authHeaders();
      if (headers == null) {
        return const DriveBackupResult(
          ok: false,
          message: 'Google sign-in cancelled.',
        );
      }

      final String? fileId = await _findBackupFileId(headers);
      if (fileId == null) {
        return const DriveBackupResult(
          ok: false,
          message: 'No babysteps chat backup found in Google Drive.',
        );
      }

      final Uri downloadUri = Uri.parse(
        'https://www.googleapis.com/drive/v3/files/$fileId?alt=media',
      );
      final http.Response res = await http.get(downloadUri, headers: headers);
      if (res.statusCode != 200) {
        return DriveBackupResult(
          ok: false,
          message: 'Restore failed (${res.statusCode}).',
        );
      }

      final Map<String, dynamic> decoded =
          jsonDecode(res.body) as Map<String, dynamic>;
      final List<ChatMessage> restored =
          (decoded['messages'] as List<dynamic>? ?? <dynamic>[])
              .map((dynamic e) =>
                  ChatMessage.fromJson(e as Map<String, dynamic>))
              .toList();

      return DriveBackupResult(
        ok: true,
        message: 'Restored ${restored.length} messages from Google Drive.',
        messages: restored,
        timestamp: decoded['backedUpAt'] as String?,
      );
    } catch (e) {
      return DriveBackupResult(
        ok: false,
        message: 'Google Drive restore failed: $e',
      );
    }
  }

  Future<void> signOut() async {
    await _googleSignIn.signOut();
  }
}
