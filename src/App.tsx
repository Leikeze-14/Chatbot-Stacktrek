import { useEffect, useState } from 'react';
import { AboutView } from './components/AboutView';
import { BreathingSpace } from './components/BreathingSpace';
import { Header } from './components/Header';
import { ListeningSpace } from './components/ListeningSpace';
import { SupportDirectoryView } from './components/SupportDirectoryView';
import type { AppView, ChatMessage, DetectedLanguage } from './types/kaway';

const STORAGE_KEY = 'kaway_conversation_v1';

interface ApiChatResponse {
  reply: string;
  crisisDetected: boolean;
  detectedLanguage: DetectedLanguage;
  error?: string;
}

function loadStoredMessages(): ChatMessage[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (m): m is ChatMessage =>
        Boolean(m) &&
        typeof m.id === 'string' &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.content === 'string' &&
        typeof m.createdAt === 'string'
    );
  } catch {
    return [];
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('listen');
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    loadStoredMessages()
  );
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [messages]);

  const sendConversation = async (nextMessages: ChatMessage[]) => {
    setIsSending(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = (await response.json()) as Partial<ApiChatResponse>;
      if (!response.ok || !data.reply) {
        throw new Error(
          data.error ||
            'Sandig could not respond right now. Please try again in a moment.'
        );
      }

      const assistantMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: data.reply,
        createdAt: new Date().toISOString(),
        crisisDetected: Boolean(data.crisisDetected),
        detectedLanguage: data.detectedLanguage ?? 'english',
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (error: unknown) {
      const msg =
        error instanceof Error
          ? error.message
          : 'Unable to connect right now. Please try again.';
      setErrorMessage(msg);
    } finally {
      setIsSending(false);
    }
  };

  const handleSendMessage = (text: string) => {
    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      createdAt: new Date().toISOString(),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setActiveView('listen');
    void sendConversation(nextMessages);
  };

  const handleRetryLast = () => {
    if (messages.length === 0 || isSending) return;
    void sendConversation(messages);
  };

  const handleNewSession = () => {
    setMessages([]);
    setErrorMessage(null);
    setActiveView('listen');
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-stone-900">
      <Header
        activeView={activeView}
        onSelectView={setActiveView}
        onNewSession={handleNewSession}
        hasMessages={messages.length > 0}
      />

      {activeView === 'listen' && (
        <ListeningSpace
          messages={messages}
          isSending={isSending}
          errorMessage={errorMessage}
          onSendMessage={handleSendMessage}
          onRetryLast={handleRetryLast}
          onNewSession={handleNewSession}
          onSelectView={setActiveView}
        />
      )}

      {activeView === 'breathe' && (
        <BreathingSpace onReturnToListen={() => setActiveView('listen')} />
      )}

      {activeView === 'support' && (
        <SupportDirectoryView onReturnToListen={() => setActiveView('listen')} />
      )}

      {activeView === 'about' && <AboutView onSelectView={setActiveView} />}
    </div>
  );
}
