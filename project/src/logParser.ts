import * as fs from 'fs';
import * as path from 'path';
import { LogEntry, PageStats } from './interface';
class LogParser {
    private logEntries: LogEntry[] = [];
    public parseLogFile(filePath: string): void {
        try {
            if (!fs.existsSync(filePath)) {
                throw new Error(`Log file ${filePath} does not exist`);
            }
            const fileContent = fs.readFileSync(filePath, 'utf-8');
            this.logEntries = fileContent
                .split('\n')
                .filter(line => line.trim() !== '')
                .map(line => {
                    const [page, ip] = line.trim().split(' ');
                    if (!page || !ip) {
                        throw new Error(`Invalid log entry format: ${line}`);
                    }
                    return { page, ip };
                });
        } catch (error) {
            throw new Error(`Error reading or parsing log file: ${(error as Error).message}`);
        }
    }
    public addLogEntry(filePath: string, page: string, ip: string): void {
        try {
            if (!fs.existsSync(filePath)) {
                fs.writeFileSync(filePath, '', 'utf-8');
            }
            const logEntry = `${page} ${ip}\n`;
            fs.appendFileSync(filePath, logEntry, 'utf-8');
            this.logEntries.push({ page, ip });
        } catch (error) {
            throw new Error(`Error adding log entry: ${(error as Error).message}`);
        }
    }
    public getPageViews(): { page: string; totalViews: number }[] {
        const pageStats = this.aggregateStats();
        return Array.from(pageStats.entries())
            .map(([page, stats]) => ({
                page,
                totalViews: stats.totalViews,
            }))
            .sort((a, b) => b.totalViews - a.totalViews);
    }
    public getUniquePageViews(): { page: string; uniqueViews: number }[] {
        const pageStats = this.aggregateStats();
        return Array.from(pageStats.entries())
            .map(([page, stats]) => ({
                page,
                uniqueViews: stats.uniqueIps.size,
            }))
            .sort((a, b) => b.uniqueViews - a.uniqueViews);
    }
    private aggregateStats(): Map<string, PageStats> {
        const stats = new Map<string, PageStats>();
        for (const entry of this.logEntries) {
            if (!stats.has(entry.page)) {
                stats.set(entry.page, {
                    totalViews: 0,
                    uniqueIps: new Set(),
                });
            }
            const pageStat = stats.get(entry.page)!;
            pageStat.totalViews += 1;
            pageStat.uniqueIps.add(entry.ip);
        }
        return stats;
    }
    public printResults(): void {
        console.log('Page Views:');
        this.getPageViews().forEach(({ page, totalViews }) => {
            console.log(`${page} ${totalViews} visits`);
        });
        console.log('\nUnique Page Views:');
        this.getUniquePageViews().forEach(({ page, uniqueViews }) => {
            console.log(`${page} ${uniqueViews} unique views`);
        });
    }
}
function main() {
    try {
        const parser = new LogParser();
        const logFilePath = path.join(__dirname, '..', 'web.log');
        parser.parseLogFile(logFilePath);
        parser.printResults();
    } catch (error) {
        console.error(`Error: ${(error as Error).message}`);
        process.exit(1);
    }
}
if (require.main === module) {
    main();
}
export { LogParser, LogEntry, PageStats };