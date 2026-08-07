import { useEffect, useRef, useState, useCallback } from "react";
import { useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import axiosClient from "../utils/axiosClient";
import StitchLayout from "../components/stitch/StitchLayout";
import Icon from "../components/stitch/Icon";

const ROOMS = [
  { id: "general", label: "General", icon: "forum" },
  { id: "cpp", label: "C++", icon: "data_object" },
  { id: "python", label: "Python", icon: "code" },
  { id: "javascript", label: "JavaScript", icon: "javascript" },
  { id: "dsa", label: "DSA", icon: "account_tree" },
  { id: "projects", label: "Projects", icon: "rocket_launch" },
];

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";
const WS_URL = apiUrl.replace(/^http/, "ws") + "/community-chat";

export default function CommunityChat() {
  const { user } = useSelector((s) => s.auth);
  const wsRef = useRef(null);
  const endRef = useRef(null);
  const inputRef = useRef(null);
  const userRef = useRef(user);
  const activeRoomRef = useRef(null);
  const pollRef = useRef(null);

  const [mode, setMode] = useState("connecting"); // "connecting" | "ws" | "poll" | "error"
  const [activeRoom, setActiveRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [onlineCount, setOnlineCount] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loadError, setLoadError] = useState("");

  userRef.current = user;

  // ── HTTP polling fallback ──
  const loadMessages = useCallback((roomId) => {
    axiosClient.get("/community/messages", { params: { channel: roomId } })
      .then((r) => setMessages(r.data))
      .catch(() => {});
  }, []);

  const startPolling = useCallback((roomId) => {
    setMode("poll");
    setActiveRoom(roomId);
    activeRoomRef.current = roomId;
    loadMessages(roomId);
    pollRef.current = setInterval(() => loadMessages(roomId), 5000);
  }, [loadMessages]);

  const stopPolling = () => {
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
  };

  // ── WebSocket connection ──
  useEffect(() => {
    if (!user?._id) return;
    let cancelled = false;
    let fallbackTimer = null;

    const ws = new WebSocket(WS_URL);

    ws.onopen = () => {
      if (cancelled) return ws.close();
      wsRef.current = ws;
      setMode("ws");
      setLoadError("");
      const u = userRef.current;
      ws.send(JSON.stringify({ type: "join", room: "general", userId: u._id, userName: u.firstName || "Anonymous" }));
    };

    ws.onmessage = (event) => {
      if (cancelled) return;
      try {
        const data = JSON.parse(event.data);
        switch (data.type) {
          case "joined":
            activeRoomRef.current = data.room;
            setActiveRoom(data.room);
            break;
          case "history":
            setMessages(data.messages);
            break;
          case "new-message":
            setMessages((prev) => [...prev, data]);
            break;
          case "online-count":
            setOnlineCount(data.count);
            break;
          case "error":
            console.error("Chat error:", data.content);
            break;
        }
      } catch {}
    };

    ws.onclose = () => {
      if (cancelled) return;
      activeRoomRef.current = null;
      setActiveRoom(null);
      setMessages([]);
      setOnlineCount(0);
    };

    ws.onerror = () => {
      // Don't immediately error — wait a bit then fall back to polling
    };

    // If WS doesn't connect within 3s, fall back to HTTP polling
    fallbackTimer = setTimeout(() => {
      if (cancelled) return;
      if (ws.readyState !== WebSocket.OPEN) {
        ws.close();
        wsRef.current = null;
        setMode("poll");
        setActiveRoom("general");
        activeRoomRef.current = "general";
        loadMessages("general");
        pollRef.current = setInterval(() => loadMessages("general"), 5000);
      }
    }, 3000);

    return () => {
      cancelled = true;
      clearTimeout(fallbackTimer);
      stopPolling();
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
        ws.close();
      }
      wsRef.current = null;
      activeRoomRef.current = null;
    };
  }, [user?._id, loadMessages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const switchRoom = (roomId) => {
    if (roomId === activeRoomRef.current) return;
    if (mode === "ws") {
      const ws = wsRef.current;
      if (!ws || ws.readyState !== WebSocket.OPEN) return;
      ws.send(JSON.stringify({ type: "leave" }));
      setMessages([]);
      const u = userRef.current;
      ws.send(JSON.stringify({ type: "join", room: roomId, userId: u._id, userName: u.firstName || "Anonymous" }));
    } else {
      stopPolling();
      setMessages([]);
      setActiveRoom(roomId);
      activeRoomRef.current = roomId;
      loadMessages(roomId);
      pollRef.current = setInterval(() => loadMessages(roomId), 5000);
    }
  };

  const send = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    if (mode === "ws") {
      const ws = wsRef.current;
      if (!ws || ws.readyState !== WebSocket.OPEN) return;
      ws.send(JSON.stringify({ type: "send-message", text: trimmed }));
    } else {
      try {
        await axiosClient.post("/community/messages", { text: trimmed, channel: activeRoom });
        loadMessages(activeRoom);
      } catch {}
    }
    setText("");
    inputRef.current?.focus();
  };

  const isOnline = mode === "ws";
  const statusColor = isOnline ? "bg-green-500" : mode === "poll" ? "bg-yellow-500" : "bg-red-500";
  const statusLabel = isOnline ? "Live" : mode === "poll" ? "Polling" : "Offline";

  return (
    <StitchLayout active="chat" footer={false}>
      <div className="relative z-10 flex h-[calc(100dvh-4rem)] overflow-hidden bg-surface">
        {/* WhatsApp-like bg */}
        <div className="pointer-events-none absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />

        {/* Sidebar overlay on mobile */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={() => setSidebarOpen(false)} />
        )}
        <aside className={`${
          sidebarOpen ? "fixed inset-y-0 left-0 z-40 w-64" : "hidden"
        } md:relative md:z-10 md:flex md:w-64 shrink-0 flex-col border-r border-outline-variant bg-surface-container-low`}>
          <div className="flex items-center gap-2 border-b border-outline-variant p-4">
            <Icon name="groups" className="text-primary" />
            <h2 className="font-headline-sm">Chat</h2>
            <span className={`ml-auto inline-block h-2 w-2 rounded-full ${statusColor}`} title={statusLabel} />
            <button type="button" className="md:hidden p-1 text-on-surface-variant" onClick={() => setSidebarOpen(false)}>
              <Icon name="close" size={18} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            {ROOMS.map((room) => (
              <button key={room.id} onClick={() => { switchRoom(room.id); setSidebarOpen(false); }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors ${
                  activeRoom === room.id
                    ? "bg-primary/10 text-primary"
                    : "text-on-surface-variant hover:bg-surface-variant hover:text-on-surface"
                }`}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-container-high">
                  <Icon name={room.icon} size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">#{room.label}</p>
                  {activeRoom === room.id && (
                    <p className="flex items-center gap-1 text-code-sm text-on-surface-variant">
                      <span className={`inline-block h-1.5 w-1.5 rounded-full ${isOnline ? "bg-green-500" : "bg-yellow-500"}`} />
                      {isOnline ? `${onlineCount} online` : "polling"}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        </aside>

        {/* Chat area */}
        <section className="relative z-10 flex min-w-0 flex-1 flex-col">
          {activeRoom && (
            <div className="flex h-14 shrink-0 items-center gap-3 border-b border-outline-variant bg-surface-container px-3 md:px-6">
              <button type="button" className="md:hidden p-1 text-on-surface-variant" onClick={() => setSidebarOpen(true)}>
                <Icon name="menu" size={20} />
              </button>
              <Icon name={ROOMS.find((r) => r.id === activeRoom)?.icon || "forum"} className="text-primary" />
              <span className="font-medium capitalize">{activeRoom}</span>
              {isOnline && (
                <span className="flex items-center gap-1 text-code-sm text-on-surface-variant">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-green-500" />
                  {onlineCount} online
                </span>
              )}
              {mode === "poll" && (
                <span className="text-code-sm text-yellow-500">(HTTP polling mode)</span>
              )}
            </div>
          )}

          <div className="flex flex-1 flex-col overflow-y-auto px-4 py-6">
            {mode === "connecting" && (
              <div className="flex flex-1 items-center justify-center">
                <p className="font-body-md text-on-surface-variant">Connecting...</p>
              </div>
            )}
            {loadError && (
              <div className="mb-4 rounded-lg bg-error/10 p-3 text-center text-code-sm text-error">{loadError}</div>
            )}
            <AnimatePresence initial={false}>
              {messages.map((m) => {
                const isSelf = String(m.userId) === String(user?._id);
                return (
                  <motion.div key={m._id}
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    className={`mb-2 flex ${isSelf ? "justify-end" : "justify-start"}`}
                  >
                    <div className={`max-w-[75%] rounded-2xl px-4 py-2 leading-relaxed ${
                      isSelf ? "rounded-br-sm bg-primary/20 text-on-surface" : "rounded-bl-sm bg-surface-container-high text-on-surface"
                    }`}>
                      {!isSelf && <p className="mb-0.5 text-code-sm font-semibold text-primary">{m.authorName}</p>}
                      <p className="font-body-md whitespace-pre-wrap break-words">{m.text}</p>
                      <p className={`mt-0.5 text-[11px] ${isSelf ? "text-left" : "text-right"} text-on-surface-variant`}>
                        {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            <div ref={endRef} />
          </div>

          <form onSubmit={send} className="flex shrink-0 items-center gap-3 border-t border-outline-variant bg-surface-container px-4 py-3">
            <input ref={inputRef} value={text} onChange={(e) => setText(e.target.value)}
              placeholder={activeRoom ? `Message #${activeRoom}` : "Connect to start chatting..."}
              disabled={!activeRoom}
              className="min-w-0 flex-1 rounded-xl border border-outline-variant bg-surface px-4 py-2.5 font-body-md outline-none transition-colors focus:border-primary disabled:opacity-50"
            />
            <button type="submit" disabled={!text.trim() || !activeRoom}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-on-primary transition-colors hover:bg-primary-fixed-dim disabled:opacity-40"
            >
              <Icon name="send" size={18} />
            </button>
          </form>
        </section>
      </div>
    </StitchLayout>
  );
}
