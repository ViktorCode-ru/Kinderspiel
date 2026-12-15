// Pausenhof-Champions – Mehrspieler-Server
// Alle Geräte verbinden sich per WebSocket mit einem "Raum" (pro Raum-Code ein Durable Object).
// Der Server reicht die Nachrichten nur weiter: Gastgeber → alle Gäste und Gast → Gastgeber.
// Pro Raum 1 Gastgeber + bis zu 3 Gäste (Tag-Team zu viert). Jedes Gerät hat ein Token: Wiederverbinden
// ersetzt nur die alte Verbindung mit demselben Token, ein Gerät zu viel bekommt "_full".
import { DurableObject } from 'cloudflare:workers';

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const m = url.pathname.match(/^\/room\/([a-z0-9-]{1,48})$/i);
    if (m) {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket erwartet', { status: 426 });
      return env.ROOMS.get(env.ROOMS.idFromName(m[1].toLowerCase())).fetch(req);
    }
    return new Response('Pausenhof-Server läuft ✅', {
      headers: { 'content-type': 'text/plain; charset=utf-8', 'access-control-allow-origin': '*' },
    });
  },
};

const MAX_GAESTE = 3;
const send = (ws, obj) => { try { ws.send(typeof obj === 'string' ? obj : JSON.stringify(obj)); } catch (e) {} };
const close = (ws, code, why) => { try { ws.close(code, why); } catch (e) {} };

export class Room extends DurableObject {
  async fetch(req) {
    const url = new URL(req.url);
    const role = url.searchParams.get('role') === 'host' ? 'host' : 'guest';
    const token = (url.searchParams.get('token') || '').slice(0, 40);
    const [client, server] = Object.values(new WebSocketPair());
    const same = this.ctx.getWebSockets(role);

    // Ein fremder Gastgeber hat diesen Code schon → ablehnen, Spiel wählt einen neuen Code
    if (role === 'host' && same.some(w => (w.deserializeAttachment() || {}).token !== token)) {
      server.accept(); send(server, { t: '_taken' }); close(server, 4001, 'taken');
      return new Response(null, { status: 101, webSocket: client });
    }
    // Wiederverbindung: alte Verbindung desselben Geräts ersetzen (Gastgeber: jede alte Gastgeber-Verbindung)
    const alt = role === 'host' ? same : same.filter(w => (w.deserializeAttachment() || {}).token === token);
    for (const w of alt) { w.serializeAttachment({ ...(w.deserializeAttachment() || {}), replaced: true }); close(w, 4000, 'replaced'); }
    // Raum voll: schon 3 andere Gäste da
    if (role === 'guest' && same.length - alt.length >= MAX_GAESTE) {
      server.accept(); send(server, { t: '_full' }); close(server, 4002, 'full');
      return new Response(null, { status: 101, webSocket: client });
    }

    this.ctx.acceptWebSocket(server, [role]);
    server.serializeAttachment({ role, token });
    const peers = this.ctx.getWebSockets(role === 'host' ? 'guest' : 'host');
    send(server, { t: '_peer', on: peers.length > 0 });
    for (const p of peers) send(p, { t: '_peer', on: true });
    return new Response(null, { status: 101, webSocket: client });
  }

  webSocketMessage(ws, msg) {
    const { role } = ws.deserializeAttachment() || {};
    if (!role) return;
    for (const p of this.ctx.getWebSockets(role === 'host' ? 'guest' : 'host')) send(p, msg);
  }

  gone(ws) {
    const a = ws.deserializeAttachment() || {};
    if (!a.role || a.replaced) return;
    for (const p of this.ctx.getWebSockets(a.role === 'host' ? 'guest' : 'host')) send(p, { t: '_peer', on: false });
  }
  webSocketClose(ws, code) { this.gone(ws); close(ws, 1000, 'bye'); }
  webSocketError(ws) { this.gone(ws); }
}
