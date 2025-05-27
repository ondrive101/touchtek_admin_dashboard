import { io } from "socket.io-client";

let socket;

export const connectSocket = (session) => {
  // Remove image field from session
  const sessionNew = {
    user: (({ image, ...rest }) => rest)(session.user),
  };

  if (!socket) {
    socket = io("http://localhost:5000", {
      auth: { sessionUser: sessionNew },
      withCredentials: true,
      transports: ["websocket"], // optional, force websocket only
    });

  

    socket.on("connect", () => {
      socket.emit("get-contacts");
    });

    socket.on("connect_error", (err) => { 
      console.error("Socket connection error:", err);
    });
  }

  return socket;
};

export const subscribeToContactList = (callback) => {
  if (!socket) return;

  socket.on("update-contacts", (data) => {
    callback(data);
  });
};

// ✅ New function to create a chat for a new user
export const createNewChat = (user, callback) => {
  if (!socket) return;


  console.log('calling create new chat', user)

  socket.emit("create-chat", { user });

  if (callback) {
    socket.on("update-create-chat", (chatData) => {
      callback(chatData);
    });
  }
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null; // reset for clean reconnects
  }
};
