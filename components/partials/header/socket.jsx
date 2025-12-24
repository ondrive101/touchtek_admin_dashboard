"use client";
import { useSocketStore } from "@/store";
import { useSession } from "next-auth/react";
import { useShallow } from 'zustand/react/shallow';
import { Wifi, WifiOff } from "lucide-react";
import { useState, useEffect, useRef } from "react";


export default function SocketStatus() {
  const { isConnected, socket, connect, disconnect, reconnect } = useSocketStore(
    useShallow((state) => ({
      isConnected: state.isConnected,
      socket: state.socket,
      connect: state.connect,
      disconnect: state.disconnect,
      reconnect: state.reconnect
    }))
  );
  const { data: session, status } = useSession();
  const [isLoading, setIsLoading] = useState(false);
  const hasAttemptedConnection = useRef(false);

  // Auto-connect on mount if not connected
  useEffect(() => {
    const attemptConnection = async () => {
      if (
        status === "authenticated" && 
        !isConnected && 
        !hasAttemptedConnection.current &&
        session?.user?.accessToken
      ) {
        hasAttemptedConnection.current = true;
        setIsLoading(true);
        try {
          await connect(session.user.accessToken);
        } catch (error) {
          console.error("Auto-connect failed:", error);
        } finally {
          setIsLoading(false);
        }
      }
    };

    attemptConnection();
  }, [status, isConnected, session?.user?.accessToken]);

  const handleToggle = async () => {
    setIsLoading(true);
    try {
      if (isConnected) {
        disconnect();
      } else {
        if (socket) {
          reconnect();
        } else {
          await connect(session?.user?.accessToken);
        }
      }
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <button
      onClick={handleToggle}
      disabled={isLoading}
      title={isConnected ? "Click to disconnect" : "Click to connect"}
      className={`
        group relative
        flex items-center justify-center
        p-2
        rounded-lg
        transition-all duration-300 ease-out
        ${isConnected 
          ? "hover:bg-emerald-100" 
          : "hover:bg-gray-100"
        }
        ${isLoading ? "cursor-not-allowed opacity-70" : "cursor-pointer"}
        active:scale-95
      `}
    >
      <div className={`relative flex items-center justify-center ${isLoading ? "opacity-50" : "opacity-100"} transition-opacity duration-300`}>
        {isConnected ? (
          <Wifi 
            size={18} 
            className="text-emerald-500 stroke-[2.5] group-hover:scale-110 transition-transform"
          />
        ) : (
          <WifiOff 
            size={18} 
            className="text-gray-400 stroke-[2.5] group-hover:scale-110 transition-transform"
          />
        )}
      </div>
    </button>
  );
}
