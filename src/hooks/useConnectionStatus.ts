import { useEffect, useState } from 'react';
import type { ConnectionStatus } from '../types/market';
import { WsManager } from '../ws/WsManager';

export function useConnectionStatus(): ConnectionStatus {
  const [status, setStatus] = useState<ConnectionStatus>(WsManager.getStatus());

  useEffect(() => {
    WsManager.connect();
    return WsManager.onStatus(setStatus);
  }, []);

  return status;
}
