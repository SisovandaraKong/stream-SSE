"use client";

import { useEffect, useState, useRef } from "react";

interface Product {
  uuid: string;
  name: string;
  description: string;
}

export default function RealTimeProducts() {
  const [items, setItems] = useState<Product[]>([]);
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    let currentBatch: Product[] = [];
    let batchTimeout: NodeJS.Timeout;

    eventSourceRef.current = new EventSource(
      "http://localhost:8080/api/v1/products/stream-realtime"
    );

    eventSourceRef.current.onmessage = (event: MessageEvent) => {
      const product = JSON.parse(event.data);
      
      // Accumulate products in current batch
      currentBatch.push(product);
      
      // Clear previous timeout and set new one
      clearTimeout(batchTimeout);
      batchTimeout = setTimeout(() => {
        // Update UI with complete batch
        setItems([...currentBatch]);
        currentBatch = [];
      }, 100); // Wait 100ms after last product to render batch
    };

    return () => {
      console.log("Closing SSE connection...");
      clearTimeout(batchTimeout);
      eventSourceRef.current?.close();
    };
  }, []);

  const stopStream = () => {
    eventSourceRef.current?.close();
    console.log("SSE stopped by user");
  };

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-4">Real-Time Products</h1>
        <button 
          onClick={stopStream}
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded transition"
        >
          Stop Streaming
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((p) => (
          <div 
            key={p.uuid}
            className="border border-gray-300 rounded-lg p-4 shadow-sm hover:shadow-md transition"
          >
            <h3 className="text-xl font-semibold text-blue-600 mb-2">{p.name}</h3>
            <p className="text-gray-700">{p.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
