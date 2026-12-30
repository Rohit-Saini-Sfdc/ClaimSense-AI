import { useState } from "react";

const C = {
  navy:"#0F2D52", blue:"#1D4ED8", green:"#15803D", amber:"#92400E", red:"#B91C1C",
  bg:{ blue:"#DBEAFE", green:"#DCFCE7", amber:"#FEF3C7", red:"#FEE2E2", gray:"#F3F4F6" },
  br:{ blue:"#93C5FD", green:"#86EFAC", amber:"#FCD34D", red:"#FCA5A5", gray:"#E5E7EB" },
};

const ACTIVITIES = [
  ["BUILD", "Build MCP Lambda", "One handler routes /claims, /docs and /policies to mock systems. RBAC enforces that adjusters only read their assigned claims.", "60 min"],
  ["BUILD", "Deploy API boundary", "Zip Lambda, create the function, create HTTP API Gateway and wire the Cognito JWT authorizer. No valid token, no access.", "30 min"],
  ["BUILD", "Create test users", "Alice in adjuster group and Bob in senior-adjuster group. Group membership must be correct before testing.", "15 min"],
  ["BUILD", "Connect agents to live MCP", "Agents call the live MCP endpoint and pass the logged-in user's JWT on every request.", "30 min"],
  ["TEST", "Run two-user RBAC test", "Alice requests a claim not assigned to her and receives 403. Bob requests the same claim and receives 200 with full data.", "30 min"],
  ["TEST", "Verify audit trail", "Open CloudWatch Logs and confirm every MCP call logs user ID, action and resource ID.", "15 min"],
];

const OUTPUTS = [
  "MCP server live on Lambda + API Gateway",
  "Cognito JWT auth enforced on all routes",
  "RBAC confirmed for adjuster vs senior-adjuster",
  "Two-user test result documented",
  "Audit trail verified in CloudWatch Logs",
];

function Box({ title, children, type="info" }) {
  const map = { info:[C.bg.blue,C.br.blue,C.blue], tip:[C.bg.green,C.br.green,C.green], warn:[C.bg.amber,C.br.amber,C.amber], danger:[C.bg.red,C.br.red,C.red] };
  const [bg, br, color] = map[type] || map.info;
  return <div style={{ background:bg, border:`0.5px solid ${br}`, borderRadius:8, padding:"12px 14px", marginBottom:12 }}>
    <div style={{ color, fontSize:10, fontWeight:700, letterSpacing:".06em", textTransform:"uppercase", marginBottom:6 }}>{title}</div>
    <div style={{ color:"#374151", fontSize:13, lineHeight:1.75 }}>{children}</div>
  </div>;
}

