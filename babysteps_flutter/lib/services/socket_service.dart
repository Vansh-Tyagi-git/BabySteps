import 'package:socket_io_client/socket_io_client.dart' as io;

typedef MessageCallback = void Function(Map<String, dynamic> data);
typedef TypingCallback = void Function(String userId, bool isTyping);
typedef ReadReceiptCallback = void Function(List<String> messageIds);
typedef ReactionCallback = void Function(String messageId, String? emoji);
typedef PresenceCallback = void Function(String userId, bool online);
typedef SyncCallback = void Function(String scope);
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
          .setTransports(<String>['websocket', 'polling'])
          .setAuth(<String, dynamic>{'token': token})
          .enableAutoConnect()
          .enableReconnection()
          .build(),
    );

    socket.onConnect((_) {
      _connected = true;
      onConnectionChanged?.call();
    });

    socket.onDisconnect((_) {
      _connected = false;
      onConnectionChanged?.call();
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
        onSyncUpdated?.call(data['scope'] as String? ?? 'all');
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
  }

  void sendMessage({required String id, required String text}) {
    _socket?.emit('chat:send', <String, dynamic>{'id': id, 'text': text});
  }

  void sendTyping(bool isTyping) {
    _socket?.emit('chat:typing', <String, dynamic>{'isTyping': isTyping});
  }

  void sendReadReceipts(List<String> messageIds) {
    if (messageIds.isEmpty) return;
    _socket?.emit('chat:read', <String, dynamic>{'messageIds': messageIds});
  }

  void sendReaction(String messageId, String? emoji) {
    _socket?.emit('chat:react', <String, dynamic>{
      'messageId': messageId,
      'emoji': emoji,
    });
  }

  void refreshRoom() {
    _socket?.emit('room:refresh');
  }

  void disconnect() {
    _socket?.dispose();
    _socket = null;
    _connected = false;
  }
}
