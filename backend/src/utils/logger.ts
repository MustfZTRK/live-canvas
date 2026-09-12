// Simple Activity Logger
export interface ActivityLog {
  timestamp: string;
  userId: string;
  action: string;
  resource: string;
  details?: any;
}

class Logger {
  private logs: ActivityLog[] = [];
  private maxLogs: number = 1000;

  log(userId: string, action: string, resource: string, details?: any): void {
    const log: ActivityLog = {
      timestamp: new Date().toISOString(),
      userId,
      action,
      resource,
      details,
    };

    this.logs.push(log);

    // Keep only recent logs
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    // Console log for debugging
    console.log(`[${log.timestamp}] ${userId} ${action} ${resource}`);
  }

  getLogs(userId?: string, limit: number = 100): ActivityLog[] {
    let filtered = this.logs;

    if (userId) {
      filtered = filtered.filter((log) => log.userId === userId);
    }

    return filtered.slice(-limit);
  }

  getRecentActivity(minutes: number = 60): ActivityLog[] {
    const cutoff = new Date(Date.now() - minutes * 60 * 1000).toISOString();
    return this.logs.filter((log) => log.timestamp > cutoff);
  }

  clear(): void {
    this.logs = [];
  }
}

export const logger = new Logger();
