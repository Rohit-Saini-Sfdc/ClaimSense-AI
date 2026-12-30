import { useState } from "react";

const NAVY = "#0F2D52";
const BLUE = "#1D4ED8";
const GREEN = "#15803D";
const AMBER = "#D97706";
const MUTED = "#9CA3AF";
const SILVER = "#E5E7EB";

const COMPONENTS = {
  console: {
    id:"console", label:"Adjuster Console", sub:"Streamlit UI", layer:"ui",
    color:NAVY, bg:"#EFF6FF",
    desc:"The thin client. Adjusters submit claims, review recommendations, and confirm decisions. No business logic lives here — it is purely a display and input layer.",
    tech:"Streamlit · Python · AWS App Runner (Week 5)",
    inputs:[], outputs:["orchestrator"],
  },
  orchestrator: {
    id:"orchestrator", label:"Agent Orchestrator", sub:"OpenAI Agents SDK", layer:"agents",
    color:BLUE, bg:"#DBEAFE",
    desc:"Manages the four-agent pipeline. Handles handoffs between agents, session state, and guardrails. Returns the final decision card to the console.",
    tech:"OpenAI Agents SDK · Python · ECS Fargate",
    inputs:["console"], outputs:["intake","coverage","assessment","decision"],
  },
  intake: {
    id:"intake", label:"Document Intake", sub:"Agent 1 of 4", layer:"agents",
    color:"#7C3AED", bg:"#EDE9FE",
    desc:"Reads the claim file and extracts structured data: vehicle, incident, damage, repair estimate, injuries, police report. Output feeds all downstream agents.",
    tech:"OpenAI GPT-4o-mini · Structured output",
    inputs:["orchestrator"], outputs:["coverage","assessment"],
  },
  coverage: {
    id:"coverage", label:"Coverage Check", sub:"Agent 2 of 4 · RAG", layer:"agents",
    color:"#0E7490", bg:"#CFFAFE",
    desc:"Verifies whether the loss type is covered, calculates net payable (gross minus deductible), and checks policy limits. Every claim in the output is cited from a policy clause.",
    tech:"OpenAI GPT-4o · RAG via OpenSearch · text-embedding-3-large",
    inputs:["orchestrator","intake"], outputs:["assessment"],
  },
  assessment: {
    id:"assessment", label:"Claim Assessment", sub:"Agent 3 of 4", layer:"agents",
    color:AMBER, bg:"#FEF3C7",
    desc:"Flags fraud signals, determines if repair exceeds ACV (total loss), flags high-value claims (>$25K net payable), and flags injury claims for routing.",
    tech:"OpenAI GPT-4o-mini · Fraud scoring",
    inputs:["orchestrator","intake","coverage"], outputs:["decision"],
  },
  decision: {
    id:"decision", label:"Decision Draft", sub:"Agent 4 of 4", layer:"agents",
    color:GREEN, bg:"#DCFCE7",
    desc:"Synthesises all upstream outputs into the final recommendation: approve, flag for review, route to specialist, or deny. Includes cited sources and next steps. Adjuster must confirm.",
    tech:"OpenAI GPT-4o · Structured output · Citation grounding",
    inputs:["orchestrator","assessment"], outputs:["mcp"],
  },
  mcp: {
    id:"mcp", label:"MCP Server", sub:"Integration layer", layer:"mcp",
    color:"#EA580C", bg:"#FFEDD5",
    desc:"The single point of contact between agents and all three backend systems. Enforces per-user permissions (RBAC via Cognito JWT), writes every action to the audit log, and ensures agents only see what the logged-in adjuster is allowed to see.",
    tech:"AWS Lambda · API Gateway · Python · Week 4",
    inputs:["decision"], outputs:["claims","docs","policy"],
  },
  claims: {
    id:"claims", label:"Claims System", sub:"Mock · Docker", layer:"systems",
    color:MUTED, bg:"#F3F4F6",
    desc:"Simulated claims management system. Returns claim records, status, assigned adjuster and history. All data served from claims.csv via Flask.",
    tech:"Flask · claims.csv · Port 3001",
    inputs:["mcp"], outputs:[],
  },
  docs: {
    id:"docs", label:"Document Store", sub:"Mock · Docker", layer:"systems",
    color:MUTED, bg:"#F3F4F6",
    desc:"Simulated document repository. Returns FNOL forms, police reports, repair estimates and photos (by description) for a given claim_id. Served from documents.csv.",
    tech:"Flask · documents.csv · Port 3002",
    inputs:["mcp"], outputs:[],
  },
  policy: {
    id:"policy", label:"Policy & Coverage KB", sub:"Mock · Docker + RAG", layer:"systems",
    color:MUTED, bg:"#F3F4F6",
    desc:"Simulated policy database. Serves raw policy text for RAG indexing, and supports lookup by policy_id. The Coverage Check agent queries this via OpenSearch vector search.",
    tech:"Flask · policies.csv · OpenSearch · Port 3003",
    inputs:["mcp"], outputs:[],
  },
  cognito: {
    id:"cognito", label:"AWS Cognito", sub:"Identity · Week 4", layer:"auth",
    color:"#0F2D52", bg:"#EFF6FF",
    desc:"User pool with four groups: adjuster, senior-adjuster, fraud-investigator, total-loss-appraiser. Issues JWT tokens that the MCP server validates on every request.",
    tech:"AWS Cognito · JWT · OAuth2",
    inputs:[], outputs:["mcp"],
  },
  opensearch: {
    id:"opensearch", label:"OpenSearch", sub:"Vector store · RAG", layer:"rag",
    color:"#0E7490", bg:"#CFFAFE",
    desc:"Stores policy text as dense vector embeddings (1536-dim, text-embedding-3-large). Coverage Check queries with the claim context to retrieve relevant policy clauses with similarity search.",
    tech:"OpenSearch 2.x · k-NN plugin · S3 source",
    inputs:[], outputs:["coverage"],
  },
  s3: {
    id:"s3", label:"Amazon S3", sub:"Document storage", layer:"aws",
    color:AMBER, bg:"#FEF3C7",
    desc:"Stores the policy corpus (for RAG indexing) and synthetic claim documents. The MCP document store fetches from here in production; mocked with CSV in local dev.",
    tech:"AWS S3 · boto3",
    inputs:[], outputs:["opensearch"],
  },
};

