import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { useScrapingStatus, useStartScraping } from "../hooks/useScraper";

export default function ScraperPanel() {
  const { data: status } = useScrapingStatus();
  const startScraping = useStartScraping();
  const [logs, setLogs] = useState<string[]>([]);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [logs]);

  const handleStart = () => {
    setLogs((prev) => [...prev, `[${new Date().toISOString()}] Starting scraping session...`]);
    startScraping.mutate(undefined, {
      onSuccess: () => {
        setLogs((prev) => [...prev, `[${new Date().toISOString()}] Scraping task queued successfully`]);
      },
      onError: (err) => {
        setLogs((prev) => [...prev, `[${new Date().toISOString()}] ERROR: ${err.message}`]);
      },
    });
  };

  const isRunning = status?.status === "running";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Scraper Control Panel</h1>
        <Badge variant={isRunning ? "default" : "secondary"}>
          {isRunning ? "Running" : "Idle"}
        </Badge>
      </div>

      {/* Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Scraper Controls</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3">
            <Button onClick={handleStart} disabled={isRunning}>
              {isRunning ? "Scraping in Progress..." : "Start Scraping"}
            </Button>
            <Button variant="outline" disabled={!isRunning}>
              Stop
            </Button>
          </div>

          {/* Progress bar */}
          {isRunning && (
            <div className="w-full bg-slate-200 rounded-full h-3">
              <div
                className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                style={{ width: `${status?.progress ?? 0}%` }}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Live Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-sm text-slate-500">Pages Scraped</p>
            <p className="text-3xl font-bold">{status?.pages_scraped ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-sm text-slate-500">Vehicles Found</p>
            <p className="text-3xl font-bold">{status?.items_found ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-sm text-slate-500">New Items</p>
            <p className="text-3xl font-bold text-green-600">
              {status?.items_new ?? 0}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-sm text-slate-500">Errors</p>
            <p className="text-3xl font-bold text-red-600">
              {status?.errors ?? 0}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Live Log Console */}
      <Card>
        <CardHeader>
          <CardTitle>Live Log</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            ref={logRef}
            className="bg-slate-900 text-green-400 font-mono text-xs p-4 rounded-lg h-64 overflow-y-auto"
          >
            {logs.length === 0 ? (
              <p className="text-slate-500">
                Waiting for scraping session to start...
              </p>
            ) : (
              logs.map((line, i) => (
                <div key={i} className="py-0.5">
                  {line}
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Session History */}
      <Card>
        <CardHeader>
          <CardTitle>Session History</CardTitle>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="pb-2">Date</th>
                <th className="pb-2">Status</th>
                <th className="pb-2">Pages</th>
                <th className="pb-2">Items</th>
                <th className="pb-2">Errors</th>
                <th className="pb-2">Duration</th>
              </tr>
            </thead>
            <tbody className="text-slate-600">
              <tr className="border-b">
                <td className="py-2" colSpan={6}>
                  No sessions yet. Start your first scraping session above.
                </td>
              </tr>
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
