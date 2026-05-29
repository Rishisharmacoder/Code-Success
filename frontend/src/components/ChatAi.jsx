import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import axiosClient from "../utils/axiosClient";
import Icon from "./ui/Icon";

export default function ChatAi({ problem }) {
  const [messages, setMessages] = useState([
    {
      role: "model",
      parts: [{ text: "Hi! I'm your DSA tutor. Ask for hints, complexity analysis, or approach guidance — I won't give full solutions." }],
    },
  ]);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const onSubmit = async (data) => {
    const userMsg = { role: "user", parts: [{ text: data.message }] };
    setMessages((prev) => [...prev, userMsg]);
    reset();
    try {
      const response = await axiosClient.post("/ai/chat", {
        messages,
        title: problem.title,
        description: problem.description,
        testCases: problem.visibleTestCases,
        startCode: problem.startCode,
      });
      setMessages((prev) => [...prev, { role: "model", parts: [{ text: response.data.message }] }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "model", parts: [{ text: "Sorry, the AI tutor is unavailable right now." }] },
      ]);
    }
  };

  return (
    <div className="flex flex-col h-[min(70vh,600px)] min-h-[400px] rounded-lg border border-outline-variant overflow-hidden">
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-surface-container-low">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`max-w-[90%] rounded-lg px-4 py-2 text-body-md ${
              msg.role === "user"
                ? "ml-auto bg-primary/20 border border-primary/30 text-on-surface"
                : "bg-surface-container-high border border-outline-variant text-on-surface-variant"
            }`}
          >
            {msg.parts[0].text}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="flex gap-2 border-t border-outline-variant p-3 bg-surface-container">
        <input
          placeholder="Ask for a hint..."
          className="flex-1 rounded border border-outline-variant bg-surface py-2 px-3 input-glow"
          {...register("message", { required: true, minLength: 2 })}
        />
        <button type="submit" disabled={errors.message} className="rounded bg-primary p-2 text-on-primary disabled:opacity-50">
          <Icon name="send" size={20} />
        </button>
      </form>
    </div>
  );
}