const LAYERS = [
  { id:"ui", label:"UI Layer", components:["console"] },
  { id:"agents", label:"Agent Pipeline", components:["orchestrator","intake","coverage","assessment","decision"] },
  { id:"mcp", label:"MCP Integration Layer", components:["mcp"] },
  { id:"systems", label:"Mock Systems (Dockerised)", components:["claims","docs","policy"] },
];

const SIDE = [
  { id:"auth", label:"Identity", components:["cognito"] },
  { id:"rag", label:"Vector Store", components:["opensearch"] },
  { id:"aws", label:"Storage", components:["s3"] },
];

function CompBox({ comp, selected, onClick }) {
  const isSel = selected === comp.id;
  return (
    <div onClick={()=>onClick(comp.id)}
      style={{ padding:"8px 10px", border:`0.5px solid ${isSel ? comp.color : SILVER}`,
        borderRadius:8, cursor:"pointer", background: isSel ? comp.bg : "white",
        transition:"all .15s", minWidth:0 }}
      onMouseEnter={e=>{ if(!isSel) e.currentTarget.style.background=comp.bg; }}
      onMouseLeave={e=>{ if(!isSel) e.currentTarget.style.background="white"; }}>
      <div style={{ fontSize:12, fontWeight:500, color: isSel ? comp.color : "#374151", lineHeight:1.3 }}>{comp.label}</div>
      <div style={{ fontSize:10, color:MUTED, marginTop:2 }}>{comp.sub}</div>
    </div>
  );
}

function Arrow({ label }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", margin:"2px 0" }}>
      <div style={{ width:1, height:14, background:SILVER }} />
      <div style={{ fontSize:9, color:MUTED, background:"#F9FAFB", padding:"1px 5px", borderRadius:3 }}>{label}</div>
      <div style={{ color:MUTED, fontSize:12, lineHeight:1 }}>▼</div>
    </div>
  );
}

