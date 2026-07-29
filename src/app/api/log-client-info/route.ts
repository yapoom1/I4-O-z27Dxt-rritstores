import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
  try {
    const data = await request.json();
    // Write to a log file inside the project directory instead of a hardcoded external path
    const logDir = path.join(process.cwd(), 'logs');
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
    const logPath = path.join(logDir, 'client-info.log');
    const logLine = `[${new Date().toISOString()}] UA: ${data.userAgent} | Webdriver: ${data.webdriver}\n`;
    fs.appendFileSync(logPath, logLine, 'utf8');
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("=== API LOG ERROR ===", err);
    return NextResponse.json({ success: false, error: String(err) }, { status: 500 });
  }
}
