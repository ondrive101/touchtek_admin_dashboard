import { create } from "zustand";
import { siteConfig } from "@/config/site";
import { io } from "socket.io-client";
import { persist, createJSONStorage } from "zustand/middleware";
export const useThemeStore = create(
  persist(
    (set) => ({
      theme: siteConfig.theme,
      setTheme: (theme) => set({ theme }),
      radius: siteConfig.radius,
      setRadius: (value) => set({ radius: value }),
      layout: siteConfig.layout,
      setLayout: (value) => {
        set({ layout: value });

        // If the new layout is "semibox," also set the sidebarType to "popover"
        if (value === "semibox") {
          useSidebar.setState({ sidebarType: "popover" });
        }
        if (value === "horizontal") {
          useSidebar.setState({ sidebarType: "classic" });
        }
        //
        if (value === "horizontal") {
          // update  setNavbarType
          useThemeStore.setState({ navbarType: "sticky" });
        }
      },
      navbarType: siteConfig.navbarType,
      setNavbarType: (value) => set({ navbarType: value }),
      footerType: siteConfig.footerType,
      setFooterType: (value) => set({ footerType: value }),
      isRtl: false,
      setRtl: (value) => set({ isRtl: value }),
    }),
    {
      name: "theme-store",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

export const useSidebar = create(
  persist(
    (set) => ({
      collapsed: false,
      setCollapsed: (value) => set({ collapsed: value }),
      sidebarType:
        siteConfig.layout === "semibox" ? "popover" : siteConfig.sidebarType,
      setSidebarType: (value) => {
        set({ sidebarType: value });
      },
      subMenu: false,
      setSubmenu: (value) => set({ subMenu: value }),
      // background image
      sidebarBg: siteConfig.sidebarBg,
      setSidebarBg: (value) => set({ sidebarBg: value }),
      mobileMenu: false,
      setMobileMenu: (value) => set({ mobileMenu: value }),
    }),
    {
      name: "sidebar-store",
      storage: createJSONStorage(() => localStorage),
    }
  )
);





const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_SITE_URL;

export const useSocketStore = create((set, get) => ({
  socket: null,
  isConnected: false,
  connectionError: null,

  connect: (token) => {
    console.log('calling connection in store', token, SOCKET_URL)
    const { socket: currentSocket } = get();

    if (currentSocket) {
      currentSocket.disconnect();
    }

    const newSocket = io(SOCKET_URL, {
      auth: token ? { token } : undefined,
      transports: ["websocket"], // More secure than polling
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000, // Add timeout
      autoConnect: true,
    });

    newSocket.on("connect", () => {
      console.log("Socket connected");
      set({ isConnected: true, connectionError: null });
    });

    newSocket.on("disconnect", (reason) => {
      console.log("Socket disconnected:", reason);
      set({ isConnected: false });
    });

    newSocket.on("connect_error", (error) => {
      console.error("Socket connection error:", error.message);
      set({ isConnected: false, connectionError: error.message });
      
      // Handle auth errors
      if (error.message === "unauthorized" || error.message === "Authentication error") {
        console.error("Authentication failed - invalid token");
        // You can trigger a logout or token refresh here
        get().disconnect();
      }
    });

    // Handle server-side auth rejection
    newSocket.on("error", (error) => {
      console.error("Socket error:", error);
    });

    set({ socket: newSocket });
    return newSocket;
  },

  // Update token and reconnect
  updateToken: (newToken) => {
    const { socket } = get();
    if (socket) {
      socket.auth = { token: newToken };
      socket.disconnect().connect();
    }
  },

  disconnect: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null, isConnected: false, connectionError: null });
    }
  },

  reconnect: () => {
    const { socket } = get();
    if (socket) {
      socket.connect();
    }
  },

  emit: (event, data) => {
    const { socket, isConnected } = get();
    if (socket && isConnected) {
      socket.emit(event, data);
    } else {
      console.warn("Socket not connected. Event not sent:", event);
    }
  },

  on: (event, callback) => {
    const { socket } = get();
    if (socket) {
      socket.on(event, callback);
    }
  },

  off: (event, callback) => {
    const { socket } = get();
    if (socket) {
      socket.off(event, callback);
    }
  },
}));

