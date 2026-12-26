// apps/main/integrations/google/GoogleOAuthServer.ts
// Tiny ephemeral local HTTP server to receive the Google OAuth redirect.
// Google Desktop OAuth requires a localhost redirect — custom URI schemes are
// not allowed for OAuth 2.0 confidential desktop clients (Google policy).
// This server binds to 127.0.0.1 only, on a random port, and self-destructs
// after the first successful code exchange or a 120-second timeout.

import http from 'node:http';
import { URL } from 'node:url';

export interface OAuthCallbackResult {
  code: string;
  state: string;
}

export class GoogleOAuthServer {
  private server: http.Server | null = null;
  private port: number = 0;

  /** Starts the listener. Returns the redirect URI to embed in the auth URL. */
  async start(): Promise<string> {
    return new Promise((resolve, reject) => {
      this.server = http.createServer();
      this.server.listen(0, '127.0.0.1', () => {
        const addr = this.server!.address();
        if (!addr || typeof addr === 'string') {
          reject(new Error('Failed to bind OAuth listener'));
          return;
        }
        this.port = addr.port;
        resolve(this.redirectUri);
      });
      this.server.on('error', reject);
    });
  }

  get redirectUri(): string {
    return `http://127.0.0.1:${this.port}/oauth/callback`;
  }

  /**
   * Returns a promise that resolves with the OAuth code once the browser
   * redirects back, or rejects after 120 seconds.
   */
  waitForCode(): Promise<OAuthCallbackResult> {
    return new Promise((resolve, reject) => {
      if (!this.server) {
        reject(new Error('Server not started'));
        return;
      }

      const timeout = setTimeout(() => {
        this.stop();
        reject(new Error('OAuth timeout: no callback received within 120 seconds'));
      }, 120_000);

      this.server.on('request', (req, res) => {
        try {
          const url = new URL(req.url ?? '/', `http://127.0.0.1:${this.port}`);
          if (url.pathname !== '/oauth/callback') {
            res.writeHead(404).end();
            return;
          }

          const code = url.searchParams.get('code');
          const state = url.searchParams.get('state') ?? '';
          const error = url.searchParams.get('error');

          if (error) {
            res.writeHead(200, { 'Content-Type': 'text/html' }).end(
              '<!DOCTYPE html><html><body style="font-family:-apple-system,BlinkMacSystemFont,sans-serif;text-align:center;padding:60px;background:#0d0f16;color:#fff"><div style="margin-bottom:16px"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg></div><h2 style="margin:0 0 8px 0;font-size:20px;font-weight:600">Authorization Denied</h2><p style="color:#9ca3af;font-size:14px;margin:0">You can close this tab and return to Beacon.</p></body></html>',
            );
            clearTimeout(timeout);
            this.stop();
            reject(new Error(`Google OAuth denied: ${error}`));
            return;
          }

          if (!code) {
            res.writeHead(400).end('Missing code');
            return;
          }

          res.writeHead(200, { 'Content-Type': 'text/html' }).end(
            '<!DOCTYPE html><html><body style="font-family:-apple-system,BlinkMacSystemFont,sans-serif;text-align:center;padding:60px;background:#0d0f16;color:#fff"><div style="margin-bottom:16px"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg></div><h2 style="color:#fff;margin:0 0 8px 0;font-size:20px;font-weight:600">Beacon Connected</h2><p style="color:#9ca3af;font-size:14px;margin:0">Google Calendar is now syncing. You can close this tab and return to Beacon.</p></body></html>',
          );

          clearTimeout(timeout);
          this.stop();
          resolve({ code, state });
        } catch (err) {
          res.writeHead(500).end('Internal error');
          reject(err);
        }
      });
    });
  }

  stop(): void {
    if (this.server) {
      this.server.closeAllConnections?.();
      this.server.close();
      this.server = null;
    }
  }
}
