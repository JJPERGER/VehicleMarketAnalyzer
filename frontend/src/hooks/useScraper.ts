import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { getScrapingStatus, startScraping, stopScraping } from "@/services/api";
import type { ScrapingLogEntry } from "@/types/vehicle";

export function useScrapingStatus() {
  return useQuery({
    queryKey: ["scrapingStatus"],
    queryFn: getScrapingStatus,
    refetchInterval: 5000,
  });
}

export function useStartScraping() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (source?: string) => startScraping(source),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["scrapingStatus"] });
    },
  });
}

export function useStopScraping() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: stopScraping,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["scrapingStatus"] });
    },
  });
}

export function useScraperWebSocket() {
  const [logs, setLogs] = useState<ScrapingLogEntry[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const queryClient = useQueryClient();

  const connect = useCallback(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/api/v1/scraper/ws`;

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "log") {
          setLogs((prev) => [...prev.slice(-500), data.entry as ScrapingLogEntry]);
        } else if (data.type === "status_update") {
          queryClient.invalidateQueries({ queryKey: ["scrapingStatus"] });
        }
      } catch {
        // Non-JSON message, treat as log
        setLogs((prev) => [
          ...prev.slice(-500),
          {
            timestamp: new Date().toISOString(),
            level: "info",
            message: event.data,
          },
        ]);
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
    };

    ws.onerror = () => {
      setIsConnected(false);
    };
  }, [queryClient]);

  const disconnect = useCallback(() => {
    wsRef.current?.close();
    wsRef.current = null;
    setIsConnected(false);
  }, []);

  const clearLogs = useCallback(() => {
    setLogs([]);
  }, []);

  useEffect(() => {
    return () => {
      wsRef.current?.close();
    };
  }, []);

  return { logs, isConnected, connect, disconnect, clearLogs };
}
