import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { Logger } from "@nestjs/common";

@WebSocketGateway({
  cors: {
    origin: [
      "http://localhost:5173",
      "http://localhost:4000",
      "https://rv-rental-fe.vercel.app"
    ],
    credentials: true,
  },
})
export class NotificationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(NotificationsGateway.name);

  handleConnection(client: Socket) {
    const userId = client.handshake.query.userId as string;
    if (userId) {
      client.join(`user_${userId}`);
      this.logger.log(`Client connected: ${client.id}, joined room: user_${userId}`);
    } else {
      this.logger.warn(`Client connected: ${client.id} without userId`);
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  /**
   * Send notification to a specific user room
   */
  sendNotification(userId: string, notification: any) {
    this.server.to(`user_${userId}`).emit("newNotification", notification);
  }

  @SubscribeMessage("ping")
  handlePing(client: Socket) {
    client.emit("pong", { message: "Server is alive" });
  }
}
