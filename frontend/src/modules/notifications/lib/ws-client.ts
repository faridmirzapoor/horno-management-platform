"use client";

import type { WebSocketTicketResponse } from "../types/websocket";

type MessageHandler = (data: unknown) => void;
type StateHandler = (state: "connecting" | "open" | "closed" | "error") => void;

export interface NotificationsSocketOptions {
  /** تابعی که تیکت تازه می‌گیرد (چون تیکت یک‌بارمصرف و کوتاه‌عمر است) */
  getTicket: () => Promise<WebSocketTicketResponse>;
  onMessage?: MessageHandler;
  onStateChange?: StateHandler;
  /** حداکثر تلاش برای reconnect (پیش‌فرض ۱۰) */
  maxRetries?: number;
}

const BASE_RECONNECT_DELAY = 1_000;
const MAX_RECONNECT_DELAY = 30_000;

export class NotificationsSocket {
  private ws: WebSocket | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private retries = 0;
  private connecting = false;
  private manuallyClosed = false;
  private readonly opts: Required<Omit<NotificationsSocketOptions, "onMessage" | "onStateChange">> &
    Pick<NotificationsSocketOptions, "onMessage" | "onStateChange">;

  constructor(opts: NotificationsSocketOptions) {
    this.opts = {
      maxRetries: 10,
      ...opts,
    };
  }

  async connect() {
    if (this.connecting) return;
    if (this.ws?.readyState === WebSocket.OPEN) return;
    if (this.ws?.readyState === WebSocket.CONNECTING) return;

    this.manuallyClosed = false;
    this.connecting = true;
    this.opts.onStateChange?.("connecting");

    let ticket: WebSocketTicketResponse;
    try {
      ticket = await this.opts.getTicket();
    } catch {
      this.connecting = false;
      if (this.manuallyClosed) return;
      this.opts.onStateChange?.("error");
      this.scheduleReconnect();
      return;
    }

    this.connecting = false;
    if (this.manuallyClosed) return;

    let ws: WebSocket;
    try {
      const url = new URL(ticket.websocket_path, window.location.origin);
      if (
        url.origin !== window.location.origin ||
        url.search.length > 0 ||
        url.hash.length > 0 ||
        ticket.subprotocol !== "notifications.ticket.v1"
      ) {
        throw new Error("Invalid WebSocket ticket response.");
      }
      url.protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      ws = new WebSocket(url.toString(), ticket.subprotocol);
    } catch {
      this.opts.onStateChange?.("error");
      this.scheduleReconnect();
      return;
    }
    this.ws = ws;

    ws.onopen = () => {
      try {
        ws.send(JSON.stringify({ type: "authenticate", ticket: ticket.ticket }));
        ticket = { ...ticket, ticket: "" };
      } catch {
        this.opts.onStateChange?.("error");
        ws.close();
      }
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (
          data &&
          (data.type === "notifications.resync" ||
            data.type === "notifications.changed")
        ) {
          this.retries = 0;
          this.opts.onStateChange?.("open");
          this.opts.onMessage?.(data);
        }
      } catch {
        this.opts.onStateChange?.("error");
        ws.close();
      }
    };

    ws.onerror = () => {
      this.opts.onStateChange?.("error");
    };

    ws.onclose = () => {
      this.ws = null;
      this.opts.onStateChange?.("closed");
      if (!this.manuallyClosed) this.scheduleReconnect();
    };
  }

  private scheduleReconnect() {
    if (this.manuallyClosed) return;
    if (this.retries >= this.opts.maxRetries) return;

    const delay = Math.min(
      BASE_RECONNECT_DELAY * Math.pow(2, this.retries),
      MAX_RECONNECT_DELAY,
    );
    this.retries += 1;

    this.reconnectTimer = setTimeout(() => {
      void this.connect();
    }, delay);
  }

  disconnect() {
    this.manuallyClosed = true;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // ignore
      }
      this.ws = null;
    }
  }
}