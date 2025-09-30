import React, { useEffect, useRef, useState } from 'react';

export default function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [items, setItems] = useState([
    { role: 'assistant', content: 'Bonjour! Comment puis-je vous aider aujourd\u2019hui ?' },
  ]);
  const listRef = useRef(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [items, open]);

  const send = async (e) => {
    e?.preventDefault?.();
    const text = input.trim();
    if (!text) return;
    setItems((prev) => [...prev, { role: 'user', content: text }]);
    setInput('');
    try {
      const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
      const res = await fetch('/api/assistant/chat/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-XSRF-TOKEN': csrf },
        credentials: 'include',
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      if (res.ok) {
        setItems((prev) => [...prev, { role: 'assistant', content: data.reply }]);
      } else {
        setItems((prev) => [...prev, { role: 'assistant', content: 'D\u00e9sol\u00e9, je ne peux pas r\u00e9pondre pour le moment.' }]);
      }
    } catch (e) {
      setItems((prev) => [...prev, { role: 'assistant', content: 'Erreur r\u00e9seau, r\u00e9essayez.' }]);
    }
  };

  return (
    <div className="fixed z-50 bottom-4 right-4">
      {!open && (
        <button onClick={() => setOpen(true)} className="rounded-full h-14 w-14 bg-gradient-to-r from-emerald-500 to-orange-500 text-white shadow-lg hover:opacity-95">
          💬
        </button>
      )}

      {open && (
        <div className="w-80 sm:w-96 h-96 bg-white/95 backdrop-blur-md border border-gray-100 rounded-2xl shadow-xl flex flex-col overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-white/80">
            <div className="flex items-center gap-2">
              <img src="/static/images/Fichier 11-8.png" alt="logo" className="h-6 w-6" />
              <span className="text-sm font-semibold text-gray-800">Assistante IA</span>
            </div>
            <button onClick={() => setOpen(false)} className="text-gray-500 hover:text-gray-700">✕</button>
          </div>

          <div ref={listRef} className="flex-1 overflow-y-auto p-3 space-y-3">
            {items.map((m, i) => (
              <div key={i} className={`text-sm ${m.role === 'user' ? 'text-right' : 'text-left'}`}>
                <span className={`inline-block px-3 py-2 rounded-lg ${m.role === 'user' ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-800'}`}>{m.content}</span>
              </div>
            ))}
          </div>

          <form onSubmit={send} className="p-3 border-t border-gray-100 bg-white/80 flex items-center gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Posez votre question..."
              className="flex-1 rounded-lg border border-gray-200 px-3 py-2 focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 outline-none"
            />
            <button className="rounded-lg bg-gradient-to-r from-emerald-500 to-orange-500 text-white px-3 py-2 text-sm hover:opacity-95">Envoyer</button>
          </form>
        </div>
      )}
    </div>
  );
}

