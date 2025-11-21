# Order Execution Engine

A high-throughput, concurrent order execution engine built with Node.js, Fastify, BullMQ (Redis), and PostgreSQL. This system mocks a DEX router that intelligently routes orders between Raydium and Meteora on Solana.

## 🚀 Features
- **Concurrent Processing:** Handles multiple orders simultaneously using BullMQ workers.
- **Smart Routing:** Simulates fetching quotes from Raydium/Meteora and selecting the best price.
- **Real-Time Updates:** Streams order status (`pending` -> `routing` -> `confirmed`) via WebSockets.
- **Resilience:** Automatic retries with exponential backoff for failed orders.

## 🛠 Tech Stack
- **Language:** TypeScript / Node.js
- **Server:** Fastify (API & WebSocket)
- **Queue:** BullMQ + Redis
- **Database:** PostgreSQL (Persistence) + Redis (Caching/PubSub)
- **Testing:** Jest

## 📐 Design Decisions

### Why "Market Order"?
I chose to implement **Market Orders** because they represent the core "immediate execution" flow essential for high-frequency trading engines. This allowed me to focus on optimizing the latency of the routing logic and the real-time feedback loop without the complexity of order book management.

### Extensibility
To support **Limit Orders**, we would introduce a scheduled "cron" job or a price-listener worker that monitors live price feeds. When a target price is hit, it would inject the order into the existing execution queue.
To support **Sniper Orders**, we would add a listener for mempool events (e.g., "Liquidity Added" transactions) which would trigger the immediate submission of the buy order into the queue.

## ⚙️ Setup & Installation

### Prerequisites
- Node.js (v16+)
- Docker Desktop (for local Redis/Postgres)

### Running Locally
1. **Clone the repo**
   ```bash
   git clone https://github.com/gargprash123/Order-Execution-Engine.git
   cd order-engine