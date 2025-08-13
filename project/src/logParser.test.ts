import { LogParser } from './logParser';
import * as fs from 'fs';
import * as path from 'path';
describe('LogParser', () => {
    let parser: LogParser;
    let tempFilePath: string;
    beforeEach(() => {
        parser = new LogParser();
        tempFilePath = path.join(__dirname, 'test.log');
    });
    afterEach(() => {
        if (fs.existsSync(tempFilePath)) {
            fs.unlinkSync(tempFilePath);
        }
    });
    test('should parse log file correctly', () => {
        const mockContent = '/index 104.181.16.140\n/contact 227.32.4.180\n';
        fs.writeFileSync(tempFilePath, mockContent);
        parser.parseLogFile(tempFilePath);
        expect((parser as any).logEntries).toEqual([
            { page: '/index', ip: '104.181.16.140' },
            { page: '/contact', ip: '227.32.4.180' },
        ]);
    });
    test('should add log entry correctly', () => {
        fs.writeFileSync(tempFilePath, '');
        parser.addLogEntry(tempFilePath, '/newpage', '192.168.1.1');
        const content = fs.readFileSync(tempFilePath, 'utf-8');
        expect(content).toBe('/newpage 192.168.1.1\n');
        parser.parseLogFile(tempFilePath);
        expect((parser as any).logEntries).toEqual([{ page: '/newpage', ip: '192.168.1.1' }]);
    });
    test('should calculate page views correctly', () => {
        const mockContent = '/index 1.1.1.1\n/index 2.2.2.2\n/home 1.1.1.1\n';
        fs.writeFileSync(tempFilePath, mockContent);
        parser.parseLogFile(tempFilePath);
        expect(parser.getPageViews()).toEqual([
            { page: '/index', totalViews: 2 },
            { page: '/home', totalViews: 1 },
        ]);
    });
    test('should calculate unique page views correctly', () => {
        const mockContent = '/index 1.1.1.1\n/index 1.1.1.1\n/home 2.2.2.2\n';
        fs.writeFileSync(tempFilePath, mockContent);
        parser.parseLogFile(tempFilePath);
        expect(parser.getUniquePageViews()).toEqual([
            { page: '/index', uniqueViews: 1 },
            { page: '/home', uniqueViews: 1 },
        ]);
    });
    test('should handle empty file', () => {
        fs.writeFileSync(tempFilePath, '');
        parser.parseLogFile(tempFilePath);
        expect((parser as any).logEntries).toEqual([]);
    });
    test('should throw error for nonexistent file', () => {
        expect(() => parser.parseLogFile('nonexistent.log')).toThrow(/does not exist/);
    });
    test('should throw error for invalid format', () => {
        fs.writeFileSync(tempFilePath, '/index\n');
        expect(() => parser.parseLogFile(tempFilePath)).toThrow(/Invalid log entry format/);
    });
});