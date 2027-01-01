import { Client } from '@stomp/stompjs';
import { Paperclip, RotateCcw, Send } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { api, webSocketUrl } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { StatusState } from '../components/StatusState';
import type { ChatMessage, ConversationSummary, DirectoryUser } from '../types';

interface PendingMessage {
  key: string;
  body: string;
  attachmentName?: string;
  failed: boolean;
}

export function MessagesPage() {
  const PAGE_SIZE = 50;
  const { token, user } = useAuth();
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [directory, setDirectory] = useState<DirectoryUser[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [body, setBody] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [attachment, setAttachment] = useState<File | null>(null);
  const [pending, setPending] = useState<PendingMessage[]>([]);
  const attachmentInput = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [socketConnected, setSocketConnected] = useState(false);
  const selectedIdRef = useRef(selectedId);
  selectedIdRef.current = selectedId;
  const historyRef = useRef<HTMLDivElement>(null);

  const selected = useMemo(
    () => conversations.find((conversation) => conversation.id === selectedId) ?? null,
    [conversations, selectedId],
  );
  const matchingUsers = useMemo(() => {
    const query = userSearch.trim().toLowerCase();
    if (!query) return [];
    return directory.filter((person) =>
      `${person.displayName} ${person.role.replace(/_/g, ' ')}`.toLowerCase().includes(query));
  }, [directory, userSearch]);

  const loadConversations = useCallback(async () => {
    if (!token) return;
    const [items, users] = await Promise.all([api.conversations(token), api.messageDirectory(token)]);
    setConversations(items);
    setDirectory(users);
    setSelectedId((current) => current && items.some((item) => item.id === current) ? current : items[0]?.id ?? '');
  }, [token]);

  const loadMessages = useCallback(async (conversationId: string) => {
    if (!token || !conversationId) return;
    const result = await api.conversationMessages(token, conversationId, undefined, PAGE_SIZE);
    if (selectedIdRef.current !== conversationId) return;
    setMessages(result);
    setHasMore(result.length >= PAGE_SIZE);
    const unread = result.filter((message) => message.senderId !== user?.id && !message.readAt);
    await Promise.all(unread.map((message) => api.markMessageRead(token, message.id)));
  }, [PAGE_SIZE, token, user?.id]);

  const loadOlder = useCallback(async () => {
    if (!token || !selectedId || loadingOlder || messages.length === 0) return;
    setLoadingOlder(true);
    setError('');
    try {
      const container = historyRef.current;
      const previousHeight = container?.scrollHeight ?? 0;
      const previousTop = container?.scrollTop ?? 0;
      const older = await api.conversationMessages(token, selectedId, messages[0].id, PAGE_SIZE);
      if (selectedIdRef.current !== selectedId) return;
      const known = new Set(messages.map((message) => message.id));
      const fresh = older.filter((message) => !known.has(message.id));
      setHasMore(older.length >= PAGE_SIZE);
      if (fresh.length) {
        setMessages((items) => [...fresh, ...items]);
        requestAnimationFrame(() => {
          if (container) container.scrollTop = previousTop + (container.scrollHeight - previousHeight);
        });
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Older messages could not be loaded');
    } finally {
      setLoadingOlder(false);
    }
  }, [PAGE_SIZE, loadingOlder, messages, selectedId, token]);

  useEffect(() => {
    setLoading(true);
    setError('');
    loadConversations()
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'Conversations could not be loaded'))
      .finally(() => setLoading(false));
  }, [loadConversations]);

  useEffect(() => {
    if (!selectedId) {
      setMessages([]);
      setHasMore(false);
      setPending([]);
      return;
    }
    loadMessages(selectedId).catch((cause: unknown) =>
      setError(cause instanceof Error ? cause.message : 'Messages could not be loaded'));
  }, [loadMessages, selectedId]);

  useEffect(() => {
    if (!token) return;
    const client = new Client({
      brokerURL: webSocketUrl,
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 5000,
      onConnect: () => {
        setSocketConnected(true);
        client.subscribe('/user/queue/messages', (frame) => {
          const incoming = JSON.parse(frame.body) as ChatMessage;
          void loadConversations().catch((cause: unknown) =>
            setError(cause instanceof Error ? cause.message : 'Conversation updates could not be loaded'));
          if (incoming.conversationId === selectedIdRef.current) {
            void loadMessages(selectedIdRef.current).catch((cause: unknown) =>
              setError(cause instanceof Error ? cause.message : 'Message updates could not be loaded'));
          }
        });
        client.subscribe('/user/queue/notifications', () => {
          void loadConversations().catch((cause: unknown) =>
            setError(cause instanceof Error ? cause.message : 'Unread counts could not be loaded'));
        });
      },
      onWebSocketClose: () => setSocketConnected(false),
      onStompError: () => setError('Live messaging is unavailable. Reconnecting…'),
    });
    client.activate();
    return () => {
      void client.deactivate();
      setSocketConnected(false);
    };
  }, [token, loadConversations, loadMessages]);

  useEffect(() => {
    historyRef.current?.scrollTo({ top: historyRef.current.scrollHeight });
  }, [messages]);

  async function startPrivateConversation(recipientId: string) {
    if (!token) return;
    setError('');
    try {
      const conversation = await api.openConversation(token, recipientId);
      await loadConversations();
      setSelectedId(conversation.id);
      setUserSearch('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Conversation could not be opened');
    }
  }

  async function deliver(draft: PendingMessage, attachmentFile: File | null) {
    if (!token || !selectedId) return;
    setPending((items) => items.map((item) => (item.key === draft.key ? { ...item, failed: false } : item)));
    try {
      const sent = await api.sendMessage(token, selectedId, draft.body, attachmentFile ?? undefined);
      setMessages((items) => [...items, sent]);
      setPending((items) => items.filter((item) => item.key !== draft.key));
      await loadConversations();
    } catch (cause) {
      setPending((items) => items.map((item) => (item.key === draft.key ? { ...item, failed: true } : item)));
      setError(cause instanceof Error ? cause.message : 'Message could not be sent');
    }
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    if (!token || !selectedId || (!body.trim() && !attachment)) return;
    setError('');
    const draft: PendingMessage = {
      key: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      body,
      attachmentName: attachment?.name,
      failed: false,
    };
    setPending((items) => [...items, draft]);
    setBody('');
    setEmojiOpen(false);
    const attachmentFile = attachment;
    setAttachment(null);
    if (attachmentInput.current) attachmentInput.current.value = '';
    await deliver(draft, attachmentFile);
  }

  async function downloadAttachment(message: ChatMessage) {
    if (!token || !message.attachmentId || !message.attachmentName) return;
    try {
      const blob = await api.messageAttachment(token, message.attachmentId);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = message.attachmentName;
      link.click();
      URL.revokeObjectURL(url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Attachment could not be downloaded');
    }
  }

  if (loading) return <StatusState loading />;
  if (error && !conversations.length) return <StatusState message={error} onRetry={() => void loadConversations()} />;

  return (
    <div className="page-stack">
      <div className="welcome-row">
        <div>
          <p className="eyebrow">Private and team conversations</p>
          <h1>Messages</h1>
          <p className="muted">{socketConnected ? 'Live updates connected' : 'Reconnecting to live updates…'}</p>
        </div>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <section className="messages-layout">
        <aside className="messages-list panel" aria-label="Conversations">
          <label className="message-search">Search people
            <input value={userSearch} onChange={(event) => setUserSearch(event.target.value)}
              placeholder="Name or role" aria-label="Search people" />
          </label>
          {userSearch.trim() && <div className="message-directory-results">
            {matchingUsers.length === 0 ? <small>No matching people.</small> : matchingUsers.map((person) => (
              <button type="button" key={person.id} onClick={() => void startPrivateConversation(person.id)}>
                <span>{person.displayName}</span><small>{person.role.replace(/_/g, ' ')}</small>
              </button>
            ))}
          </div>}
          <h2>Conversations</h2>
          {conversations.map((conversation) => (
            <button
              type="button"
              key={conversation.id}
              className={`conversation-item${selectedId === conversation.id ? ' conversation-selected' : ''}`}
              onClick={() => setSelectedId(conversation.id)}
            >
              <strong>{conversation.kind === 'GENERAL' ? conversation.name : conversation.otherUserName}</strong>
              <span>{conversation.lastMessage ?? 'No messages yet'}</span>
              {conversation.unreadCount > 0 && <b>{conversation.unreadCount}</b>}
            </button>
          ))}
        </aside>
        <section className="message-thread panel">
          <h2>{selected?.kind === 'GENERAL' ? selected.name : selected?.otherUserName ?? 'Select a conversation'}</h2>
          {selected
            ? <>
              <div className="message-history" aria-live="polite" ref={historyRef}
                onScroll={(event) => {
                  const target = event.currentTarget;
                  if (target.scrollTop < 60 && hasMore && !loadingOlder) void loadOlder();
                }}>
                {loadingOlder && <p className="message-day">Loading older messages…</p>}
                {messages.length === 0 && pending.length === 0 && <p className="muted">No messages yet. Say hello to start the conversation.</p>}
            {messages.map((message, index) => {
              const previous = messages[index - 1];
              const day = new Intl.DateTimeFormat('en-IN', {
                timeZone: 'Asia/Kolkata', dateStyle: 'medium',
              }).format(new Date(message.sentAt));
              const previousDay = previous ? new Intl.DateTimeFormat('en-IN', {
                timeZone: 'Asia/Kolkata', dateStyle: 'medium',
              }).format(new Date(previous.sentAt)) : '';
              const ownMessage = message.senderId === user?.id;
              const senderName = ownMessage ? 'You' : message.senderName;
              const senderRole = ownMessage ? user?.role : message.senderRole;
              return (
                <div key={message.id}>
                  {day !== previousDay && <p className="message-day">{day}</p>}
                  <article className={`chat-message${ownMessage ? ' chat-message-own' : ''}`}>
                    <div className="chat-sender">
                      <span className="message-avatar">{senderName.slice(0, 2).toUpperCase()}</span>
                      <div><strong>{senderName}</strong><small>{senderRole?.replace(/_/g, ' ')}</small></div>
                    </div>
                    <p>{message.body}</p>
                    {message.attachmentId && <button type="button" className="attachment-link" onClick={() => void downloadAttachment(message)}><Paperclip size={13} /> {message.attachmentName}</button>}
                    <small>{new Intl.DateTimeFormat('en-IN', {
                      timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit',
                    }).format(new Date(message.sentAt))}
                      {ownMessage && (message.readAt ? ' · Read' : message.deliveredAt ? ' · Delivered' : ' · Sent')}
                    </small>
                  </article>
                </div>
              );
            })}
            {pending.map((item) => (
              <div key={item.key}>
                <article className={`chat-message chat-message-own${item.failed ? ' chat-message-failed' : ''}`}>
                  <div className="chat-sender">
                    <span className="message-avatar">{(user?.displayName ?? 'Me').slice(0, 2).toUpperCase()}</span>
                    <div><strong>You</strong><small>{user?.role.replace(/_/g, ' ')}</small></div>
                  </div>
                  <p>{item.body}</p>
                  {item.attachmentName && <small><Paperclip size={13} /> {item.attachmentName}</small>}
                  <small>{item.failed
                    ? <button type="button" className="retry-link" onClick={() => void deliver(item, null)}><RotateCcw size={12} /> Failed — tap to retry</button>
                    : 'Sending…'}</small>
                </article>
              </div>
            ))}
              </div>
              <form className="message-compose" onSubmit={(event) => void send(event)}>
            <div className="emoji-picker">
              <button type="button" className="emoji-toggle" aria-label="Choose an emoji"
                aria-expanded={emojiOpen} onClick={() => setEmojiOpen((value) => !value)}>☺</button>
              {emojiOpen && <div className="emoji-options" aria-label="Emoji picker">
                {['😀', '😂', '👍', '❤️', '🎉', '🙏', '🤝', '😊'].map((emoji) => (
                  <button type="button" key={emoji} aria-label={`Add ${emoji}`}
                    onClick={() => { setBody((value) => value + emoji); setEmojiOpen(false); }}>{emoji}</button>
                ))}
              </div>}
            </div>
            <input aria-label="Message" value={body} maxLength={4000} onChange={(event) => setBody(event.target.value)} placeholder="Write a message…" disabled={!selectedId} />
            <label className="attachment-picker" title="Attach an image or PDF/Office file">
              <Paperclip size={16} />
              <input ref={attachmentInput} type="file" accept="image/png,image/jpeg,application/pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx" onChange={(event) => setAttachment(event.target.files?.[0] ?? null)} disabled={!selectedId} />
            </label>
            <button type="submit" className="button button-primary" disabled={!selectedId || (!body.trim() && !attachment)}><Send size={15} /> Send</button>
          </form>
          {attachment && <small className="muted">Attached: {attachment.name}</small>}
          {pending.some((item) => item.failed) && <p className="form-error" role="alert">Some messages did not reach the server. Tap the failed message to retry.</p>}
            </>
          : <p className="muted">Pick a conversation on the left, or search for a colleague to start chatting.</p>}
        </section>
      </section>
    </div>
  );
}
