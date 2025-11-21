export interface Quote {
    dex: 'Raydium' | 'Meteora';
    price: number;
    fee: number;
}

export class MockDexRouter {
    private basePrice = 100; // Base price

    // Utility to simulate network latency
    private async sleep(ms: number) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async getRaydiumQuote(amount: number): Promise<Quote> {
        await this.sleep(200); // Simulate delay
        // Price variance
        return {
            dex: 'Raydium',
            price: this.basePrice * (0.98 + Math.random() * 0.04),
            fee: 0.003
        };
    }

    async getMeteoraQuote(amount: number): Promise<Quote> {
        await this.sleep(200); // Simulate delay 
        return {
            dex: 'Meteora',
            price: this.basePrice * (0.97 + Math.random() * 0.05),
            fee: 0.002
        };
    }

    // The Routing Logic 
    async findBestRoute(amount: number): Promise<Quote> {
        const [raydium, meteora] = await Promise.all([
            this.getRaydiumQuote(amount),
            this.getMeteoraQuote(amount)
        ]);

        console.log(`Routing Decision: Raydium(${raydium.price}) vs Meteora(${meteora.price})`); // Log decision
        
        // Return the one with the higher price 
        return raydium.price > meteora.price ? raydium : meteora;
    }

    async executeTransaction(dex: string) {
        await this.sleep(2000 + Math.random() * 1000); // Simulate 2-3s executio
        return {
            txHash: 'sol_' + Math.random().toString(36).substring(7),
            status: 'confirmed'
        };
    }
}