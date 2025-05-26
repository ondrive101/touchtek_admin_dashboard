import { api } from "@/config/axios.config";

import { io } from "socket.io-client";

let socket;

export const connectSocket = (session) => {
  if (!socket) {
    //remove image field from session
    const sessionNew = {
      user: (({ image, ...rest }) => rest)(session.user),
    };

    // Initialize socket connection with session user data
    const newSocket = io("http://localhost:5000", {
      auth: { sessionUser: sessionNew?.user },
    });

    console.log("Socket connected");
    socket = newSocket;

  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
  }
};

export const getContacts = async () => {
  const response = await api.get("/chat");
  return response.data;
};

// export const getMessages = async (id) => {
//   try {
//     const response = await api.get(`/chat/messages/${id}`);
//     console.log("Response from getMessages:", response.data);
//     return response.data || [];
//   } catch (error) {
//     console.error("Error fetching messages:", error);
//     throw error;
//   }
// };
export const deleteMessage = async (obj) => {
  console.log("Object to be sent:", obj); // Add this log statement
  try {
    await api.delete(`/chat/messages/${obj.selectedChatId}`, { data: obj });
  } catch (error) {
    console.error("Error deleting message:", error);
    // Handle error gracefully (e.g., display an error message to the user)
  }
};

export const getProfile = async () => {
  const response = await api.get("/chat/profile-data");

  return response.data;
};

export const sendMessage = async (msg) => {
  const response = await api.post("/chat/messages", msg);
  return response.data;
};
