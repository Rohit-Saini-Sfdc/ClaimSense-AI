import { useState } from "react";

const C = {
  navy: "#0F2D52", blue: "#1D4ED8", green: "#15803D", amber: "#92400E",
  red: "#B91C1C", purple: "#5B21B6", teal: "#0E7490",
  bg: { blue:"#DBEAFE", green:"#DCFCE7", amber:"#FEF3C7", red:"#FEE2E2", purple:"#EDE9FE", teal:"#CFFAFE", gray:"#F3F4F6" },
  br: { blue:"#93C5FD", green:"#86EFAC", amber:"#FCD34D", red:"#FCA5A5", purple:"#C4B5FD", gray:"#E5E7EB" },
};

const ACTIVITIES = [
  ["BUILD","Scaffold the repo", "Folder structure, docker-compose.yml, requirements.txt, .env.example. Any team member should clone and run in under five minutes.", "30 min"],
  ["BUILD","Build the four-agent pipeline", "Document Intake extracts claim data; Coverage Check performs RAG-grounded policy lookup; Claim Assessment flags fraud, total loss and injury; Decision Draft produces the recommendation with citations.", "90 min"],
  ["BUILD","Containerise", "Write a multi-stage Dockerfile with non-root user and health check. Run docker compose up and verify agents plus mock systems communicate.", "30 min"],
  ["BUILD","Set up local RAG", "Index the policy corpus in local OpenSearch. Coverage Check must return grounded policy citations, not invented clauses.", "30 min"],
  ["BUILD","Add CI eval gate", "GitHub Actions pipeline: build -> eval gate at 85% -> push image to ECR. A red eval gate blocks release.", "30 min"],
  ["TEST","Run four synthetic outcomes", "Approve, flag, route to specialist and deny. Verify each first decision matches the expected case.", "30 min"],
];

const AGENTS = [
  ["Document Intake", "Extract structured claim JSON from FNOL, repair estimate, damage description and available documents.", "#7C3AED"],
  ["Coverage Check", "Retrieve policy clauses, determine coverage, deductible and exclusions, then cite every coverage statement.", "#0E7490"],
  ["Claim Assessment", "Score fraud signals, total-loss threshold, injury routing and high-value payment risk.", "#D97706"],
  ["Decision Draft", "Synthesize the upstream outputs into approve, deny, flag review or route specialist. Human confirmation remains required.", "#15803D"],
];

const OUTPUTS = [
  "Working four-agent pipeline via docker compose up",
  "Dockerfile and docker-compose.yml",
  "GitHub Actions CI with 85% eval gate",
  "RAG live with visible policy citations",
  "All four claim types returning correct first decisions",
];

function Box({ title, children, type="info" }) {
  const map = {
    info: [C.bg.blue, C.br.blue, C.blue],
    tip: [C.bg.green, C.br.green, C.green],
    warn: [C.bg.amber, C.br.amber, C.amber],
    key: [C.bg.purple, C.br.purple, C.purple],
  };
  const [bg, br, color] = map[type] || map.info;
  return (
    <div style={{ background:bg, border:`0.5px solid ${br}`, borderRadius:8, padding:"12px 14px", marginBottom:12 }}>
      <div style={{ color, fontSize:10, fontWeight:700, letterSpacing:".06em", textTransform:"uppercase", marginBottom:6 }}>{title}</div>
      <div style={{ color:"#374151", fontSize:13, lineHeight:1.75 }}>{children}</div>
    </div>
  );
}

function ActivityRow({ row }) {
  const [type, title, detail, time] = row;
  const color = type === "TEST" ? C.amber : C.green;
  const bg = type === "TEST" ? C.bg.amber : C.bg.green;
  return (
    <div style={{ display:"grid", gridTemplateColumns:"72px 1fr 66px", gap:10, padding:"10px 0", borderBottom:"0.5px solid #E5E7EB", alignItems:"start" }}>
      <span style={{ color, background:bg, borderRadius:99, padding:"3px 8px", fontSize:10, fontWeight:700, textAlign:"center" }}>{type}</span>
      <div>
        <div style={{ color:"#111827", fontSize:13, fontWeight:600 }}>{title}</div>
        <div style={{ color:"#6B7280", fontSize:12, lineHeight:1.65, marginTop:3 }}>{detail}</div>
      </div>
      <div style={{ color:"#9CA3AF", fontSize:11, textAlign:"right" }}>{time}</div>
    </div>
  );
}

