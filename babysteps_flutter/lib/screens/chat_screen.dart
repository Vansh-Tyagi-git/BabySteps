import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'package:babysteps_app/core/app_controller.dart';
import 'package:babysteps_app/core/models.dart';
import 'package:babysteps_app/core/theme.dart';
import 'package:babysteps_app/core/utils.dart';
import 'package:babysteps_app/widgets/common.dart';

class ChatScreen extends StatefulWidget {
  const ChatScreen({super.key});

  @override
  State<ChatScreen> createState() => _ChatScreenState();
}

class _ChatScreenState extends State<ChatScreen> {
  final TextEditingController _msgCtrl = TextEditingController();
  final ScrollController _scrollCtrl = ScrollController();
  AppController? _ctrl;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      _ctrl = context.read<AppController>();
      _ctrl?.onChatOpened();
    });
  }

  @override
  void dispose() {
    _ctrl?.onChatClosed();
    _msgCtrl.dispose();
    _scrollCtrl.dispose();
    super.dispose();
  }

  void _send(AppController ctrl) {
    final String text = _msgCtrl.text.trim();
    if (text.isEmpty) return;
    ctrl.sendMessage(text);
    _msgCtrl.clear();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scrollCtrl.hasClients) {
        _scrollCtrl.animateTo(
          _scrollCtrl.position.maxScrollExtent + 120,
          duration: const Duration(milliseconds: 250),
          curve: Curves.easeOut,
        );
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final AppController ctrl = context.watch<AppController>();
    final PartnerState partner = ctrl.state.partner;
    final List<ChatMessage> messages = List<ChatMessage>.of(ctrl.state.messages)
      ..sort((ChatMessage a, ChatMessage b) {
        final int t = compareIsoTimestamps(a.at, b.at);
        return t != 0 ? t : a.id.compareTo(b.id);
      });

    return Column(
      children: <Widget>[
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 8, 16, 8),
          child: SoftCard(
            radius: 20,
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
            child: Row(
              children: <Widget>[
                Stack(
                  children: <Widget>[
                    AppAvatar(
                      name: partner.name.isNotEmpty ? partner.name : 'P',
                      assetPath: partner.avatar,
                      size: 40,
                    ),
                    Positioned(
                      right: 0,
                      bottom: 0,
                      child: Container(
                        width: 12,
                        height: 12,
                        decoration: BoxDecoration(
                          color: ctrl.partnerOnline
                              ? AppColors.us
                              : AppColors.mutedFg,
                          shape: BoxShape.circle,
                          border: Border.all(color: Colors.white, width: 2),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(width: 11),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: <Widget>[
                      Text(
                        partner.nickname.isNotEmpty
                            ? partner.nickname
                            : 'Your Partner',
                        style: const TextStyle(
                          fontWeight: FontWeight.w900,
                          fontSize: 15,
                        ),
                      ),
                      Text(
                        ctrl.typing
                            ? 'typing…'
                            : !ctrl.isPartnerConnected
                                ? 'Connect a partner to chat'
                                : ctrl.partnerOnline
                                    ? 'Online'
                                    : (!ctrl.socketConnected
                                        ? 'Reconnecting…'
                                        : 'Offline'),
                        style: TextStyle(
                          fontSize: 11.5,
                          fontWeight: FontWeight.w700,
                          color: ctrl.typing
                              ? AppColors.herDeep
                              : ctrl.partnerOnline
                                  ? AppColors.usDeep
                                  : AppColors.mutedFg,
                        ),
                      ),
                    ],
                  ),
                ),
                IconButton(
                  tooltip: 'Back up chats to Google Drive',
                  onPressed: ctrl.driveBusy ? null : ctrl.backupChatsToDrive,
                  icon: ctrl.driveBusy
                      ? const SizedBox(
                          width: 18,
                          height: 18,
                          child: CircularProgressIndicator(strokeWidth: 2),
                        )
                      : const Icon(Icons.cloud_upload_outlined, size: 22),
                ),
              ],
            ),
          ),
        ),
        Expanded(
          child: ListView.builder(
            controller: _scrollCtrl,
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            itemCount: messages.length,
            itemBuilder: (BuildContext _, int i) {
              final ChatMessage m = messages[i];
              final bool mine = m.from == 'me';
              return Align(
                alignment: mine ? Alignment.centerRight : Alignment.centerLeft,
                child: GestureDetector(
                  onLongPress: () => ctrl.reactToMessage(m.id, '💗'),
                  child: Container(
                    constraints: BoxConstraints(
                      maxWidth: MediaQuery.of(context).size.width * 0.76,
                    ),
                    margin: const EdgeInsets.only(bottom: 10),
                    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                    decoration: BoxDecoration(
                      color: mine ? AppColors.her : Colors.white,
                      borderRadius: BorderRadius.only(
                        topLeft: const Radius.circular(18),
                        topRight: const Radius.circular(18),
                        bottomLeft: Radius.circular(mine ? 18 : 4),
                        bottomRight: Radius.circular(mine ? 4 : 18),
                      ),
                      boxShadow: <BoxShadow>[
                        BoxShadow(
                          color: withOpacityColor(AppColors.purple, 0.08),
                          blurRadius: 10,
                          offset: const Offset(0, 4),
                        ),
                      ],
                    ),
                    child: Column(
                      crossAxisAlignment:
                          mine ? CrossAxisAlignment.end : CrossAxisAlignment.start,
                      children: <Widget>[
                        Text(
                          m.text,
                          style: TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.w700,
                            color: mine ? Colors.white : AppColors.ink,
                          ),
                        ),
                        const SizedBox(height: 3),
                        Row(
                          mainAxisSize: MainAxisSize.min,
                          children: <Widget>[
                            Text(
                              formatTime(m.at),
                              style: TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.w600,
                                color: mine
                                    ? withOpacityColor(Colors.white, 0.85)
                                    : AppColors.mutedFg,
                              ),
                            ),
                            if (mine) ...<Widget>[
                              const SizedBox(width: 4),
                              Icon(
                                m.seen
                                    ? Icons.done_all_rounded
                                    : Icons.done_rounded,
                                size: 13.5,
                                color: m.seen
                                    ? Colors.white
                                    : withOpacityColor(Colors.white, 0.72),
                              ),
                            ],
                            if (m.reaction != null) ...<Widget>[
                              const SizedBox(width: 6),
                              Text(m.reaction!, style: const TextStyle(fontSize: 12)),
                            ],
                          ],
                        ),
                      ],
                    ),
                  ),
                ),
              );
            },
          ),
        ),
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 4, 16, 12),
          child: Row(
            children: <Widget>[
              Expanded(
                child: TextField(
                  controller: _msgCtrl,
                  onChanged: ctrl.notifyTypingChanged,
                  decoration: const InputDecoration(
                    hintText: 'Write a sweet note… (long-press to react)',
                  ),
                  onSubmitted: (_) => _send(ctrl),
                ),
              ),
              const SizedBox(width: 8),
              IconButton.filled(
                style: IconButton.styleFrom(
                  backgroundColor: AppColors.her,
                  foregroundColor: Colors.white,
                  minimumSize: const Size(48, 48),
                ),
                onPressed: () => _send(ctrl),
                icon: const Icon(Icons.send_rounded),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
