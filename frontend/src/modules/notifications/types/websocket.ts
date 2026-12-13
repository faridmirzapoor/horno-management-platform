export interface WebSocketTicketResponse {
  ticket: string;
  expires_in: number;
  expires_at: string;
  websocket_path: string;
  subprotocol: string;
}