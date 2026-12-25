import { useEffect, useState } from "react";
import ApmEventList from "./ApmEventList";

type Holding = { name: string; stopLine: number; action: string };
type Plan = { date: string; holdings: Holding[]; rule: string };

export default function App() {
  const [plan, setPlan] = useState<Plan | null>(null);

  const [name, setName] = useState("");
  const [reason, setReason] = useState("");
  const [count, setCount] = useState(0);
  const [stats, setStats] = useState<{ total: number; last7Days: number } | null>(null);

  useEffect(() => {
    fetch("http://localhost:3001/api/violations/stats")
      .then((r) => r.json())
      .then(setStats);
  }, []);

  useEffect(() => {
    fetch("http://localhost:3001/api/plan")
      .then((r) => r.json())
      .then(setPlan);
  }, []);

  async function submit() {
    const r = await fetch("http://localhost:3001/api/violations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, reason }),
    });
    const data = await r.json();
    setCount(data.count);
    setName("");
    setReason("");
  }

  if (!plan) return <p>加载中…</p>;

  return (
    <div style={{ fontFamily: "sans-serif", padding: 24 }}>
      <h1>交易纪律助手</h1>
      <p>{plan.date} 今日计划</p>
      {plan.holdings.map((h) => (
        <div key={h.name} style={{ border: "1px solid #ccc", borderRadius: 8, padding: 12, marginBottom: 8 }}>
          <strong>{h.name}</strong>　卖出线 {h.stopLine}　{h.action}
        </div>
      ))}
      <p>{plan.rule}</p>
      <h2>想买计划外的票？先登记</h2>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="股票名" />
      <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="为什么想买" />
      <button onClick={submit}>登记</button>
      <p>今日已登记 {count} 次</p>
      {stats && <p>违规总计 {stats.total} 次，最近 7 天 {stats.last7Days} 次</p>}
      <ApmEventList />
    </div>
  );
}