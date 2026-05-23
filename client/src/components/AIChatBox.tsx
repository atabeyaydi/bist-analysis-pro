import { cn } from "@/lib/utils";
import { useRef } from "react";
import { useChatScroll } from "./chat/useChatScroll";
import { MessageList } from "./chat/MessageList";
import { ChatInput } from "./chat/ChatInput";
import type { Message, AIChatBoxProps } from "./chat/types";

// Re-export Message type so existing imports don't break
export type { Message };

/**
 * A ready-to-use AI chat box component that integrates with the LLM system.
 *
 * Features:
 * - Matches server-side Message interface for seamless integration
 * - Markdown rendering with Streamdown
 * - Auto-scrolls to latest message
 * - Loading states
 * - Uses global theme colors from index.css
 *
 * @example
 * ```tsx
 * const ChatPage = () => {
 *   const [messages, setMessages] = useState<Message[]>([
 *     { role: "system", content: "You are a helpful assistant." }
 *   ]);
 *
 *   const chatMutation = trpc.ai.chat.useMutation({
 *     onSuccess: (response) => {
 *       // Assuming your tRPC endpoint returns the AI response as a string
 *       setMessages(prev => [...prev, {
 *         role: "assistant",
 *         content: response
 *       }]);
 *     },
 *     onError: (error) => {
 *       console.error("Chat error:", error);
 *       // Optionally show error message to user
 *     }
 *   });
 *
 *   const handleSend = (content: string) => {
 *     const newMessages = [...messages, { role: "user", content }];
 *     setMessages(newMessages);
 *     chatMutation.mutate({ messages: newMessages });
 *   };
 *
 *   return (
 *     <AIChatBox
 *       messages={messages}
 *       onSendMessage={handleSend}
 *       isLoading={chatMutation.isPending}
 *       suggestedPrompts={[
 *         "Explain quantum computing",
 *         "Write a hello world in Python"
 *       ]}
 *     />
 *   );
 * };
 * ```
 */
export function AIChatBox({
  messages,
  onSendMessage,
  isLoading = false,
  placeholder = "Type your message...",
  className,
  height = "600px",
  emptyStateMessage = "Start a conversation with AI",
  suggestedPrompts,
}: AIChatBoxProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputAreaRef = useRef<HTMLFormElement>(null);

  // Filter out system messages
  const displayMessages = messages.filter(msg => msg.role !== "system");

  const { minHeightForLastMessage, scrollToBottom } = useChatScroll(
    containerRef,
    inputAreaRef,
    scrollAreaRef
  );

  return (
    <div
      ref={containerRef}
      className={cn(
        "flex flex-col bg-card text-card-foreground rounded-lg border shadow-sm",
        className
      )}
      style={{ height }}
    >
      <MessageList
        ref={scrollAreaRef}
        messages={displayMessages}
        isLoading={isLoading}
        minHeightForLastMessage={minHeightForLastMessage}
        emptyStateMessage={emptyStateMessage}
        suggestedPrompts={suggestedPrompts}
        onSendMessage={onSendMessage}
      />
      <ChatInput
        ref={inputAreaRef}
        onSendMessage={onSendMessage}
        isLoading={isLoading}
        placeholder={placeholder}
        onScrollToBottom={scrollToBottom}
      />
    </div>
  );
}
