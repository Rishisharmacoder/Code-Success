const { WebSocketServer } = require("ws");
const ChatMessage = require("./models/chatMessage");

const rooms = new Map();
const userSessions = new Map();

function setupCommunityChatWebSocket(server) {
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request, socket, head) => {
    if (request.url === '/community-chat') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    }
  });

  wss.on("connection", (ws) => {
    let currentUser = null;
    let currentRoom = null;

    const send = (data) => {
      if (ws.readyState === ws.OPEN) {
        ws.send(JSON.stringify(data));
      }
    };

    const broadcastToRoom = (roomId, data, excludeWs = null) => {
      if (!rooms.has(roomId)) return;
      const members = rooms.get(roomId);
      members.forEach((member) => {
        if (member.ws !== excludeWs && member.ws.readyState === member.ws.OPEN) {
          member.ws.send(JSON.stringify(data));
        }
      });
    };

    const sendOnlineCount = (roomId) => {
      if (!rooms.has(roomId)) return;
      const count = rooms.get(roomId).size;
      broadcastToRoom(roomId, { type: "online-count", room: roomId, count });
    };

    ws.on("message", async (raw) => {
      try {
        const msg = JSON.parse(raw.toString());

        switch (msg.type) {
          case "join": {
            const { room: roomId, userId, userName } = msg;
            if (!roomId || !userId || !userName) {
              send({ type: "error", content: "Missing join info" });
              return;
            }

            // Leave previous room
            if (currentRoom && rooms.has(currentRoom)) {
              rooms.get(currentRoom).delete(userId);
              sendOnlineCount(currentRoom);
            }

            // Join new room
            if (!rooms.has(roomId)) {
              rooms.set(roomId, new Map());
            }
            rooms.get(roomId).set(userId, { ws, userName });
            currentUser = { userId, userName };
            currentRoom = roomId;

            userSessions.set(userId, ws);

            send({ type: "joined", room: roomId, userId, userName });

            // Load recent messages
            const messages = await ChatMessage.find({ channel: roomId })
              .sort({ createdAt: -1 })
              .limit(50);
            send({ type: "history", messages: messages.reverse() });

            sendOnlineCount(roomId);
            break;
          }

          case "send-message": {
            if (!currentRoom || !currentUser) {
              send({ type: "error", content: "Join a room first" });
              return;
            }
            const text = (msg.text || "").trim();
            if (text.length < 1) return;

            const chatMsg = await ChatMessage.create({
              channel: currentRoom,
              userId: currentUser.userId,
              authorName: currentUser.userName,
              text,
            });

            const payload = {
              type: "new-message",
              _id: chatMsg._id,
              channel: currentRoom,
              userId: currentUser.userId,
              authorName: currentUser.userName,
              text,
              createdAt: chatMsg.createdAt,
            };

            broadcastToRoom(currentRoom, payload);
            break;
          }

          case "leave": {
            if (currentRoom && rooms.has(currentRoom)) {
              rooms.get(currentRoom).delete(currentUser?.userId);
              sendOnlineCount(currentRoom);
            }
            if (currentUser) userSessions.delete(currentUser.userId);
            currentRoom = null;
            currentUser = null;
            send({ type: "left" });
            break;
          }

          default:
            send({ type: "error", content: "Unknown message type" });
        }
      } catch (err) {
        console.error("Community WS error:", err.message);
      }
    });

    ws.on("close", () => {
      if (currentRoom && rooms.has(currentRoom) && currentUser) {
        rooms.get(currentRoom).delete(currentUser.userId);
        sendOnlineCount(currentRoom);
        userSessions.delete(currentUser.userId);
      }
    });
  });

  return wss;
}

module.exports = { setupCommunityChatWebSocket };
