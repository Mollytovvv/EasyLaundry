
import { useState, type FormEvent } from "react";
import {
  AnimatePresence,
  motion,
} from "motion/react";
import {
  Bot,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  MessageCircle,
  Package,
  RotateCcw,
  Send,
  Shirt,
  Sparkles,
  UserRound,
} from "lucide-react";
import "../../styles/user/AIAssistantPage.css";
type Message = {
  id: number;
  sender: "assistant" | "user";
  text: string;
  time: string;
};

const suggestedQuestions = [
  {
    icon: Package,
    label: "How can I track my order?",
    message: "How can I track my laundry order?",
  },
  {
    icon: Shirt,
    label: "What laundry services do you offer?",
    message: "What laundry services do you offer?",
  },
  {
    icon: CalendarDays,
    label: "How do I book a pickup?",
    message: "How do I book a laundry pickup?",
  },
  {
    icon: Clock3,
    label: "How long does laundry take?",
    message: "How long does laundry processing take?",
  },
];

const getAssistantResponse = (message: string): string => {
  const query = message.toLowerCase();

  if (
    query.includes("track") ||
    query.includes("status") ||
    query.includes("order")
  ) {
    return "You can track your laundry orders through the My Orders page. Select an order to view its current status, processing progress, scheduled date, and other details. You can also use your order reference number when contacting our staff.";
  }

  if (
    query.includes("service") ||
    query.includes("offer") ||
    query.includes("laundry type")
  ) {
    return "EasyLaundry offers several laundry services, including Wash & Fold, Wash, Dry & Fold, Dry Cleaning, and Bedding & Linens. You can visit the Booking page to explore the available services and their prices.";
  }

  if (
    query.includes("book") ||
    query.includes("pickup") ||
    query.includes("schedule")
  ) {
    return "Booking is easy! Open the Book a Service page, choose your preferred laundry service, enter the quantity, select your preferred date and time, and provide your pickup details. Review your booking before confirming it.";
  }

  if (
    query.includes("how long") ||
    query.includes("duration") ||
    query.includes("take")
  ) {
    return "Processing time depends on the selected laundry service, order quantity, and current workload. Your estimated completion date is displayed in your order details. Please contact our staff if you need a more specific estimate.";
  }

  if (
    query.includes("price") ||
    query.includes("cost") ||
    query.includes("fee")
  ) {
    return "Laundry prices depend on the service type and quantity. You can check the available rates on the Booking page. Any applicable pickup fee will also be shown in your booking summary before confirmation.";
  }

  if (
    query.includes("payment") ||
    query.includes("pay")
  ) {
    return "You can review the total amount and payment status in your order details. For this demonstration, payment is handled manually and the displayed status is only sample information.";
  }

  if (
    query.includes("cancel") ||
    query.includes("change")
  ) {
    return "If you need to cancel or change a booking, please contact our laundry staff as soon as possible. They can review your order and help determine whether the requested change can still be accommodated.";
  }

  if (
    query.includes("hello") ||
    query.includes("hi") ||
    query.includes("hey")
  ) {
    return "Hello! Welcome to EasyLaundry. I'm your Laundry Assistant. I can help you with laundry services, bookings, pricing, order tracking, and general questions. What would you like to know?";
  }

  return "Thanks for your question! I can currently help with laundry services, pricing, bookings, pickup schedules, payments, and order tracking. Try asking about one of these topics, or contact our staff for assistance with something more specific.";
};

