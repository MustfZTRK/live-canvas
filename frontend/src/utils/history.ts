// Undo/Redo History Manager
export class HistoryManager<T> {
    private history: T[] = [];
    private currentIndex: number = -1;
    private maxSize: number = 50;

    constructor(maxSize: number = 50) {
        this.maxSize = maxSize;
    }

    push(state: T): void {
        // Remove any states after current index
        this.history = this.history.slice(0, this.currentIndex + 1);
        
        // Add new state
        this.history.push(state);
        
        // Limit history size
        if (this.history.length > this.maxSize) {
            this.history.shift();
        } else {
            this.currentIndex++;
        }
    }

    undo(): T | null {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            return this.history[this.currentIndex];
        }
        return null;
    }

    redo(): T | null {
        if (this.currentIndex < this.history.length - 1) {
            this.currentIndex++;
            return this.history[this.currentIndex];
        }
        return null;
    }

    canUndo(): boolean {
        return this.currentIndex > 0;
    }

    canRedo(): boolean {
        return this.currentIndex < this.history.length - 1;
    }

    clear(): void {
        this.history = [];
        this.currentIndex = -1;
    }

    getCurrentState(): T | null {
        return this.history[this.currentIndex] || null;
    }
}
