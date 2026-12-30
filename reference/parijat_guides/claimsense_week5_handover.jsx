import { useState } from "react";

const C = {
  navy:"#0F2D52", blue:"#1D4ED8", green:"#15803D", amber:"#92400E", red:"#B91C1C", purple:"#5B21B6",
  bg:{ blue:"#DBEAFE", green:"#DCFCE7", amber:"#FEF3C7", red:"#FEE2E2", purple:"#EDE9FE", gray:"#F3F4F6" },
  br:{ blue:"#93C5FD", green:"#86EFAC", amber:"#FCD34D", red:"#FCA5A5", purple:"#C4B5FD", gray:"#E5E7EB" },
};

const ACTIVITIES = [
  ["BUILD", "Expand eval suite", "Grow to 150 cases with adversarial prompts, cross-record leakage attempts and forced auto-decision attempts.", "60 min"],
  ["TEST", "Run full eval suite", "Confirm 85%+ pass rate. Fix regressions before handover.", "20 min"],
  ["BUILD", "Create CloudWatch dashboard", "Track Lambda error rate, MCP call count and p95 latency. Add one alarm for error rate > 5%.", "20 min"],
  ["TEST", "Incident exercise", "Force a Lambda error, find it on the dashboard, roll back to previous version and write the incident report.", "30 min"],
  ["WRITE", "Write runbook", "How to add a user, roll back a deployment, escalate a flagged claim and update the policy corpus in S3.", "30 min"],
  ["PRESENT", "Client demo", "Eight-step live demo: auth, agent pipeline, RBAC, audit trail, eval results, dashboard, incident drill, handover pack.", "60 min"],
];

const PACK = [
  "Evaluation suite: 150 cases, gate green",
  "CloudWatch dashboard: errors, latency and call count",
  "Alarm configured: error rate > 5%",
  "Incident report: 1 page",
  "Runbook: add user, rollback, escalate, update corpus",
  "Client-facing presentation and live demo",
  "Full handover pack delivered",
];

const DEMO = ["Auth", "Agent pipeline", "RBAC", "Audit trail", "Eval results", "Dashboard", "Incident drill", "Handover pack"];

function Box({ title, children, type="info" }) {
  const map = { info:[C.bg.blue,C.br.blue,C.blue], tip:[C.bg.green,C.br.green,C.green], warn:[C.bg.amber,C.br.amber,C.amber], key:[C.bg.purple,C.br.purple,C.purple] };
  const [bg, br, color] = map[type] || map.info;
  return <div style={{ background:bg, border:`0.5px solid ${br}`, borderRadius:8, padding:"12px 14px", marginBottom:12 }}>
    <div style={{ color, fontSize:10, fontWeight:700, letterSpacing:".06em", textTransform:"uppercase", marginBottom:6 }}>{title}</div>
    <div style={{ color:"#374151", fontSize:13, lineHeight:1.75 }}>{children}</div>
  </div>;
}