export default function App() {
  const [selected, setSelected] = useState("orchestrator");
  const comp = selected ? COMPONENTS[selected] : null;

  const toggle = id => setSelected(s => s===id ? null : id);

  return (
    <div style={{ fontFamily:"-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif", paddingTop:"1.25rem", paddingBottom:"2rem" }}>
      <div style={{ marginBottom:"1rem" }}>
        <div style={{ fontSize:10, letterSpacing:".06em", textTransform:"uppercase", color:MUTED, marginBottom:3 }}>Week 2 · Architecture · Stack A: OpenAI + AWS</div>
        <div style={{ fontSize:18, fontWeight:500, color:NAVY }}>ClaimSense AI — System Architecture</div>
        <div style={{ fontSize:12, color:"#6B7280", marginTop:3 }}>Click any component to see its description, tech stack, and data flow.</div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 160px", gap:10 }}>

        {/* Main column */}
        <div>
          {/* Layer rows */}
          {LAYERS.map((layer, li) => (
            <div key={layer.id}>
              {li > 0 && <Arrow label={li===1?"claim + JWT":li===2?"MCP tools":li===3?"data":""} />}
              <div style={{ border:`0.5px solid ${SILVER}`, borderRadius:8, padding:"8px 10px", marginBottom:0 }}>
                <div style={{ fontSize:9, fontWeight:600, color:MUTED, textTransform:"uppercase", letterSpacing:".06em", marginBottom:6 }}>{layer.label}</div>
                <div style={{ display:"grid", gridTemplateColumns: layer.components.length===1?"1fr":`repeat(${Math.min(layer.components.length,4)},1fr)`, gap:6 }}>
                  {layer.components.map(id => (
                    <CompBox key={id} comp={COMPONENTS[id]} selected={selected} onClick={toggle} />
                  ))}
                </div>
              </div>
            </div>
          ))}

          {/* Guardrails note */}
          <div style={{ margin:"8px 0", padding:"7px 12px", background:"#FEF3C7", border:"0.5px solid #FCD34D", borderRadius:8, fontSize:11, color:"#92400E" }}>
            <strong>Guardrails</strong> run inside the orchestrator on every agent response: PII/PHI detection, prompt injection check, grounding verification (no citation = no claim). All inject/fail → human review.
          </div>

          {/* Auth and observability row */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
            <div style={{ border:`0.5px solid ${SILVER}`, borderRadius:8, padding:"8px 10px" }}>
              <div style={{ fontSize:9, fontWeight:600, color:MUTED, textTransform:"uppercase", letterSpacing:".06em", marginBottom:6 }}>Observability</div>
              {["CloudWatch Logs (Lambda audit trail)","Eval gate: GitHub Actions CI","Cost controls: small model default"].map((t,i)=>(
                <div key={i} style={{ fontSize:11, color:"#374151", padding:"3px 0", borderBottom:"0.5px solid #F3F4F6" }}>{t}</div>
              ))}
            </div>
            <div style={{ border:`0.5px solid ${SILVER}`, borderRadius:8, padding:"8px 10px" }}>
              <div style={{ fontSize:9, fontWeight:600, color:MUTED, textTransform:"uppercase", letterSpacing:".06em", marginBottom:6 }}>Rules that never change</div>
              {["Co-pilot — adjuster confirms all decisions","Every answer cites a retrieved source","Per-user RBAC on all data access","Synthetic data only throughout build"].map((t,i)=>(
                <div key={i} style={{ fontSize:11, color:"#374151", padding:"3px 0", borderBottom:"0.5px solid #F3F4F6" }}>{t}</div>
              ))}
            </div>
          </div>
        </div>

        {/* Side column */}
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {SIDE.map(group=>(
            <div key={group.id} style={{ border:`0.5px solid ${SILVER}`, borderRadius:8, padding:"8px 10px" }}>
              <div style={{ fontSize:9, fontWeight:600, color:MUTED, textTransform:"uppercase", letterSpacing:".06em", marginBottom:6 }}>{group.label}</div>
              {group.components.map(id=>(
                <CompBox key={id} comp={COMPONENTS[id]} selected={selected} onClick={toggle} />
              ))}
            </div>
          ))}
          {/* S3 note */}
          <div style={{ border:`0.5px solid ${SILVER}`, borderRadius:8, padding:"8px 10px" }}>
            <div style={{ fontSize:9, fontWeight:600, color:MUTED, textTransform:"uppercase", letterSpacing:".06em", marginBottom:6 }}>Storage</div>
            <CompBox comp={COMPONENTS.s3} selected={selected} onClick={toggle} />
          </div>
        </div>
      </div>

      {/* Detail panel */}
      {comp && (
        <div style={{ marginTop:12, border:`0.5px solid ${comp.color}`, borderRadius:10, padding:"14px 16px",
          background:comp.bg, transition:"all .2s" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8 }}>
            <div>
              <div style={{ fontSize:15, fontWeight:500, color:comp.color }}>{comp.label}</div>
              <div style={{ fontSize:11, color:MUTED }}>{comp.sub}</div>
            </div>
            <button onClick={()=>setSelected(null)} style={{ background:"none", border:"none", color:MUTED, cursor:"pointer", fontSize:16 }}>✕</button>
          </div>
          <div style={{ fontSize:13, color:"#374151", lineHeight:1.75, marginBottom:10 }}>{comp.desc}</div>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
            <div style={{ background:"white", border:"0.5px solid #E5E7EB", borderRadius:6, padding:"6px 10px", fontSize:11, color:"#374151" }}>
              <span style={{ fontWeight:500, color:MUTED }}>Tech: </span>{comp.tech}
            </div>
            {comp.inputs.length > 0 && (
              <div style={{ background:"white", border:"0.5px solid #E5E7EB", borderRadius:6, padding:"6px 10px", fontSize:11, color:"#374151" }}>
                <span style={{ fontWeight:500, color:MUTED }}>Receives from: </span>
                {comp.inputs.map(id=>COMPONENTS[id]?.label).join(", ")}
              </div>
            )}
            {comp.outputs.length > 0 && (
              <div style={{ background:"white", border:"0.5px solid #E5E7EB", borderRadius:6, padding:"6px 10px", fontSize:11, color:"#374151" }}>
                <span style={{ fontWeight:500, color:MUTED }}>Sends to: </span>
                {comp.outputs.map(id=>COMPONENTS[id]?.label).join(", ")}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
