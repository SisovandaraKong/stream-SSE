"use client";

import { useEffect, useState } from "react";

interface Product {
  uuid: string;
  name: string;
  description: string;
}

export default function StreamProducts() {
  const [messages, setMessages] = useState<Product[]>([]);

  useEffect(() => {
    const eventSource = new EventSource("http://localhost:8080/api/v1/products/stream");

    eventSource.onmessage = (event) => {
      setMessages(prev => [...prev, JSON.parse(event.data)]);
    };

    eventSource.onerror = (err) => {
      console.error("SSE error:", err);
      eventSource.close();
    };

    return () => eventSource.close();
  }, []);

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Streaming Products</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {messages.map((m, i) => (
          <div 
            key={i}
            className="border border-gray-300 rounded-lg p-4 shadow-sm hover:shadow-md transition"
          >
            <h3 className="text-xl font-semibold text-blue-600 mb-2">{m.name}</h3>
            <p className="text-gray-700">{m.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
