
import { useContext, useEffect } from "react";

import AuthContext from "../../context/authContext";

import {
  connectSocket,
  disconnectSocket,
} from "../../services/socket";

const SocketManager = () => {
  const { user, loading } = useContext(AuthContext);

  useEffect(() => {
    // Wait until authentication checking finishes
    if (loading) {
      return;
    }

    // Connect only authenticated users
    if (user) {
      connectSocket();
    } else {
      disconnectSocket();
    }

    // Disconnect when authentication state changes
    return () => {
      disconnectSocket();
    };
  }, [user, loading]);

  return null;
};

export default SocketManager;