export default function App() {
  const [checked, setChecked] = useState({});
  const done = OUTPUTS.filter((_, i) => checked[i]).length;

  return (
    <div style={{ fontFamily:"-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif", maxWidth:760, margin:"0 auto", padding:"1.25rem 0 2rem" }}>
      <div style={{ marginBottom:16 }}>
        <div style={{ color:"#9CA3AF", fontSize:10, fontWeight:700, letterSpacing:".06em", textTransform:"uppercase" }}>Week 3 · Building Production Agents · ~4 hrs</div>
        <div style={{ color:C.navy, fontSize:20, fontWeight:650, marginTop:3 }}>From Signed Contract to Working Pipeline</div>
        <div style={{ color:"#6B7280", fontSize:12, marginTop:4 }}>ClaimSense AI · OpenAI Agents SDK + local RAG + CI eval gate</div>
      </div>

      <Box type="key" title="Client pressure">
        Contract signed. You have one week to go from zero to a working four-agent pipeline with a passing eval gate in CI. The CIO wants a demo by Friday.
      </Box>

      <div style={{ background:"white", border:"0.5px solid #E5E7EB", borderRadius:10, padding:"18px 20px", marginBottom:14 }}>
        <div style={{ color:C.navy, fontSize:15, fontWeight:650, marginBottom:10 }}>The Four Agents</div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
          {AGENTS.map(([name, desc, color]) => (
            <div key={name} style={{ border:`0.5px solid ${color}55`, borderRadius:8, padding:"10px 12px", background:"#FAFAFA" }}>
              <div style={{ color, fontSize:12, fontWeight:700 }}>{name}</div>
              <div style={{ color:"#6B7280", fontSize:12, lineHeight:1.6, marginTop:4 }}>{desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ background:"white", border:"0.5px solid #E5E7EB", borderRadius:10, padding:"18px 20px", marginBottom:14 }}>
        <div style={{ color:C.navy, fontSize:15, fontWeight:650, marginBottom:8 }}>What The FDE Does This Week</div>
        {ACTIVITIES.map((row) => <ActivityRow key={row[1]} row={row} />)}
      </div>

      <div style={{ background:"white", border:"0.5px solid #E5E7EB", borderRadius:10, padding:"18px 20px", marginBottom:14 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
          <div style={{ color:C.navy, fontSize:15, fontWeight:650 }}>Deliverables</div>
          <div style={{ color: done === OUTPUTS.length ? C.green : C.blue, fontSize:12, fontWeight:700 }}>{done}/{OUTPUTS.length}</div>
        </div>
        {OUTPUTS.map((item, i) => (
          <div key={item} onClick={() => setChecked(c => ({...c, [i]: !c[i]}))}
            style={{ display:"flex", gap:10, padding:"9px 0", cursor:"pointer", borderBottom:"0.5px solid #F3F4F6" }}>
            <span style={{ width:18, height:18, borderRadius:4, flexShrink:0, border:`1.5px solid ${checked[i] ? C.green : "#D1D5DB"}`, background:checked[i] ? C.green : "white", color:"white", fontSize:12, textAlign:"center", lineHeight:"16px" }}>{checked[i] ? "✓" : ""}</span>
            <span style={{ color: checked[i] ? C.green : "#374151", fontSize:13, textDecoration:checked[i] ? "line-through" : "none" }}>{item}</span>
          </div>
        ))}
      </div>

      <Box type="info" title="AWS commands this week">
        <code>aws s3 sync ./data/policies/ s3://claimsense-docs/policies/</code><br/>
        <code>docker build -t $REGISTRY/claimsense/agents:latest ./agents</code><br/>
        <code>docker push $REGISTRY/claimsense/agents:latest</code>
      </Box>
    </div>
  );
}
