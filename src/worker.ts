import { Worker, Job } from 'bullmq';
import { connection, QUEUE_NAME, redisPublisher, CHANNEL_NAME } from './config';
import { MockDexRouter } from './mockRouter';

const router = new MockDexRouter();

// Helper to publish status to WebSocket
const publishUpdate = async (orderId: string, status: string, data?: any) => {
    const message = JSON.stringify({ orderId, status, ...data });
    await redisPublisher.publish(CHANNEL_NAME, message);
};

export const orderWorker = new Worker(QUEUE_NAME, async (job: Job) => {
    const { orderId, amount } = job.data;

    try {
        // Step 1: Routing
        await publishUpdate(orderId, 'routing');
        const bestQuote = await router.findBestRoute(amount);
        
        // Step 2: Building Transaction
        await publishUpdate(orderId, 'building', { dex: bestQuote.dex, price: bestQuote.price });
        
        // Step 3: Submitted (Simulate sending to network)
        await publishUpdate(orderId, 'submitted');
        
        // Step 4: Execution & Settlement
        const result = await router.executeTransaction(bestQuote.dex);
        
        // Step 5: Confirmed
        await publishUpdate(orderId, 'confirmed', { txHash: result.txHash });
        
        console.log(`Order ${orderId} complete.`);
        
    } catch (error: any) {
        await publishUpdate(orderId, 'failed', { reason: error.message });
        throw error; // Throwing triggers BullMQ retry logic
    }
}, { 
    connection,
    concurrency: 10, // Handle 10 concurrent orders 
    limiter: {
        max: 100,    // 100 orders...
        duration: 60000 // ...per minute
    } 
});