function Flow() {
  return (
    <div style={{ display:"grid", gridTemplateColumns:"repeat(5, 1fr)", gap:8, marginBottom:14 }}>
      {["Cognito JWT", "Agent", "MCP API", "RBAC Check", "Mock Systems"].map((label, i) => (
        <div key={label} style={{ minHeight:70, background:i===3 ? C.bg.amber : "#F9FAFB", border:"0.5px solid #E5E7EB", borderRadius:8, padding:10, textAlign:"center" }}>
          <div style={{ color:C.navy, fontSize:12, fontWeight:700 }}>{label}</div>
          <div style={{ color:"#9CA3AF", fontSize:10, marginTop:6 }}>{i < 4 ? "→" : "data"}</div>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [visible, setVisible] = useState("alice");
  return (
    <div style={{ fontFamily:"-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif", maxWidth:760, margin:"0 auto", padding:"1.25rem 0 2rem" }}>
      <div style={{ marginBottom:16 }}>
        <div style={{ color:"#9CA3AF", fontSize:10, fontWeight:700, letterSpacing:".06em", textTransform:"uppercase" }}>Week 4 · Integration, MCP & RBAC · ~3 hrs</div>
        <div style={{ color:C.navy, fontSize:20, fontWeight:650, marginTop:3 }}>Security Review Ready</div>
        <div style={{ color:"#6B7280", fontSize:12, marginTop:4 }}>ClaimSense AI · Lambda MCP server + Cognito + audit trail</div>
      </div>

      <Box type="danger" title="Scenario">
        The demo impressed the CIO, but security blocked the pilot: the agent cannot yet prove who sees what, and there is no paper trail of actions taken.
      </Box>

      <div style={{ background:"white", border:"0.5px solid #E5E7EB", borderRadius:10, padding:"18px 20px", marginBottom:14 }}>
        <div style={{ color:C.navy, fontSize:15, fontWeight:650, marginBottom:10 }}>Runtime Flow</div>
        <Flow />
        <Box type="tip" title="Rule">
          Authorization is enforced at the MCP layer, not in the prompt. The agent can ask; the tool decides whether the logged-in user is allowed to see the resource.
        </Box>
      </div>

      <div style={{ background:"white", border:"0.5px solid #E5E7EB", borderRadius:10, padding:"18px 20px", marginBottom:14 }}>
        <div style={{ color:C.navy, fontSize:15, fontWeight:650, marginBottom:8 }}>What The FDE Does This Week</div>
        {ACTIVITIES.map(([type, title, detail, time]) => (
          <div key={title} style={{ display:"grid", gridTemplateColumns:"72px 1fr 66px", gap:10, padding:"10px 0", borderBottom:"0.5px solid #E5E7EB" }}>
            <span style={{ color:type==="TEST" ? C.amber : C.green, background:type==="TEST" ? C.bg.amber : C.bg.green, borderRadius:99, padding:"3px 8px", fontSize:10, fontWeight:700, textAlign:"center", height:22 }}>{type}</span>
            <div><div style={{ color:"#111827", fontSize:13, fontWeight:600 }}>{title}</div><div style={{ color:"#6B7280", fontSize:12, lineHeight:1.65, marginTop:3 }}>{detail}</div></div>
            <div style={{ color:"#9CA3AF", fontSize:11, textAlign:"right" }}>{time}</div>
          </div>
        ))}
      </div>

      <div style={{ background:"white", border:"0.5px solid #E5E7EB", borderRadius:10, padding:"18px 20px", marginBottom:14 }}>
        <div style={{ color:C.navy, fontSize:15, fontWeight:650, marginBottom:10 }}>Two-User Test</div>
        <div style={{ display:"flex", gap:6, marginBottom:10 }}>
          {["alice","bob"].map(u => <button key={u} onClick={() => setVisible(u)} style={{ border:"0.5px solid #BFDBFE", background:visible===u ? C.blue : "white", color:visible===u ? "white" : C.blue, borderRadius:6, padding:"6px 12px", cursor:"pointer" }}>{u}</button>)}
        </div>
        {visible === "alice" ? (
          <Box type="warn" title="Alice · adjuster">
            Requests a claim assigned to Carol. Expected result: <strong>403 denied</strong>. This proves cross-record access is blocked.
          </Box>
        ) : (
          <Box type="tip" title="Bob · senior-adjuster">
            Requests the same claim. Expected result: <strong>200 allowed</strong> with claim, documents and policy data. This proves role-based elevation is working.
          </Box>
        )}
      </div>

      <div style={{ background:"white", border:"0.5px solid #E5E7EB", borderRadius:10, padding:"18px 20px", marginBottom:14 }}>
        <div style={{ color:C.navy, fontSize:15, fontWeight:650, marginBottom:8 }}>Deliverables</div>
        {OUTPUTS.map(item => <div key={item} style={{ color:"#374151", fontSize:13, padding:"8px 0", borderBottom:"0.5px solid #F3F4F6" }}>✓ {item}</div>)}
      </div>

      <Box title="AWS commands this week">
        <code>zip mcp.zip mcp_server/handler.py</code><br/>
        <code>aws lambda create-function --function-name claimsense-mcp ...</code><br/>
        <code>aws apigatewayv2 create-api --name claimsense-mcp --protocol-type HTTP</code><br/>
        <code>aws cognito-idp admin-create-user --username alice ...</code>
      </Box>
    </div>
  );
}
