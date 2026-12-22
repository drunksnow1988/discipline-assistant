import express from "express";

const app = express();
app.use(express.json());
app.use((_req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  next();
});

const violations: { time: string; name: string; reason: string }[] = [];

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, message: "纪律助手后端活着" });
});

app.get("/api/plan", (_req, res) => {
  res.json({
    date: "2026-12-22",
    holdings: [
      { name: "海马汽车", stopLine: 3.55, action: "破线全清" },
      { name: "国光电器", stopLine: 13.68, action: "破线全清" },
      { name: "科创半导体设备ETF", stopLine: 0.82, action: "破线减半" },
    ],
    rule: "盘中只看持仓破没破线，不打开旧自选页",
  });
});

app.post("/api/violations", (req, res) => {
  const { name, reason } = req.body;
  const item = { time: new Date().toISOString(), name, reason };
  violations.push(item);
  res.json({ ok: true, count: violations.length });
});

app.get("/api/violations", (_req, res) => {
  res.json(violations);
});

app.listen(3001, () => {
  console.log("server running at http://localhost:3001");
});