function getCurrentTime() {
  return new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

const messageVariants = {
  hidden: {
    opacity: 0,
    y: 12,
    scale: 0.98,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.3,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    scale: 0.98,
    transition: {
      duration: 0.18,
    },
  },
};

function AIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      sender: "assistant",
      text: "Hello! I'm your EasyLaundry Assistant. I can help you explore our services, understand pricing, make bookings, and track your laundry orders. How can I help you today?",
      time: getCurrentTime(),
    },
  ]);

  const [messageInput, setMessageInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const sendMessage = (message: string) => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || isTyping) return;

    const userMessage: Message = {
      id: Date.now(),
      sender: "user",
      text: trimmedMessage,
      time: getCurrentTime(),
    };

    const assistantMessage: Message = {
      id: Date.now() + 1,
      sender: "assistant",
      text: getAssistantResponse(trimmedMessage),
      time: getCurrentTime(),
    };

    setMessages((previousMessages) => [
      ...previousMessages,
      userMessage,
    ]);

    setMessageInput("");
    setIsTyping(true);

    window.setTimeout(() => {
      setMessages((previousMessages) => [
        ...previousMessages,
        assistantMessage,
      ]);
      setIsTyping(false);
    }, 850);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendMessage(messageInput);
  };

  const resetConversation = () => {
    setMessages([
      {
        id: Date.now(),
        sender: "assistant",
        text: "Hello again! I'm your EasyLaundry Assistant. What can I help you with today?",
        time: getCurrentTime(),
      },
    ]);

    setMessageInput("");
    setIsTyping(false);
  };

  return (
    <div className="ai-assistant-page">
      <motion.div
        className="ai-assistant-heading"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div>
          <span className="ai-assistant-eyebrow">
            CUSTOMER SUPPORT
          </span>
          <h2>AI Laundry Assistant</h2>
          <p>
            Get quick answers to your laundry questions and concerns.
          </p>
        </div>

        <motion.button
          type="button"
          className="ai-assistant-reset"
          onClick={resetConversation}
          whileHover={{ y: -2, scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
        >
          <RotateCcw size={15} />
          New Conversation
        </motion.button>
      </motion.div>

      <div className="ai-assistant-layout">
        <motion.section
          className="ai-chat-panel"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
        >
          <div className="ai-chat-header">
            <div className="ai-chat-header__identity">
              <motion.span
                className="ai-chat-avatar"
                initial={{ scale: 0.7, rotate: -12 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 250,
                  delay: 0.2,
                }}
              >
                <Bot size={23} />
              </motion.span>

              <div>
                <strong>EasyLaundry Assistant</strong>
                <span>
                  <i />
                  Online
                </span>
              </div>
            </div>

            <span className="ai-chat-header__badge">
              <Sparkles size={13} />
              AI Assistant
            </span>
          </div>

          <div className="ai-chat-messages">
            <div className="ai-chat-date">
              <span>Today</span>
            </div>

            <AnimatePresence initial={false}>
              {messages.map((message) => (
                <motion.div
                  className={`ai-message ai-message--${message.sender}`}
                  key={message.id}
                  variants={messageVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  layout
                >
                  {message.sender === "assistant" && (
                    <span className="ai-message__avatar">
                      <Bot size={17} />
                    </span>
                  )}

                  <div className="ai-message__content">
                    <div className="ai-message__bubble">
                      {message.text}
                    </div>

                    <div className="ai-message__meta">
                      {message.time}
                      {message.sender === "user" && (
                        <Check size={13} />
                      )}
                    </div>
                  </div>

                  {message.sender === "user" && (
                    <span className="ai-message__avatar ai-message__avatar--user">
                      <UserRound size={17} />
                    </span>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            <AnimatePresence>
              {isTyping && (
                <motion.div
                  className="ai-message ai-message--assistant"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                >
                  <span className="ai-message__avatar">
                    <Bot size={17} />
                  </span>

                  <div className="ai-message__content">
                    <div className="ai-typing-indicator">
                      <span />
                      <span />
                      <span />
                    </div>
                    <div className="ai-message__meta">
                      Assistant is typing...
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="ai-chat-composer">
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                value={messageInput}
                onChange={(event) => setMessageInput(event.target.value)}
                placeholder="Ask me anything about your laundry..."
                aria-label="Type your message"
              />

              <motion.button
                type="submit"
                disabled={!messageInput.trim() || isTyping}
                aria-label="Send message"
                whileHover={
                  messageInput.trim() && !isTyping
                    ? { scale: 1.06 }
                    : undefined
                }
                whileTap={
                  messageInput.trim() && !isTyping
                    ? { scale: 0.92 }
                    : undefined
                }
              >
                <Send size={17} />
              </motion.button>
            </form>

            <p>
              <Sparkles size={12} />
              EasyLaundry Assistant provides automated sample responses.
            </p>
          </div>
        </motion.section>

        <motion.aside
          className="ai-assistant-sidebar"
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, delay: 0.16 }}
        >
          <section className="ai-suggestions-panel">
            <div className="ai-sidebar-heading">
              <span>
                <MessageCircle size={17} />
              </span>
              <div>
                <h3>Suggested Questions</h3>
                <p>Start a conversation</p>
              </div>
            </div>

            <div className="ai-suggestions-list">
              {suggestedQuestions.map((question, index) => {
                const Icon = question.icon;

                return (
                  <motion.button
                    type="button"
                    className="ai-suggestion"
                    key={question.label}
                    onClick={() => sendMessage(question.message)}
                    disabled={isTyping}
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.3,
                      delay: 0.25 + index * 0.07,
                    }}
                    whileHover={
                      !isTyping
                        ? { x: 4, backgroundColor: "rgba(52, 120, 246, 0.05)" }
                        : undefined
                    }
                    whileTap={!isTyping ? { scale: 0.98 } : undefined}
                  >
                    <span>
                      <Icon size={17} />
                    </span>

                    <strong>{question.label}</strong>

                    <ArrowIcon />
                  </motion.button>
                );
              })}
            </div>
          </section>

          <motion.section
            className="ai-help-panel"
            whileHover={{ y: -3 }}
          >
            <span className="ai-help-panel__icon">
              <Package size={20} />
            </span>

            <h3>Need more help?</h3>

            <p>
              For order-specific concerns or additional assistance,
              please contact our laundry staff.
            </p>

            <span className="ai-help-panel__note">
              <CheckCircle2Icon />
              Support assistance available
            </span>
          </motion.section>

          <div className="ai-assistant-disclaimer">
            <Sparkles size={14} />
            <p>
              Responses are generated from predefined examples for this
              prototype. Actual AI integration will be added later.
            </p>
          </div>
        </motion.aside>
      </div>
    </div>
  );
}

function ArrowIcon() {
  return <span className="ai-suggestion__arrow">→</span>;
}

function CheckCircle2Icon() {
  return <CheckCircle2 size={14} />;
}

export default AIAssistantPage;
