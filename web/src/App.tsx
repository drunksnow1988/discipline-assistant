import { useEffect, useState } from "react";

type Holding = { name: string; stopLine: number; action: string };
type Plan = { date: string; holdings: Holding[]; rule: string };

export default function App() {
  const [plan, setPlan] = useState<Plan | null>(null);

  useEffect(() => {
    fetch("http://localhost:3001/api/plan")
      .then((r) => r.json())
      .then(setPlan);
  }, []);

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
    </div>
  );
}