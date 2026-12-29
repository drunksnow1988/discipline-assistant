import { useEffect, useState } from "react";

type ApmEventRow = {
  id: number;
  raw: string;
  received_at: string;
};

type ParsedEvent = {
  id: number;
  type: string;
  time: string;
  intervalMs: number;
  droppedFrames: number;
  sdkCostMs: number;
  stack: string;
  exception?: string;
  message?: string;
};

function parseRow(row: ApmEventRow): ParsedEvent {
  try {
    const obj = JSON.parse(row.raw);
    if (obj && obj.v === 1 && obj.payload) {
      return {
        id: row.id,
        type: obj.type ?? "unknown",
        time: new Date(obj.ts).toLocaleString(),
        intervalMs: Number(obj.payload.intervalMs),
        droppedFrames: Number(obj.payload.droppedFrames),
        sdkCostMs: Number(obj.payload.sdkCostMs),
        stack: obj.payload.stack ?? "",
        exception: obj.payload.exception ?? "",
        message: obj.payload.message ?? "",
      };
    }
  } catch (error) {}
  const parts = row.raw.split("|");
  return {
    id: row.id,
    type: "jank",
    time: new Date(Number(parts[0])).toLocaleString(),
    intervalMs: Number(parts[1]),
    droppedFrames: Number(parts[2]),
    sdkCostMs: Number(parts[3]),
    stack: parts.slice(4).join("|").replace(/\\n/g, "\n"),
  };
}

export default function ApmEventList() {
  const [events, setEvents] = useState<ParsedEvent[]>([]);

  useEffect(() => {
    fetch("http://localhost:3001/api/apm/events")
      .then((res) => res.json())
      .then((rows: ApmEventRow[]) => setEvents(rows.map(parseRow)));
  }, []);

  return (
    <div>
      <h2>APM 事件（共 {events.length} 条）</h2>
      {events.map((e) => (
        <div
          key={e.id}
          style={{ border: "1px solid #ccc", padding: 12, marginBottom: 8 }}
        >
          <div>
            #{e.id} · {e.time}
          </div>
          {e.type === "crash" ? (
            <div>
              崩溃 {e.exception} : {e.message}
            </div>
          ) : (
            <div>
              卡顿 {e.intervalMs}ms 丢帧 {e.droppedFrames} SDK自身耗时{" "}
              {e.sdkCostMs}ms
            </div>
          )}
          <details>
            <summary>查看堆栈</summary>
            <pre style={{ whiteSpace: "pre-wrap", fontSize: 12 }}>
              {e.stack}
            </pre>
          </details>
        </div>
      ))}
    </div>
  );
}
