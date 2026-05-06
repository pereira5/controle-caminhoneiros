import React, { useState, useRef, useEffect } from 'react';
import './ChatAssistant.css';

function ChatAssistant({ registros }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userText = input.trim();
    const newMessages = [...messages, { role: 'user', content: userText }];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
          registros,
        }),
      });

      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.error ? `Erro: ${data.error}` : data.reply,
          isError: !!data.error,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Erro de conexão. Verifique se o servidor está rodando (npm run server).',
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
      textareaRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => setMessages([]);

  return (
    <div className={`chat-assistant ${isOpen ? 'open' : ''}`}>
      <button className="chat-toggle" onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? '✕ Fechar' : '🤖 Assistente IA'}
        {!isOpen && registros.length > 0 && (
          <span className="chat-badge">{registros.length}</span>
        )}
      </button>

      {isOpen && (
        <div className="chat-window">
          <div className="chat-header">
            <div>
              <h3>Assistente de Logística</h3>
              <p>{registros.length} registro{registros.length !== 1 ? 's' : ''} no sistema</p>
            </div>
            {messages.length > 0 && (
              <button className="chat-clear" onClick={clearChat} title="Limpar conversa">
                🗑️
              </button>
            )}
          </div>

          <div className="chat-messages">
            {messages.length === 0 && (
              <div className="chat-welcome">
                <p>Olá! Sou seu assistente de logística.</p>
                <p>Posso ajudar com:</p>
                <ul>
                  <li>Consultas sobre motoristas e veículos</li>
                  <li>Estatísticas de operações</li>
                  <li>Análise de entradas e saídas</li>
                  <li>Identificação de padrões</li>
                </ul>
                <p>Como posso ajudar?</p>
              </div>
            )}

            {messages.map((msg, i) => (
              <div key={i} className={`message ${msg.role} ${msg.isError ? 'error' : ''}`}>
                <div className="message-label">
                  {msg.role === 'user' ? '👤 Você' : '🤖 Assistente'}
                </div>
                <div className="message-content">{msg.content}</div>
              </div>
            ))}

            {loading && (
              <div className="message assistant">
                <div className="message-label">🤖 Assistente</div>
                <div className="message-content loading">
                  <span></span><span></span><span></span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="chat-input-area">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Digite sua pergunta... (Enter para enviar, Shift+Enter para nova linha)"
              rows={2}
              disabled={loading}
            />
            <button
              className="chat-send"
              onClick={sendMessage}
              disabled={loading || !input.trim()}
            >
              Enviar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ChatAssistant;
