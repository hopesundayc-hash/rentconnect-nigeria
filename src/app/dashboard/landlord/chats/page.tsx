"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { subscribeToChats, markChatAsRead } from "@/lib/firebase-firestore";
import Avatar from "@/components/ui/Avatar";
import EmptyState from "@/components/ui/EmptyState";
import Loader from "@/components/ui/Loader";
import { timeAgo, truncate, cn } from "@/lib/utils";
import type { Chat } from "@/types";

function ChatsContent() {
  const { user } = useAuth();
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const unsubscribe = subscribeToChats(user.uid, (data) => {
      setChats(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  const getOtherName = (chat: Chat) => {
    if (!user) return "";
    const otherId = chat.participants.find((p) => p !== user.uid);
    return otherId ? chat.participantNames[otherId] || "Unknown" : "Unknown";
  };

  const getUnread = (chat: Chat) => {
    if (!user) return 0;
    return chat.unreadCount?.[user.uid] || 0;
  };

  if (loading) return <Loader size="lg" text="Loading messages..." className="py-20" />;

  if (chats.length === 0) {
    return (
      <EmptyState
        title="No conversations yet"
        description="When tenants reach out about your properties, conversations will appear here."
      />
    );
  }

  return (
    <div className="space-y-2">
      {chats.map((chat) => {
        const unread = getUnread(chat);
        return (
          <Link
            key={chat.id}
            href={`/dashboard/landlord/chats/${chat.id}`}
            onClick={() => user && markChatAsRead(chat.id, user.uid)}
            className={cn(
              "flex items-center gap-4 p-4 rounded-xl border transition-all hover:shadow-md",
              unread > 0 ? "bg-primary/5 border-primary/20" : "bg-white border-border"
            )}
          >
            <Avatar name={getOtherName(chat)} size="md" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-0.5">
                <p className={cn("text-sm truncate", unread > 0 ? "font-bold" : "font-medium")}>
                  {getOtherName(chat)}
                </p>
                <span className="text-xs text-muted shrink-0 ml-2">
                  {chat.lastMessageAt ? timeAgo(chat.lastMessageAt) : ""}
                </span>
              </div>
              <p className="text-xs text-muted truncate">{chat.propertyTitle}</p>
              <p className={cn("text-sm truncate mt-0.5", unread > 0 ? "text-foreground font-medium" : "text-muted")}>
                {truncate(chat.lastMessage || "No messages yet", 50)}
              </p>
            </div>
            {unread > 0 && (
              <span className="w-5 h-5 rounded-full bg-primary text-white text-xs flex items-center justify-center shrink-0">
                {unread}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
}

export default function LandlordChatsPage() {
  return (
    <DashboardLayout>
      <div className="max-w-2xl">
        <h1 className="text-2xl font-bold mb-1">Messages</h1>
        <p className="text-muted mb-8">
          Chat with tenants interested in your properties.
        </p>
        <ChatsContent />
      </div>
    </DashboardLayout>
  );
}
