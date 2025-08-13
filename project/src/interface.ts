export interface LogEntry {
    page: string;
    ip: string;
}

export interface PageStats {
    totalViews: number;
    uniqueIps: Set<string>;
}