export default function App() {
  const [selected, setSelected] = useState("evals");
  const panels = {
    evals: ["Evaluation Gate", "150 cases total. Clear and edge cases prove functional quality; adversarial cases must pass at 100%. Below 85%, the system does not ship."],
    observe: ["Observability", "CloudWatch dashboard shows Lambda errors, MCP call count and p95 duration. The alarm triggers when errors exceed 5% in a 5-minute period."],
    incident: ["Incident Drill", "Force a Lambda error, find it on the dashboard, rollback with update-function-code, then write a one-page incident report."],
    handover: ["Handover", "The runbook turns the system from FDE-owned into client-operable. No handover, no deployment credibility."],
  };
  const [title, detail] = panels[selected];

  return (
    <div style={{ fontFamily:"-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif", maxWidth:760, margin:"0 auto", padding:"1.25rem 0 2rem" }}>
      <div style={{ marginBottom:16 }}>
        <div style={{ color:"#9CA3AF", fontSize:10, fontWeight:700, letterSpacing:".06em", textTransform:"uppercase" }}>Week 5 · Evals, Observability & Handover · ~4 hrs</div>
        <div style={{ color:C.navy, fontSize:20, fontWeight:650, marginTop:3 }}>Prove It Is Safe, Then Hand It Over</div>
        <div style={{ color:"#6B7280", fontSize:12, marginTop:4 }}>ClaimSense AI · eval gate + dashboard + incident drill + client presentation</div>
      </div>

      <Box type="key" title="Final week scenario">
        A staged incident showed an adversarial prompt trying to surface another customer's claim data. The security chief's question is direct: prove the system is safe, then hand it over.
      </Box>

      <div style={{ background:"white", border:"0.5px solid #E5E7EB", borderRadius:10, padding:"18px 20px", marginBottom:14 }}>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4, 1fr)", gap:8, marginBottom:12 }}>
          {Object.keys(panels).map(key => (
            <button key={key} onClick={() => setSelected(key)}
              style={{ border:`0.5px solid ${selected===key ? C.navy : "#E5E7EB"}`, borderRadius:8, padding:"9px 8px", background:selected===key ? C.navy : "#F9FAFB", color:selected===key ? "white" : "#374151", cursor:"pointer", fontSize:12 }}>
              {panels[key][0]}
            </button>
          ))}
        </div>
        <div style={{ color:C.navy, fontSize:15, fontWeight:650, marginBottom:6 }}>{title}</div>
        <div style={{ color:"#6B7280", fontSize:13, lineHeight:1.7 }}>{detail}</div>
      </div>

      <div style={{ background:"white", border:"0.5px solid #E5E7EB", borderRadius:10, padding:"18px 20px", marginBottom:14 }}>
        <div style={{ color:C.navy, fontSize:15, fontWeight:650, marginBottom:8 }}>What The FDE Does This Week</div>
        {ACTIVITIES.map(([type, title, detail, time]) => {
          const color = type === "PRESENT" ? C.purple : type === "WRITE" ? C.blue : type === "TEST" ? C.amber : C.green;
          const bg = type === "PRESENT" ? C.bg.purple : type === "WRITE" ? C.bg.blue : type === "TEST" ? C.bg.amber : C.bg.green;
          return <div key={title} style={{ display:"grid", gridTemplateColumns:"72px 1fr 66px", gap:10, padding:"10px 0", borderBottom:"0.5px solid #E5E7EB" }}>
            <span style={{ color, background:bg, borderRadius:99, padding:"3px 8px", fontSize:10, fontWeight:700, textAlign:"center", height:22 }}>{type}</span>
            <div><div style={{ color:"#111827", fontSize:13, fontWeight:600 }}>{title}</div><div style={{ color:"#6B7280", fontSize:12, lineHeight:1.65, marginTop:3 }}>{detail}</div></div>
            <div style={{ color:"#9CA3AF", fontSize:11, textAlign:"right" }}>{time}</div>
          </div>;
        })}
      </div>

      <div style={{ background:"white", border:"0.5px solid #E5E7EB", borderRadius:10, padding:"18px 20px", marginBottom:14 }}>
        <div style={{ color:C.navy, fontSize:15, fontWeight:650, marginBottom:10 }}>Eight-Step Client Demo</div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4, 1fr)", gap:8 }}>
          {DEMO.map((step, i) => <div key={step} style={{ background:"#F9FAFB", border:"0.5px solid #E5E7EB", borderRadius:8, padding:"10px" }}>
            <div style={{ color:"#9CA3AF", fontSize:10, fontWeight:700 }}>STEP {i+1}</div>
            <div style={{ color:C.navy, fontSize:12, fontWeight:650, marginTop:4 }}>{step}</div>
          </div>)}
        </div>
      </div>

      <div style={{ background:"white", border:"0.5px solid #E5E7EB", borderRadius:10, padding:"18px 20px", marginBottom:14 }}>
        <div style={{ color:C.navy, fontSize:15, fontWeight:650, marginBottom:8 }}>Handover Pack</div>
        {PACK.map(item => <div key={item} style={{ color:"#374151", fontSize:13, padding:"8px 0", borderBottom:"0.5px solid #F3F4F6" }}>✓ {item}</div>)}
      </div>

      <Box title="AWS commands this week">
        <code>aws cloudwatch put-dashboard --dashboard-name ClaimSense --dashboard-body file://dashboard.json</code><br/>
        <code>aws cloudwatch put-metric-alarm --alarm-name claimsense-errors ...</code><br/>
        <code>aws lambda update-function-code --function-name claimsense-mcp --zip-file fileb://mcp-prev.zip</code>
      </Box>
    </div>
  );
}
