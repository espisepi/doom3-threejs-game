/**
 * Event system for inter-system communication
 * Similar to Doom 3's event system architecture
 */
export class EventSystem {
    private listeners: Map<string, Set<Function>> = new Map();
    private eventQueue: Array<{ type: string; data: any; timestamp: number }> = [];
    private isProcessing: boolean = false;

    constructor() {
        this.initialize();
    }

    public async initialize(): Promise<void> {
        console.log('EventSystem initialized');
    }

    /**
     * Subscribe to an event
     */
    public on(eventType: string, callback: Function): void {
        if (!this.listeners.has(eventType)) {
            this.listeners.set(eventType, new Set());
        }
        this.listeners.get(eventType)!.add(callback);
    }

    /**
     * Unsubscribe from an event
     */
    public off(eventType: string, callback: Function): void {
        const listeners = this.listeners.get(eventType);
        if (listeners) {
            listeners.delete(callback);
            if (listeners.size === 0) {
                this.listeners.delete(eventType);
            }
        }
    }

    /**
     * Emit an event
     */
    public emit(eventType: string, data?: any): void {
        const event = {
            type: eventType,
            data,
            timestamp: performance.now()
        };

        // Add to queue for processing
        this.eventQueue.push(event);

        // Process events if not already processing
        if (!this.isProcessing) {
            this.processEvents();
        }
    }

    /**
     * Process queued events
     */
    private processEvents(): void {
        this.isProcessing = true;

        while (this.eventQueue.length > 0) {
            const event = this.eventQueue.shift()!;
            this.dispatchEvent(event);
        }

        this.isProcessing = false;
    }

    /**
     * Dispatch a single event
     */
    private dispatchEvent(event: { type: string; data: any; timestamp: number }): void {
        const listeners = this.listeners.get(event.type);
        if (listeners) {
            listeners.forEach(callback => {
                try {
                    callback(event.data);
                } catch (error) {
                    console.error(`Error in event listener for ${event.type}:`, error);
                }
            });
        }
    }

    /**
     * Remove all listeners for an event type
     */
    public removeAllListeners(eventType: string): void {
        this.listeners.delete(eventType);
    }

    /**
     * Clear all listeners
     */
    public clear(): void {
        this.listeners.clear();
        this.eventQueue = [];
    }

    /**
     * Get event statistics
     */
    public getStats() {
        return {
            listenerCount: Array.from(this.listeners.values()).reduce((sum, set) => sum + set.size, 0),
            eventTypes: this.listeners.size,
            queuedEvents: this.eventQueue.length
        };
    }
}
