import Fastify from 'fastify';
import { Queue } from 'bullmq';
import { connection, QUEUE_NAME, redisSubscriber, CHANNEL_NAME } from './config';
import { randomUUID } from 'crypto';

const fastify = Fastify({ logger: true });

// Register the plugin
fastify.register(require('@fastify/websocket'));

const orderQueue = new Queue(QUEUE_NAME, { 
    connection,
    defaultJobOptions: {
        attempts: 3, 
        backoff: { type: 'exponential', delay: 1000 }
    }
});

// Health check
fastify.get('/', async () => {
    return { status: 'OK', message: 'Order Execution Engine is Running!' };
});

// API to submit orders
fastify.post('/api/orders/execute', async (request, reply) => {
    const { tokenIn, amount } = request.body as any;
    const orderId = randomUUID();
    await orderQueue.add('execute-order', { orderId, tokenIn, amount });
    return { orderId, status: 'pending' };
});

fastify.get('/ws/orders', { websocket: true } as any, ((connection: any, req: any) => {
    
    const socket = connection.socket; 

    console.log('Client connected to WebSocket');

    redisSubscriber.subscribe(CHANNEL_NAME, (err) => {
        if (err) console.error("Redis Subscribe Error:", err);
    });

    redisSubscriber.on('message', (channel: string, message: string) => {
        if (channel === CHANNEL_NAME) {
            // Check if socket is open (readyState 1) before sending
            if (socket.readyState === 1) {
                socket.send(message);
            }
        }
    });

    socket.on('close', () => {
        console.log('Client disconnected');
    });
}) as any);

const start = async () => {
    try {
        await import('./worker'); 
        await fastify.listen({ port: 3000 });
        console.log('Server running at http://localhost:3000');
    } catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
};
start();