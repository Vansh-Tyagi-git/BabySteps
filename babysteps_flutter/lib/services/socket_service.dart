import 'package:flutter/foundation.dart';
import 'package:socket_io_client/socket_io_client.dart' as io;

typedef MessageCallback = void Function(Map<String, dynamic> data);
typedef TypingCallback = void Function(String userId, bool isTyping);
typedef ReadReceiptCallback = void Function(List<String> messageIds);
typedef ReactionCallback = void Function(String messageId, String? emoji);
typedef PresenceCallback = void Function(String userId, bool online);
typedef RoomJoinedCallback = void Function(String? roomId, bool partnerOnline);
typedef SyncCallback = void Function(Map<String, dynamic> data);
typedef VoidEventCallback = void Function();

/// Real-time Socket.IO client for private couple rooms (`pair:<idA>:<idB>`).
class SocketService {
  io.Socket? _socket;
  bool _connected = false;

  bool get isConnected => _connected;

  MessageCallback? onMessage;
  TypingCallback? onTyping;
  ReadReceiptCallback? onRead;
  ReactionCallback? onReaction;
  PresenceCallback? onPresence;
  RoomJoinedCallback? onRoomJoined;
  SyncCallback? onSyncUpdated;
  VoidEventCallback? onPartnerConnected;
  VoidEventCallback? onPartnerDisconnected;
  VoidEventCallback? onPartnerInvite;
  VoidEventCallback? onConnectionChanged;

  void connect({required String baseUrl, required String token}) {
    disconnect();
    final io.Socket socket = io.io(
      baseUrl,
      io.OptionBuilder()
          // Polling-first works reliably through HTTPS proxies (e.g. Render)
          // and upgrades seamlessly to WebSocket.
          .setTransports(<String>['polling', 'websocket'])
          .setAuth(<String, dynamic>{'token': token})
          .setQuery(<String, dynamic>{'token': token})
          .disableAutoConnect()
          .enableForceNewConnection()
          .enableReconnection()
          .setReconnectionAttempts(999999)
          .setReconnectionDelay(1500)
          .setReconnectionDelayMax(10000)
          .build(),
    );

    // Attach ALL listeners BEFORE calling socket.connect() so no initial
    // handshake events (room:joined, presence:update, etc.) are missed.
    socket.onConnect((_) {
      _connected = true;
      onConnectionChanged?.call();
      socket.emit('room:refresh');
    });

    socket.onReconnect((_) {
      _connected = true;
      onConnectionChanged?.call();
      socket.emit('room:refresh');
    });

    socket.onDisconnect((_) {
      _connected = false;
      onConnectionChanged?.call();
    });

    socket.onConnectError((dynamic err) {
      _connected = false;
      if (kDebugMode) {
        debugPrint('Socket connect error: $err');
      }
      onConnectionChanged?.call();
    });

    socket.onError((dynamic err) {
      if (kDebugMode) {
        debugPrint('Socket error: $err');
      }
    });

    socket.on('room:joined', (dynamic data) {
      if (data is Map) {
        onRoomJoined?.call(
          data['roomId'] as String?,
          data['partnerOnline'] as bool? ?? false,
        );
      }
    });

    socket.on('chat:message', (dynamic data) {
      if (data is Map) {
        onMessage?.call(Map<String, dynamic>.from(data));
      }
    });

    socket.on('chat:typing', (dynamic data) {
      if (data is Map) {
        onTyping?.call(
          data['userId'] as String? ?? '',
          data['isTyping'] as bool? ?? false,
        );
      }
    });

    socket.on('chat:read', (dynamic data) {
      if (data is Map && data['messageIds'] is List) {
        final List<String> ids = (data['messageIds'] as List<dynamic>)
            .map((dynamic e) => e.toString())
            .toList();
        onRead?.call(ids);
      }
    });

    socket.on('chat:react', (dynamic data) {
      if (data is Map) {
        onReaction?.call(
          data['messageId'] as String? ?? '',
          data['emoji'] as String?,
        );
      }
    });

    socket.on('presence:update', (dynamic data) {
      if (data is Map) {
        onPresence?.call(
          data['userId'] as String? ?? '',
          data['online'] as bool? ?? false,
        );
      }
    });

    socket.on('sync:updated', (dynamic data) {
      if (data is Map) {
        onSyncUpdated?.call(Map<String, dynamic>.from(data));
      } else {
        onSyncUpdated?.call(const <String, dynamic>{'scope': 'all'});
      }
    });

    socket.on('partner:connected', (_) {
      socket.emit('room:refresh');
      onPartnerConnected?.call();
    });

    socket.on('partner:disconnected', (_) {
      onPartnerDisconnected?.call();
    });

    socket.on('partner:invite', (_) {
      onPartnerInvite?.call();
    });

    _socket = socket;
    socket.connect();
  }

  void sendMessage({
    required String id,
    required String text,
    void Function(bool ok)? onAck,
  }) {
    if (_socket == null || !_connected) {
      onAck?.call(false);
      return;
    }
    _socket!.emitWithAck(
      'chat:send',
      <String, dynamic>{'id': id, 'text': text},
      ack: (dynamic res) {
        final bool ok = res is Map && res['ok'] == true;
        onAck?.call(ok);
      },
    );
  }

  void sendTyping(bool isTyping) {
    if (!_connected) return;
    _socket?.emit('chat:typing', <String, dynamic>{'isTyping': isTyping});
  }

  void sendReadReceipts(List<String> messageIds) {
    if (messageIds.isEmpty || !_connected) return;
    _socket?.emit('chat:read', <String, dynamic>{'messageIds': messageIds});
  }

  void sendReaction(String messageId, String? emoji) {
    if (!_connected) return;
    _socket?.emit('chat:react', <String, dynamic>{
      'messageId': messageId,
      'emoji': emoji,
    });
  }

  void refreshRoom() {
    if (!_connected) return;
    _socket?.emit('room:refresh');
  }

  void checkPresence() {
    if (!_connected) return;
    _socket?.emit('presence:check');
  }

  void disconnect() {
    _socket?.dispose();
    _socket = null;
    _connected = false;
  }
}
