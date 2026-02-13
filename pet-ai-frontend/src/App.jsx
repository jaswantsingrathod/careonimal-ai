import { useEffect, useState, useRef } from "react";
import axios from "axios";

function App() {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState("");
  const chatEndRef = useRef(null);

  useEffect(() => {
    let storedSession = localStorage.getItem("petSessionId");

    if (!storedSession) {
      storedSession = "session_" + Date.now();
      localStorage.setItem("petSessionId", storedSession);
    }

    setSessionId(storedSession);
  }, []);


  useEffect(() => {
  if (!sessionId) return;

  const loadChat = async () => {
    try {
      const res = await axios.get(
        `http://localhost:3000/chat/api/${sessionId}`
      );

      const messages = res.data.messages || [];

      const formatted = messages.map((msg) => ({
        role: msg.role === "assistant" ? "bot" : "user",
        text: msg.content,
      }));

      setChat(formatted);

    } catch (err) {
      console.log("No previous chat found");
    }
  };

  loadChat();
}, [sessionId]);



  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  const sendMessage = async () => {
    if (!message.trim()) return;

    setChat(prev => [...prev, { role: "user", text: message }]);
    setMessage("");
    setLoading(true);

    try {
      const res = await axios.post("http://localhost:3000/chat/api", {
        sessionId,
        message
      });
      setChat(prev => [...prev, { role: "bot", text: res.data.reply }]);
    } catch (err) {
      setChat(prev => [...prev, { role: "bot", text: "Error connecting to server" }]);
    }

    setLoading(false);
  };

  const clearChat = async () => {
    await axios.delete(
      `http://localhost:3000/chat/api/${sessionId}`
    );

    localStorage.removeItem("petSessionId");
    setChat([]);
    setSessionId("session_" + Date.now());
  };


  return (
    <div style={{ maxWidth: "800px", margin: "20px auto", fontFamily: "Arial" }}>
      <div style={{ border: "1px solid #ddd", borderRadius: "8px", height: "600px", display: "flex", flexDirection: "column" }}>

        {/* Header */}
        <div style={{ padding: "15px", borderBottom: "1px solid #ddd", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ margin: 0 }}>Pet Health Bot</h2>
          <button onClick={clearChat} style={{ padding: "8px 16px", background: "#dc3545", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>
            Clear
          </button>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: "auto", padding: "20px" }}>
          {chat.map((msg, i) => (
            <div key={i} style={{ marginBottom: "15px", display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}>
              <div style={{
                maxWidth: "70%",
                padding: "10px 15px",
                borderRadius: "8px",
                background: msg.role === "user" ? "#007bff" : "#f1f1f1",
                color: msg.role === "user" ? "white" : "black"
              }}>
                {msg.text}
              </div>
            </div>
          ))}
          {loading && <div style={{ color: "#666" }}>Typing...</div>}
          <div ref={chatEndRef}></div>
        </div>

        {/* Input */}
        <div style={{ padding: "15px", borderTop: "1px solid #ddd", display: "flex", gap: "10px" }}>
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type your message..."
            style={{ flex: 1, padding: "10px", border: "1px solid #ddd", borderRadius: "4px", fontSize: "14px" }}
          />
          <button onClick={sendMessage} style={{ padding: "10px 20px", background: "#007bff", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
