import { motion } from "framer-motion";
import { Send, Bot, User } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { getANNChatbotResponse } from "@/data/demoLecture";

interface Message {
  role: "bot" | "user";
  text: string;
}

const INITIAL: Message[] = [
  {
    role: "bot",
    text: "Hello! I'm your AI Doubt Solver. I can answer questions about today's lecture on Artificial Neural Networks. Try asking: 'What is a neural network?', 'Explain activation functions', or 'What is forward propagation?'",
  },
];

const Chatbot = () => {
  const [messages, setMessages] = useState<Message[]>(INITIAL);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, typing]);

  const send = () => {
    if (!input.trim() || typing) return;
    const question = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", text: question }]);
    setTyping(true);

    // Local knowledge base — no external API call
    setTimeout(() => {
      const answer = getANNChatbotResponse(question);
      setMessages(prev => [...prev, { role: "bot", text: answer }]);
      setTyping(false);
    }, 700);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold tracking-tight flex items-center gap-2">
          <Bot className="w-6 h-6 text-primary" /> AI Doubt Solver
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Answers grounded in the recorded ANN lecture notes and transcript
        </p>
      </div>

      <div className="glass-strong rounded-2xl max-w-3xl flex flex-col border border-border shadow-xl mx-auto"
        style={{ height: "calc(100vh - 240px)" }}>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((m, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${
                m.role === "bot" ? "bg-primary/20 text-primary" : "bg-secondary/20 text-secondary"}`}>
                {m.role === "bot" ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>
              <div className={`max-w-[78%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                m.role === "bot"
                  ? "bg-muted/40 text-foreground border border-border"
                  : "bg-primary text-primary-foreground font-medium"}`}>
                <div className="whitespace-pre-line">{m.text}</div>
              </div>
            </motion.div>
          ))}

          {typing && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 bg-primary/20 text-primary">
                <Bot className="w-4 h-4" />
              </div>
              <div className="p-3.5 rounded-2xl bg-muted/40 border border-border flex gap-1.5 items-center">
                {[0, 1, 2].map(i => (
                  <motion.div key={i} className="w-2 h-2 rounded-full bg-primary"
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.15 }} />
                ))}
              </div>
            </motion.div>
          )}
        </div>

        <div className="p-4 border-t border-border bg-background/50">
          <form onSubmit={e => { e.preventDefault(); send(); }} className="flex gap-2.5">
            <input value={input} onChange={e => setInput(e.target.value)}
              placeholder="Ask anything about today's lecture on Artificial Neural Networks..."
              className="flex-1 px-4 py-3 rounded-xl bg-muted/50 border border-border text-xs text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary transition-all font-medium"
              disabled={typing} />
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
              type="submit" disabled={typing || !input.trim()}
              className="px-5 py-3 rounded-xl bg-primary text-primary-foreground glow-btn disabled:opacity-50 text-xs font-semibold flex items-center gap-1.5 shadow-md">
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Ask AI</span>
            </motion.button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
