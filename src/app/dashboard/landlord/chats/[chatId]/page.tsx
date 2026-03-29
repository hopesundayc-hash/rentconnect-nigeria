"use client";

import React, { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Send } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { subscribeToMessages, sendMessage, markChatAsRead } from "@/lib/firebase-firestore";
import Avatar from "@/components/ui/Avatar";
import Loader from "@/components/ui/Loader";
import { timeAgo, cn } from "@/lib/utils";
import type { ChatMessage } from "@/types";

function ChatContent() {
  const params = useParams();
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatId = params.chatId as string;

  useEffect(() => {
    if (!chatId) return;
    const unsubscribe = subscribeToMessages(chatId, (data) => { setMessages(data); setLoading(false); setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100); });
    return () => unsubscribe();
  }, [chatId]);

  useEffect(() => { if (user && chatId) markChatAsRead(chatId, user.uid); }, [user, chatId]);

  const handleSend = async () => {
    if (!newMessage.trim() || !user || sending) return;
    setSending(true);
    try { await sendMessage(chatId, user.uid, newMessage.trim()); setNewMessage(""); } catch (err) { console.error("Error:", err); }
    setSending(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } };

  return (
    <div className="max-w-2xl mx-auto h-[calc(100vh-12rem)] flex flex-col">
      <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border">
        <Link href="/dashboard/landlord/chats" className="p-2 rounded-lg hover:bg-surface-dark"><ArrowLeft className="h-5 w-5" /></Link>
        <Avatar name="Chat" size="md" /><div><h1 className="font-semibold">Conversation</h1><p className="text-xs text-muted">Property Discussion</p></div>
      </div>
      <div className="flex-1 overflow-y-auto space-y-4 pb-4">
        {loading ? <Loader size="md" text="Loading messages..." className="py-12" /> : messages.length === 0 ? <div className="text-center py-12"><p className="text-sm text-muted">No messages yet. Start the conversation!</p></div> :
          messages.map((msg) => {
            const isMe = msg.senderId === user?.uid;
            return (
              <div key={msg.id} className={cn("flex", isMe ? "justify-end" : "justify-start")}>
                <div className={cn("max-w-[75%] rounded-2xl px-4 py-2.5", isMe ? "bg-primary text-white rounded-br-md" : "bg-surface-dark text-foreground rounded-bl-md")}>
                  <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                  <p className={cn("text-xs mt-1", isMe ? "text-white/70" : "text-muted")}>{msg.createdAt ? timeAgo(msg.createdAt) : ""}</p>
                </div>
              </div>
            );
          })}
        <div ref={messagesEndRef} />
      </div>
      <div className="flex gap-3 pt-3 border-t border-border">
        <textarea value={newMessage} onChange={(e) => setNewMessage(e.target.value)} onKeyDown={handleKeyDown} placeholder="Type a message..." rows={1} className="flex-1 rounded-xl border border-border bg-white px-4 py-2.5 text-sm resize-none focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
        <button onClick={handleSend} disabled={!newMessage.trim() || sending} className="p-3 rounded-xl bg-primary text-white hover:bg-primary-dark disabled:opacity-50 transition-colors"><Send className="h-4 w-4" /></button>
      </div>
    </div>
  );
}

export default function LandlordChatDetailPage() {
  return <DashboardLayout><ChatContent /></DashboardLayout>;
}
