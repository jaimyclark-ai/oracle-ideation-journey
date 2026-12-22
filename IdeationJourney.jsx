import { useState, useEffect, useRef, useId, useContext, createContext } from "react";
import { STEPS, CRITERIA, emptyForms, isStepComplete, assembleStep, getAt, setAt } from "./journeyCore.js";
import { HELP, STORIES, storyForArea } from "./helpContent.js";

const C = {
  darkest:"#0E1720", dark:"#1A2626", darkMid:"#2C3E3D",
  slate3:"#A5B0BF", ivory:"#F7F4EE", cream:"#EDE6D8", creamDk:"#D6CCB8",
  ink:"#1C1C1C", muted:"#5A5248", faint:"#8B7E6A",
  red:"#C74634", redLt:"#FDEAE6", gold:"#B8935A", goldLt:"#D4B683", goldBg:"#F5EDDC",
  goldDk:"#7D5F33", green:"#2E6B4A", greenLt:"#D6EEE1", white:"#FFFFFF",
};
const ADMIN_PIN = "SPRINT";

// ── Step 1 dropdown options ──────────────────────────────────────────────────
const BUSINESS_AREAS = [
  "Finance & Accounting","Supply Chain & Procurement","Human Resources",
  "Sales & Revenue","Customer Service & Support","Operations & Manufacturing",
  "Information Technology","Legal & Compliance","Marketing",
  "Research & Development","Other",
];
const FREQUENCY_OPTS = [
  "Multiple times per hour","Hourly","Multiple times per day",
  "Daily","Weekly","Monthly","Ad hoc / irregular",
];
const IMPACT_OPTS = [
  "Cost reduction","Time savings","Error reduction","Risk mitigation",
  "Revenue growth","Compliance","Customer experience","Employee experience","Decision quality",
];

// ── AI review (the server holds the key, builds the prompt and applies the approval rule) ──
async function reviewWithAI(step, forms) {
  const offline = "The reviewer could not be reached. Your answers are saved. Check your connection and try again.";
  try {
    const res = await fetch("/api/review",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({step, forms}),
    });
    const data = await res.json();
    if(!res.ok || !Array.isArray(data.criteria)) return {error:data.error||offline};
    return data;
  } catch {
    return {error:offline};
  }
}

// ── Saved progress (this browser only) ────────────────────────────────────────
const SAVE_KEY = "ideation-journey-v1";
function loadSaved() {
  const fresh = {forms:emptyForms(),status:Array(8).fill("active"),feedback:Array(8).fill(null),
    reviewed:Array(8).fill(null),currentStep:0,story:null};
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    if(!saved) return fresh;
    return {...fresh,...saved,
      forms:fresh.forms.map((f,i)=>({...f,...saved.forms[i]})),
      status:saved.status.map(s=>s==="reviewing"?"active":s)};
  } catch { return fresh; }
}

// ── Styled input helpers ──────────────────────────────────────────────────────
const inputBase = (hasErr=false) => ({
  width:"100%", boxSizing:"border-box",
  padding:"0.58rem 0.8rem",
  border:`1px solid ${hasErr?C.red:C.creamDk}`,
  borderRadius:4, fontSize:"0.9rem",
  fontFamily:"system-ui,sans-serif",
  color:C.ink, background:C.white,
  outline:"none", transition:"border-color 0.15s",
});
const selectBase = (hasErr=false) => ({
  ...inputBase(hasErr),
  appearance:"none",
  backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath fill='%238B7E6A' d='M5 6L0 0h10z'/%3E%3C/svg%3E")`,
  backgroundRepeat:"no-repeat",
  backgroundPosition:"right 0.75rem center",
  paddingRight:"2.2rem",
  cursor:"pointer",
});

// ── Section help: the "?" button and the panel it opens ───────────────────────
const StoryContext = createContext({story:"finance",setStory:()=>{}});

const HelpButton = ({open,onToggle,about,panelId}) => (
  <button type="button" onClick={onToggle} aria-expanded={open} aria-controls={open?panelId:undefined}
    aria-label={`${open?"Hide":"Show"} tips and examples for ${about}`} title="Tips and examples" className="help-btn"
    style={{background:open?C.gold:C.white,color:open?C.white:C.goldDk}}>?</button>
);

const helpHead = (text,color=C.muted) => (
  <div style={{fontFamily:"system-ui,sans-serif",fontSize:"0.78rem",fontWeight:700,color,marginBottom:"0.35rem"}}>{text}</div>
);

function SectionHelp({helpId,id}) {
  const {story,setStory} = useContext(StoryContext);
  const h = HELP[helpId];
  const body = {fontFamily:"system-ui,sans-serif",fontSize:"0.86rem",lineHeight:1.6,color:C.ink,margin:0};
  const box = {...body,whiteSpace:"pre-wrap",overflowWrap:"anywhere",borderRadius:4,padding:"0.7rem 0.9rem"};
  return (
    <div id={id} style={{background:C.ivory,border:`1px solid ${C.goldLt}`,borderRadius:6,
      padding:"0.95rem 1.05rem",display:"flex",flexDirection:"column",gap:"0.95rem",animation:"fadeIn 0.15s ease"}}>
      <p style={body}>{h.ask}</p>
      <div>
        <div style={{display:"flex",flexWrap:"wrap",alignItems:"center",gap:"0.4rem",marginBottom:"0.5rem"}}>
          <span style={{fontFamily:"system-ui,sans-serif",fontSize:"0.78rem",fontWeight:700,color:C.green,marginRight:"0.3rem"}}>Great example from</span>
          {STORIES.map(s=>(
            <button key={s.id} type="button" onClick={()=>setStory(s.id)} aria-pressed={story===s.id} style={{
              padding:"0.22rem 0.65rem",borderRadius:20,cursor:"pointer",
              border:`1px solid ${story===s.id?C.green:C.creamDk}`,
              background:story===s.id?C.greenLt:C.white,color:story===s.id?C.green:C.muted,
              fontFamily:"system-ui,sans-serif",fontSize:"0.76rem",fontWeight:story===s.id?600:400}}>{s.label}</button>
          ))}
        </div>
        <div style={{...box,background:C.greenLt}}>{h.examples[story]}</div>
      </div>
      {h.weak&&(
        <div>
          {helpHead("Too vague",C.red)}
          <div style={{...box,background:C.redLt}}>“{h.weak}”
            <div style={{color:C.muted,marginTop:"0.3rem"}}>{h.weakWhy}</div>
          </div>
        </div>
      )}
      <div>
        {helpHead("Tips")}
        <ul style={{...body,paddingLeft:"1.1rem"}}>{h.tips.map((t,i)=><li key={i} style={{marginBottom:"0.2rem"}}>{t}</li>)}</ul>
      </div>
    </div>
  );
}

// ── Shared form pieces ────────────────────────────────────────────────────────
// These must stay outside the step forms. Defined inside one, they are rebuilt on
// every keystroke and the text box loses focus after each letter.
function SectionCard({title,helpId,children}) {
  const [open,setOpen] = useState(false);
  const panelId = useId();
  return (
    <div style={{marginBottom:"1.1rem",border:`1px solid ${C.creamDk}`,borderRadius:6,overflow:"hidden"}}>
      <div style={{padding:"0.4rem 0.7rem 0.4rem 1rem",background:C.cream,borderBottom:`1px solid ${C.creamDk}`,
        display:"flex",alignItems:"center",gap:"0.5rem"}}>
        <div style={{width:"2px",height:"1rem",background:C.gold,borderRadius:1}}/>
        <span style={{flex:1,fontFamily:"system-ui,sans-serif",fontSize:"0.72rem",fontWeight:700,
          letterSpacing:"0.16em",textTransform:"uppercase",color:C.muted}}>{title}</span>
        {helpId&&<HelpButton open={open} onToggle={()=>setOpen(!open)} about={title} panelId={panelId}/>}
      </div>
      <div style={{padding:"1rem",background:C.white,display:"flex",flexDirection:"column",gap:"0.75rem"}}>
        {open&&<SectionHelp helpId={helpId} id={panelId}/>}
        {children}
      </div>
    </div>
  );
}

function Label({text,required=true,hint,helpId}) {
  const [open,setOpen] = useState(false);
  const panelId = useId();
  return (
    <div style={{marginBottom:"0.3rem"}}>
      <span style={{fontFamily:"system-ui,sans-serif",fontSize:"0.78rem",fontWeight:600,color:C.muted}}>
        {text}
      </span>
      {required&&<span style={{color:C.gold,marginLeft:"0.2rem"}}>*</span>}
      {hint&&<span style={{fontFamily:"system-ui,sans-serif",fontSize:"0.73rem",color:C.faint,marginLeft:"0.4rem"}}>— {hint}</span>}
      {helpId&&<span style={{marginLeft:"0.5rem"}}><HelpButton open={open} onToggle={()=>setOpen(!open)} about={text} panelId={panelId}/></span>}
      {open&&<div style={{margin:"0.5rem 0"}}><SectionHelp helpId={helpId} id={panelId}/></div>}
    </div>
  );
}

const ListField = ({data,onChange,showVal,listKey,label,hint,placeholder,max,minFilled=0}) => {
  const items = data[listKey];
  const setItems = next => onChange({...data,[listKey]:next});
  const filled = items.filter(x=>x.trim()).length;
  return (
    <div>
      <Label text={label} hint={hint} required={minFilled>0}/>
      <div style={{display:"flex",flexDirection:"column",gap:"0.4rem"}}>
        {items.map((v,idx)=>(
          <div key={idx} style={{display:"flex",alignItems:"center",gap:"0.5rem"}}>
            <input type="text" value={v}
              onChange={e=>setItems(items.map((x,i)=>i===idx?e.target.value:x))}
              placeholder={placeholder}
              style={{...inputBase(),flex:1}}/>
            {items.length>1&&(
              <button onClick={()=>setItems(items.filter((_,i)=>i!==idx))} type="button" style={{
                width:"1.5rem",height:"1.5rem",borderRadius:"50%",
                background:C.cream,border:`1px solid ${C.creamDk}`,
                color:C.faint,cursor:"pointer",fontSize:"0.85rem",
                display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,
              }}>×</button>
            )}
          </div>
        ))}
      </div>
      {showVal&&minFilled>0&&filled<minFilled&&(
        <div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.3rem"}}>Add at least {minFilled} item{minFilled>1?"s":""}</div>
      )}
      {items.length<max&&(
        <button onClick={()=>setItems([...items,""])} type="button" style={{
          marginTop:"0.4rem",padding:"0.3rem 0.7rem",
          background:C.ivory,border:`1px dashed ${C.creamDk}`,
          borderRadius:4,cursor:"pointer",
          fontFamily:"system-ui,sans-serif",fontSize:"0.78rem",color:C.faint,
        }}>
          + Add another
        </button>
      )}
    </div>
  );
};

const ChoiceRow = ({data,set,k,opts,goodVal}) => (
  <div style={{display:"flex",gap:"0.45rem",marginTop:"0.15rem",flexWrap:"wrap"}}>
    {opts.map(opt=>{
      const sel = data[k]===opt;
      const isGood = opt===goodVal;
      return (
        <button key={opt} onClick={()=>set(k,opt)} type="button" style={{
          padding:"0.4rem 0.7rem",
          border:`1px solid ${sel?(isGood?C.green:C.gold):C.creamDk}`,
          borderRadius:4,
          background:sel?(isGood?C.greenLt:C.goldBg):C.white,
          color:sel?(isGood?C.green:C.gold):C.muted,
          fontFamily:"system-ui,sans-serif",fontSize:"0.78rem",fontWeight:sel?600:400,
          cursor:"pointer",transition:"all 0.15s",
        }}>{opt}</button>
      );
    })}
  </div>
);

// ── Step 1 form component ─────────────────────────────────────────────────────
function Step1Form({data, onChange, showVal}) {
  const set = (k,v) => onChange({...data,[k]:v});
  const tog = opt => {
    const next = data.businessImpact.includes(opt)
      ? data.businessImpact.filter(x=>x!==opt)
      : [...data.businessImpact,opt];
    onChange({...data,businessImpact:next});
  };
  const req = (k,min=1) => showVal && (data[k]?.trim?.()?.length||0)<min;



  return (
    <div>
      <SectionCard title="Project Context" helpId="1.context">
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.75rem"}}>
          <div>
            <Label text="Company Name"/>
            <input type="text" value={data.companyName}
              onChange={e=>set("companyName",e.target.value)}
              placeholder="e.g. Acme Corporation"
              style={inputBase(req("companyName"))}/>
            {req("companyName")&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required</div>}
          </div>
          <div>
            <Label text="Use Case Title" hint="what you want to call this Sprint"/>
            <input type="text" value={data.useCaseTitle}
              onChange={e=>set("useCaseTitle",e.target.value)}
              placeholder="e.g. Invoice Duplicate Detection"
              style={inputBase(req("useCaseTitle"))}/>
            {req("useCaseTitle")&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required</div>}
          </div>
        </div>
      </SectionCard>

      <SectionCard title="The Problem" helpId="1.problem">
        <div>
          <Label text="Business Area"/>
          <select value={data.businessArea} onChange={e=>set("businessArea",e.target.value)}
            style={selectBase(req("businessArea"))}>
            <option value="">Select a business area...</option>
            {BUSINESS_AREAS.map(o=><option key={o} value={o}>{o}</option>)}
          </select>
          {req("businessArea")&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required</div>}
        </div>

        <div>
          <Label text="Problem Statement" hint="one specific sentence describing the problem"/>
          <textarea value={data.problemStatement}
            onChange={e=>set("problemStatement",e.target.value)}
            placeholder="e.g. The AP team manually cross-references 40–50 invoices per day against payment history to detect duplicates, taking 10–15 minutes per invoice with an error rate of ~5%."
            rows={3}
            style={{...inputBase(req("problemStatement",20)),resize:"vertical",lineHeight:1.65}}/>
          <div style={{display:"flex",justifyContent:"space-between",marginTop:"0.25rem"}}>
            {req("problemStatement",20)&&<div style={{fontSize:"0.72rem",color:C.red}}>Minimum 20 characters — be specific</div>}
            <div style={{fontSize:"0.7rem",color:C.faint,marginLeft:"auto"}}>
              {data.problemStatement.length} chars
            </div>
          </div>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.75rem"}}>
          <div>
            <Label text="Who experiences this problem?"/>
            <input type="text" value={data.affectedRole}
              onChange={e=>set("affectedRole",e.target.value)}
              placeholder="e.g. Accounts Payable Analyst"
              style={inputBase(req("affectedRole"))}/>
            {req("affectedRole")&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required</div>}
          </div>
          <div>
            <Label text="How often does it occur?"/>
            <select value={data.frequency} onChange={e=>set("frequency",e.target.value)}
              style={selectBase(req("frequency"))}>
              <option value="">Select frequency...</option>
              {FREQUENCY_OPTS.map(o=><option key={o} value={o}>{o}</option>)}
            </select>
            {req("frequency")&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required</div>}
          </div>
        </div>
      </SectionCard>

      <SectionCard title="The Impact" helpId="1.impact">
        <div>
          <Label text="Current manual workaround" required={false} hint="what happens today without AI"/>
          <textarea value={data.currentWorkaround}
            onChange={e=>set("currentWorkaround",e.target.value)}
            placeholder="e.g. AP analysts export payment history to Excel and use VLOOKUP to cross-reference invoice numbers manually before approving."
            rows={2}
            style={{...inputBase(),resize:"vertical",lineHeight:1.65}}/>
        </div>

        <div>
          <Label text="What type of business impact does this create?"/>
          <div style={{display:"flex",flexWrap:"wrap",gap:"0.45rem",marginTop:"0.15rem"}}>
            {IMPACT_OPTS.map(opt=>{
              const sel = data.businessImpact.includes(opt);
              return (
                <button key={opt} onClick={()=>tog(opt)} type="button" style={{
                  padding:"0.3rem 0.75rem",
                  border:`1px solid ${sel?C.gold:C.creamDk}`,
                  borderRadius:20,
                  background:sel?C.goldBg:C.white,
                  color:sel?C.gold:C.muted,
                  fontFamily:"system-ui,sans-serif",
                  fontSize:"0.82rem",fontWeight:sel?600:400,
                  cursor:"pointer",transition:"all 0.15s",
                }}>
                  {sel?"✓ ":""}{opt}
                </button>
              );
            })}
          </div>
          {showVal&&data.businessImpact.length===0&&(
            <div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.35rem"}}>
              Select at least one impact type
            </div>
          )}
        </div>

        <div>
          <Label text="Estimated time or cost impact" required={false} hint="even a rough number helps"/>
          <input type="text" value={data.estimatedImpact}
            onChange={e=>set("estimatedImpact",e.target.value)}
            placeholder="e.g. 2–3 hours per day across 4 analysts, ~12 duplicate payments per month averaging $3K each"
            style={inputBase()}/>
        </div>
      </SectionCard>
    </div>
  );
}

// ── Step 2 form component ─────────────────────────────────────────────────────
const PROFICIENCY_OPTS = [
  { val:"Non-technical",   desc:"Doesn't use complex tools day-to-day" },
  { val:"Standard tools",  desc:"Excel, email, ERP navigation" },
  { val:"Power user",      desc:"Advanced reporting, dashboards, SQL" },
  { val:"Developer",       desc:"Writes code, scripts, or builds integrations" },
];
const PARTICIPATION_OPTS = ["Yes — confirmed","Likely","TBD"];
const SPRINT_ROLES = [
  "Subject Matter Expert (SME)",
  "Business Owner",
  "Both SME and Business Owner",
  "Technical Team Member",
  "Observer / Reviewer",
];

function Step2Form({data, onChange, showVal}) {
  const set = (k,v) => onChange({...data,[k]:v});

  // Dynamic task list handlers
  const addTask = () => {
    if(data.dailyTasks.length < 4) onChange({...data, dailyTasks:[...data.dailyTasks,""]});
  };
  const updateTask = (idx,val) => {
    const t=[...data.dailyTasks]; t[idx]=val; onChange({...data,dailyTasks:t});
  };
  const removeTask = idx => {
    onChange({...data, dailyTasks:data.dailyTasks.filter((_,i)=>i!==idx)});
  };

  const req = (k,min=1) => showVal && (data[k]?.trim?.()?.length||0)<min;



  return (
    <div>
      {/* Section 1: The Person */}
      <SectionCard title="The Person" helpId="2.person">
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.75rem"}}>
          <div>
            <Label text="Job Title"/>
            <input type="text" value={data.jobTitle}
              onChange={e=>set("jobTitle",e.target.value)}
              placeholder="e.g. Senior Accounts Payable Analyst"
              style={inputBase(req("jobTitle"))}/>
            {req("jobTitle")&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required</div>}
          </div>
          <div>
            <Label text="Department / Team"/>
            <input type="text" value={data.department}
              onChange={e=>set("department",e.target.value)}
              placeholder="e.g. Finance Operations"
              style={inputBase(req("department"))}/>
            {req("department")&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required</div>}
          </div>
        </div>

        <div>
          <Label text="Technical Proficiency" hint="select one"/>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.5rem",marginTop:"0.15rem"}}>
            {PROFICIENCY_OPTS.map(p=>{
              const sel = data.proficiency===p.val;
              return (
                <button key={p.val} onClick={()=>set("proficiency",p.val)} type="button" style={{
                  padding:"0.55rem 0.8rem",
                  border:`1px solid ${sel?C.gold:C.creamDk}`,
                  borderRadius:5,
                  background:sel?C.goldBg:C.white,
                  textAlign:"left",cursor:"pointer",
                  transition:"all 0.15s",
                }}>
                  <div style={{fontFamily:"system-ui,sans-serif",fontSize:"0.83rem",
                    fontWeight:sel?600:500,color:sel?C.gold:C.ink,marginBottom:"0.15rem"}}>
                    {sel?"✓ ":""}{p.val}
                  </div>
                  <div style={{fontFamily:"system-ui,sans-serif",fontSize:"0.73rem",color:C.faint}}>
                    {p.desc}
                  </div>
                </button>
              );
            })}
          </div>
          {showVal&&!data.proficiency&&(
            <div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.35rem"}}>Select a proficiency level</div>
          )}
        </div>
      </SectionCard>

      {/* Section 2: Their Daily Reality */}
      <SectionCard title="Their Daily Reality" helpId="2.daily">
        <div>
          <Label text="Primary responsibility" hint="complete the sentence: 'Their main job is to...'"/>
          <input type="text" value={data.primaryResponsibility}
            onChange={e=>set("primaryResponsibility",e.target.value)}
            placeholder="e.g. review and approve incoming invoices through the ERP system"
            style={inputBase(req("primaryResponsibility"))}/>
          {req("primaryResponsibility")&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required</div>}
        </div>

        <div>
          <Label text="What tasks consume most of their time?" hint="add up to 4 — most time-consuming first"/>
          <div style={{display:"flex",flexDirection:"column",gap:"0.4rem"}}>
            {data.dailyTasks.map((task,idx)=>(
              <div key={idx} style={{display:"flex",alignItems:"center",gap:"0.5rem"}}>
                <div style={{
                  width:"1.4rem",height:"1.4rem",borderRadius:"50%",
                  background:C.cream,border:`1px solid ${C.creamDk}`,
                  display:"flex",alignItems:"center",justifyContent:"center",
                  fontFamily:"Georgia,serif",fontSize:"0.75rem",fontStyle:"italic",
                  color:C.gold,flexShrink:0,
                }}>{idx+1}</div>
                <input type="text" value={task}
                  onChange={e=>updateTask(idx,e.target.value)}
                  placeholder={idx===0?"e.g. Cross-referencing invoice numbers against payment history":
                    idx===1?"e.g. Managing the invoice approval queue":
                    idx===2?"e.g. Escalating suspicious invoices to the AP Manager":
                    "e.g. Reconciling payment discrepancies at month end"}
                  style={{...inputBase(),flex:1}}/>
                {data.dailyTasks.length>1&&(
                  <button onClick={()=>removeTask(idx)} type="button" style={{
                    width:"1.5rem",height:"1.5rem",borderRadius:"50%",
                    background:C.cream,border:`1px solid ${C.creamDk}`,
                    color:C.faint,cursor:"pointer",fontSize:"0.85rem",
                    display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,
                  }}>×</button>
                )}
              </div>
            ))}
          </div>
          {showVal&&data.dailyTasks.filter(t=>t.trim()).length===0&&(
            <div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.3rem"}}>Add at least one task</div>
          )}
          {data.dailyTasks.length<4&&(
            <button onClick={addTask} type="button" style={{
              marginTop:"0.4rem",padding:"0.3rem 0.7rem",
              background:C.ivory,border:`1px dashed ${C.creamDk}`,
              borderRadius:4,cursor:"pointer",
              fontFamily:"system-ui,sans-serif",fontSize:"0.78rem",color:C.faint,
            }}>
              + Add another task
            </button>
          )}
        </div>

        <div>
          <Label text="Systems and tools they use daily" required={false}/>
          <input type="text" value={data.toolsUsed}
            onChange={e=>set("toolsUsed",e.target.value)}
            placeholder="e.g. SAP, Microsoft Excel, Outlook, ServiceNow"
            style={inputBase()}/>
        </div>
      </SectionCard>

      {/* Section 3: Their Pain */}
      <SectionCard title="Their Pain" helpId="2.pain">
        <div>
          <Label text="What is the specific pain they experience related to the problem?"/>
          <textarea value={data.specificPain}
            onChange={e=>set("specificPain",e.target.value)}
            placeholder="e.g. Spends 2–3 hours daily manually cross-referencing invoice numbers against 90 days of payment history in Excel using VLOOKUP. Error-prone, catches only ~5% of actual duplicates, and creates a bottleneck when suspicious invoices need manager escalation."
            rows={3}
            style={{...inputBase(req("specificPain",30)),resize:"vertical",lineHeight:1.65}}/>
          {req("specificPain",30)&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Describe the pain in detail (minimum 30 characters)</div>}
        </div>

        <div>
          <Label text="What does this pain cost them?" required={false} hint="time, stress, rework, errors"/>
          <input type="text" value={data.painCost}
            onChange={e=>set("painCost",e.target.value)}
            placeholder="e.g. ~2.5 hours per day in manual review, high cognitive load, occasional double-payments discovered too late"
            style={inputBase()}/>
        </div>
      </SectionCard>

      {/* Section 4: Sprint Connection */}
      <SectionCard title="Sprint Connection" helpId="2.connection">
        <div>
          <Label text="How does this persona directly connect to the problem defined in Step 1?"/>
          <textarea value={data.problemConnection}
            onChange={e=>set("problemConnection",e.target.value)}
            placeholder="e.g. This persona IS the person who currently performs the manual duplicate detection described in Step 1. The AI prototype would directly replace their most time-consuming daily task with a one-click review of AI-flagged invoices."
            rows={2}
            style={{...inputBase(req("problemConnection",20)),resize:"vertical",lineHeight:1.65}}/>
          {req("problemConnection",20)&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required — make the connection explicit</div>}
        </div>

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.75rem"}}>
          <div>
            <Label text="Will this person attend the Sprint?"/>
            <div style={{display:"flex",gap:"0.45rem",marginTop:"0.15rem"}}>
              {PARTICIPATION_OPTS.map(opt=>{
                const sel=data.sprintParticipation===opt;
                return (
                  <button key={opt} onClick={()=>set("sprintParticipation",opt)} type="button" style={{
                    flex:1,padding:"0.4rem 0.3rem",
                    border:`1px solid ${sel?(opt==="Yes — confirmed"?C.green:C.gold):C.creamDk}`,
                    borderRadius:4,
                    background:sel?(opt==="Yes — confirmed"?C.greenLt:C.goldBg):C.white,
                    color:sel?(opt==="Yes — confirmed"?C.green:C.gold):C.muted,
                    fontFamily:"system-ui,sans-serif",fontSize:"0.75rem",fontWeight:sel?600:400,
                    cursor:"pointer",transition:"all 0.15s",
                  }}>{opt}</button>
                );
              })}
            </div>
            {showVal&&!data.sprintParticipation&&(
              <div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.3rem"}}>Required</div>
            )}
          </div>
          <div>
            <Label text="Their role in the Sprint" required={false}/>
            <select value={data.sprintRole} onChange={e=>set("sprintRole",e.target.value)}
              style={selectBase()}>
              <option value="">Select a role...</option>
              {SPRINT_ROLES.map(r=><option key={r} value={r}>{r}</option>)}
            </select>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}

// ── Step 3 form component ─────────────────────────────────────────────────────
function Step3Form({data, onChange, showVal}) {
  const set = (k,v) => onChange({...data,[k]:v});

  const addWorkflowStep = () => {
    if(data.workflowSteps.length < 6) onChange({...data, workflowSteps:[...data.workflowSteps,{action:"",system:""}]});
  };
  const updateWorkflowStep = (idx,field,val) => {
    const w=[...data.workflowSteps]; w[idx]={...w[idx],[field]:val}; onChange({...data,workflowSteps:w});
  };
  const removeWorkflowStep = idx => {
    onChange({...data, workflowSteps:data.workflowSteps.filter((_,i)=>i!==idx)});
  };

  const addPainPoint = () => {
    if(data.painPoints.length < 4) onChange({...data, painPoints:[...data.painPoints,""]});
  };
  const updatePainPoint = (idx,val) => {
    const p=[...data.painPoints]; p[idx]=val; onChange({...data,painPoints:p});
  };
  const removePainPoint = idx => {
    onChange({...data, painPoints:data.painPoints.filter((_,i)=>i!==idx)});
  };

  const req = (k,min=1) => showVal && (data[k]?.trim?.()?.length||0)<min;



  const filledSteps = data.workflowSteps.filter(s=>s.action.trim()).length;
  const filledPains = data.painPoints.filter(p=>p.trim()).length;

  return (
    <div>
      <SectionCard title="AS-IS Workflow" helpId="3.asis">
        <div>
          <Label text="Walk through the current process step by step" hint="add up to 6 steps"/>
          <div style={{display:"flex",flexDirection:"column",gap:"0.5rem"}}>
            {data.workflowSteps.map((s,idx)=>(
              <div key={idx} style={{display:"flex",alignItems:"flex-start",gap:"0.5rem"}}>
                <div style={{
                  width:"1.4rem",height:"1.4rem",borderRadius:"50%",
                  background:C.cream,border:`1px solid ${C.creamDk}`,
                  display:"flex",alignItems:"center",justifyContent:"center",
                  fontFamily:"Georgia,serif",fontSize:"0.75rem",fontStyle:"italic",
                  color:C.gold,flexShrink:0,marginTop:"0.15rem",
                }}>{idx+1}</div>
                <div style={{flex:1,display:"grid",gridTemplateColumns:"2fr 1fr",gap:"0.4rem"}}>
                  <input type="text" value={s.action}
                    onChange={e=>updateWorkflowStep(idx,"action",e.target.value)}
                    placeholder={idx===0?"e.g. Analyst receives invoice via email or ERP portal":"What happens at this step"}
                    style={inputBase()}/>
                  <input type="text" value={s.system}
                    onChange={e=>updateWorkflowStep(idx,"system",e.target.value)}
                    placeholder="Tool / system"
                    style={inputBase()}/>
                </div>
                {data.workflowSteps.length>1&&(
                  <button onClick={()=>removeWorkflowStep(idx)} type="button" style={{
                    width:"1.5rem",height:"1.5rem",borderRadius:"50%",
                    background:C.cream,border:`1px solid ${C.creamDk}`,
                    color:C.faint,cursor:"pointer",fontSize:"0.85rem",
                    display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,marginTop:"0.05rem",
                  }}>×</button>
                )}
              </div>
            ))}
          </div>
          {showVal&&filledSteps<2&&(
            <div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.3rem"}}>Add at least 2 workflow steps</div>
          )}
          {data.workflowSteps.length<6&&(
            <button onClick={addWorkflowStep} type="button" style={{
              marginTop:"0.4rem",padding:"0.3rem 0.7rem",
              background:C.ivory,border:`1px dashed ${C.creamDk}`,
              borderRadius:4,cursor:"pointer",
              fontFamily:"system-ui,sans-serif",fontSize:"0.78rem",color:C.faint,
            }}>
              + Add another step
            </button>
          )}
        </div>
      </SectionCard>

      <SectionCard title="Pain Points" helpId="3.pains">
        <div>
          <Label text="Where does it slow down or go wrong?" hint="add up to 4 — be specific about cost and frequency"/>
          <div style={{display:"flex",flexDirection:"column",gap:"0.4rem"}}>
            {data.painPoints.map((p,idx)=>(
              <div key={idx} style={{display:"flex",alignItems:"center",gap:"0.5rem"}}>
                <input type="text" value={p}
                  onChange={e=>updatePainPoint(idx,e.target.value)}
                  placeholder="e.g. Duplicate detection is fully manual — 40–50 invoices/day, catches ~5%"
                  style={{...inputBase(),flex:1}}/>
                {data.painPoints.length>1&&(
                  <button onClick={()=>removePainPoint(idx)} type="button" style={{
                    width:"1.5rem",height:"1.5rem",borderRadius:"50%",
                    background:C.cream,border:`1px solid ${C.creamDk}`,
                    color:C.faint,cursor:"pointer",fontSize:"0.85rem",
                    display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,
                  }}>×</button>
                )}
              </div>
            ))}
          </div>
          {showVal&&filledPains<2&&(
            <div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.3rem"}}>Add at least 2 pain points</div>
          )}
          {data.painPoints.length<4&&(
            <button onClick={addPainPoint} type="button" style={{
              marginTop:"0.4rem",padding:"0.3rem 0.7rem",
              background:C.ivory,border:`1px dashed ${C.creamDk}`,
              borderRadius:4,cursor:"pointer",
              fontFamily:"system-ui,sans-serif",fontSize:"0.78rem",color:C.faint,
            }}>
              + Add another pain point
            </button>
          )}
        </div>
      </SectionCard>

      <SectionCard title="AI Intervention & TO-BE State" helpId="3.future">
        <div>
          <Label text="Where in the workflow would AI intervene?"/>
          <textarea value={data.aiIntervention}
            onChange={e=>set("aiIntervention",e.target.value)}
            placeholder="e.g. Between Step 1 and Step 2 — AI scans invoices against payment history and flags likely duplicates with a confidence score before the analyst opens them."
            rows={2}
            style={{...inputBase(req("aiIntervention",20)),resize:"vertical",lineHeight:1.65}}/>
          {req("aiIntervention",20)&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required — be specific about where AI enters (minimum 20 characters)</div>}
        </div>

        <div>
          <Label text="Describe the TO-BE state" hint="what does the improved workflow look like with AI?"/>
          <textarea value={data.toBeState}
            onChange={e=>set("toBeState",e.target.value)}
            placeholder="e.g. Analyst opens a queue with invoices ranked by AI duplicate risk. High-confidence duplicates are held for one-click confirmation rather than manual lookup."
            rows={3}
            style={{...inputBase(req("toBeState",20)),resize:"vertical",lineHeight:1.65}}/>
          {req("toBeState",20)&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required (minimum 20 characters)</div>}
        </div>
      </SectionCard>
    </div>
  );
}

// ── Step 4 form component ─────────────────────────────────────────────────────
function Step4Form({data, onChange, showVal}) {
  const addScenario = () => {
    if(data.scenarios.length < 3) onChange({...data, scenarios:[...data.scenarios,{given:"",when:"",then:"",wow:""}]});
  };
  const updateScenario = (idx,field,val) => {
    const s=[...data.scenarios]; s[idx]={...s[idx],[field]:val}; onChange({...data,scenarios:s});
  };
  const removeScenario = idx => {
    onChange({...data, scenarios:data.scenarios.filter((_,i)=>i!==idx)});
  };

  const req = (idx,field,min=1) => showVal && (data.scenarios[idx][field]?.trim?.()?.length||0)<min;



  const fields = [
    {key:"given",label:"GIVEN",hint:"the starting context — who, where, what situation",ph:"e.g. The AP Analyst has 47 invoices in her morning queue, including 3 from vendors she's flagged before.",min:15},
    {key:"when",label:"WHEN",hint:"the specific trigger or action",ph:"e.g. She opens the AI-assisted invoice review dashboard.",min:10},
    {key:"then",label:"THEN",hint:"what the AI specifically produces — be concrete",ph:"e.g. The AI ranks all 47 invoices by duplicate risk score, highlighting the top 3 with a plain-English explanation.",min:15},
    {key:"wow",label:"WOW",hint:"the moment that makes an executive decide this is worth it",ph:"e.g. The CFO leans forward when the AI explains WHY it flagged an invoice — before the analyst has touched anything.",min:20},
  ];

  return (
    <div>
      {data.scenarios.map((sc,idx)=>(
        <SectionCard key={idx} title={`Scenario ${idx+1}${idx===0?" (required)":""}`} helpId="4.scenario">
          {fields.map(f=>(
            <div key={f.key}>
              <Label text={f.label} hint={f.hint} required={idx===0} helpId={idx===0?`4.${f.key}`:undefined}/>
              <textarea value={sc[f.key]}
                onChange={e=>updateScenario(idx,f.key,e.target.value)}
                placeholder={f.ph}
                rows={2}
                style={{...inputBase(idx===0&&req(idx,f.key,f.min)),resize:"vertical",lineHeight:1.65}}/>
              {idx===0&&req(idx,f.key,f.min)&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required</div>}
            </div>
          ))}
          {data.scenarios.length>1&&(
            <button onClick={()=>removeScenario(idx)} type="button" style={{
              alignSelf:"flex-start",padding:"0.3rem 0.7rem",
              background:C.white,border:`1px solid ${C.creamDk}`,
              borderRadius:4,cursor:"pointer",
              fontFamily:"system-ui,sans-serif",fontSize:"0.76rem",color:C.red,
            }}>
              Remove this scenario
            </button>
          )}
        </SectionCard>
      ))}
      {data.scenarios.length<3&&(
        <button onClick={addScenario} type="button" style={{
          padding:"0.4rem 0.8rem",
          background:C.ivory,border:`1px dashed ${C.creamDk}`,
          borderRadius:4,cursor:"pointer",
          fontFamily:"system-ui,sans-serif",fontSize:"0.8rem",color:C.faint,marginBottom:"1rem",
        }}>
          + Add another scenario
        </button>
      )}
    </div>
  );
}

// ── Step 5 form component ─────────────────────────────────────────────────────
function Step5Form({data, onChange, showVal}) {
  const set = (k,v) => onChange({...data,[k]:v});





  return (
    <div>
      <SectionCard title="In Scope" helpId="5.in">
        <ListField data={data} onChange={onChange} showVal={showVal} listKey="inScope" label="What WILL the prototype demonstrate?" hint="add up to 6 — specific features, not goals"
          placeholder="e.g. Invoice queue UI ranking invoices by AI duplicate risk score" max={6} minFilled={2}/>
      </SectionCard>

      <SectionCard title="Out of Scope" helpId="5.out">
        <ListField data={data} onChange={onChange} showVal={showVal} listKey="outOfScope" label="What will NOT be built?" hint="add up to 6 — be explicit"
          placeholder="e.g. Real SAP integration (simulated data source)" max={6} minFilled={2}/>
      </SectionCard>

      <SectionCard title="Fidelity Note" helpId="5.fidelity">
        <div>
          <Label text="Any notes on what 'done' looks like" required={false}/>
          <textarea value={data.fidelityNote}
            onChange={e=>set("fidelityNote",e.target.value)}
            placeholder="e.g. Functional but not production-polished. Synthetic data. AI uses a prompt-based classifier for the demo."
            rows={2}
            style={{...inputBase(),resize:"vertical",lineHeight:1.65}}/>
        </div>
      </SectionCard>
    </div>
  );
}

// ── Step 6 form component ─────────────────────────────────────────────────────
function Step6Form({data, onChange, showVal}) {




  return (
    <div>
      <SectionCard title="Business Outcome" helpId="6.business">
        <ListField data={data} onChange={onChange} showVal={showVal} listKey="businessOutcomes" label="What measurable improvement does this point toward?" hint="add up to 4 — include numbers, even rough ones"
          placeholder="e.g. Reduce manual invoice review time from 10–15 minutes to under 1 minute per invoice" max={4} minFilled={1}/>
      </SectionCard>

      <SectionCard title="Technical Feasibility" helpId="6.technical">
        <ListField data={data} onChange={onChange} showVal={showVal} listKey="technicalFeasibility" label="What must work in the prototype for the demo to be credible?" hint="add up to 4 — specific and testable"
          placeholder="e.g. AI correctly flags at least 4 of 5 planted duplicate invoices" max={4} minFilled={1}/>
      </SectionCard>

      <SectionCard title="Executive Confidence" helpId="6.exec">
        <ListField data={data} onChange={onChange} showVal={showVal} listKey="executiveConfidence" label="What would the exec audience need to see to vote yes?" hint="add up to 4"
          placeholder="e.g. CFO sees AI explain WHY it flagged an invoice before the analyst touches it" max={4} minFilled={1}/>
      </SectionCard>
    </div>
  );
}

// ── Step 7 form component ─────────────────────────────────────────────────────
function Step7Form({data, onChange, showVal}) {
  const set = (k,v) => onChange({...data,[k]:v});

  const addDataType = () => {
    if(data.dataTypes.length < 5) onChange({...data, dataTypes:[...data.dataTypes,{type:"",volume:""}]});
  };
  const updateDataType = (idx,field,val) => {
    const arr=[...data.dataTypes]; arr[idx]={...arr[idx],[field]:val}; onChange({...data,dataTypes:arr});
  };
  const removeDataType = idx => {
    onChange({...data, dataTypes:data.dataTypes.filter((_,i)=>i!==idx)});
  };


  const req = (k,min=1) => showVal && (data[k]?.trim?.()?.length||0)<min;




  const filledTypes = data.dataTypes.filter(t=>t.type.trim()).length;

  return (
    <div>
      <SectionCard title="Data Types Needed" helpId="7.types">
        <div>
          <Label text="What records does the prototype need?" hint="add up to 5, with volume"/>
          <div style={{display:"flex",flexDirection:"column",gap:"0.4rem"}}>
            {data.dataTypes.map((dt,idx)=>(
              <div key={idx} style={{display:"flex",alignItems:"center",gap:"0.5rem"}}>
                <div style={{flex:2,display:"grid",gridTemplateColumns:"2fr 1fr",gap:"0.4rem"}}>
                  <input type="text" value={dt.type}
                    onChange={e=>updateDataType(idx,"type",e.target.value)}
                    placeholder="e.g. Invoice records: invoice #, vendor, amount, date"
                    style={inputBase()}/>
                  <input type="text" value={dt.volume}
                    onChange={e=>updateDataType(idx,"volume",e.target.value)}
                    placeholder="Volume — e.g. 50 records"
                    style={inputBase()}/>
                </div>
                {data.dataTypes.length>1&&(
                  <button onClick={()=>removeDataType(idx)} type="button" style={{
                    width:"1.5rem",height:"1.5rem",borderRadius:"50%",
                    background:C.cream,border:`1px solid ${C.creamDk}`,
                    color:C.faint,cursor:"pointer",fontSize:"0.85rem",
                    display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,
                  }}>×</button>
                )}
              </div>
            ))}
          </div>
          {showVal&&(filledTypes<1||data.dataTypes.some(t=>t.type.trim()&&!t.volume.trim()))&&(
            <div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.3rem"}}>Add at least 1 data type, with a rough volume for each</div>
          )}
          {data.dataTypes.length<5&&(
            <button onClick={addDataType} type="button" style={{
              marginTop:"0.4rem",padding:"0.3rem 0.7rem",
              background:C.ivory,border:`1px dashed ${C.creamDk}`,
              borderRadius:4,cursor:"pointer",
              fontFamily:"system-ui,sans-serif",fontSize:"0.78rem",color:C.faint,
            }}>
              + Add another data type
            </button>
          )}
        </div>
      </SectionCard>

      <SectionCard title="Key Characteristics" helpId="7.characteristics">
        <ListField data={data} onChange={onChange} showVal={showVal} listKey="characteristics" label="Formats, ranges, industry terms" hint="add up to 4"
          placeholder="e.g. Invoice numbers: INV-YYYY-NNNN format, amounts $500–$75,000" max={4} minFilled={1}/>
      </SectionCard>

      <SectionCard title="Sensitive Fields" helpId="7.sensitive">
        <ListField data={data} onChange={onChange} showVal={showVal} listKey="sensitiveFields" label="What must be made up?" hint="add up to 4, or write None"
          placeholder="e.g. Vendor bank accounts — fabricate with realistic IBAN format" max={4} minFilled={1}/>
      </SectionCard>

      <SectionCard title="Business Rules" helpId="7.rules">
        <ListField data={data} onChange={onChange} showVal={showVal} listKey="businessRules" label="What constraints must the data follow?" hint="add up to 4" 
          placeholder="e.g. Duplicate = same vendor + same amount + within 7 days" max={4} minFilled={1}/>
      </SectionCard>

      <SectionCard title="Demo Plants" helpId="7.plants">
        <div>
          <Label text="What specific records need to exist to show the WOW moment?"/>
          <textarea value={data.demoPlants}
            onChange={e=>set("demoPlants",e.target.value)}
            placeholder="e.g. 3 exact duplicates, 2 near-duplicates, 1 false positive (AI should NOT flag)"
            rows={2}
            style={{...inputBase(req("demoPlants",20)),resize:"vertical",lineHeight:1.65}}/>
          {req("demoPlants",20)&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required (minimum 20 characters)</div>}
        </div>
      </SectionCard>
    </div>
  );
}

// ── Step 8 form component ─────────────────────────────────────────────────────
const EXEC_ATTEND_OPTS = ["Confirmed","Likely","Needs confirmation"];
const ROLE_STATUS_OPTS = ["Required","Optional","Not needed"];
const REQUEST_OPTS = ["Requested","Not needed"];

function Step8Form({data, onChange, showVal}) {
  const set = (k,v) => onChange({...data,[k]:v});
  const req = (k,min=1) => showVal && (data[k]?.trim?.()?.length||0)<min;




  return (
    <div>
      <SectionCard title="Customer Team" helpId="8.customer">
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.75rem"}}>
          <div>
            <Label text="Business Owner" hint="name / title"/>
            <input type="text" value={data.businessOwner}
              onChange={e=>set("businessOwner",e.target.value)}
              placeholder="e.g. Director of Finance Operations"
              style={inputBase(req("businessOwner"))}/>
            {req("businessOwner")&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required</div>}
          </div>
          <div>
            <Label text="Subject Matter Expert" hint="usually the persona from Step 2"/>
            <input type="text" value={data.sme}
              onChange={e=>set("sme",e.target.value)}
              placeholder="e.g. Senior AP Analyst"
              style={inputBase(req("sme"))}/>
            {req("sme")&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required</div>}
          </div>
        </div>
        <div>
          <Label text="Executive Sponsor" hint="name / title"/>
          <input type="text" value={data.execSponsor}
            onChange={e=>set("execSponsor",e.target.value)}
            placeholder="e.g. CFO"
            style={inputBase(req("execSponsor"))}/>
          {req("execSponsor")&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required</div>}
        </div>
        <div>
          <Label text="Confirmed for Day 2 Shark Tank readout?"/>
          <ChoiceRow data={data} set={set} k="execAttending" opts={EXEC_ATTEND_OPTS} goodVal="Confirmed"/>
          {showVal&&!data.execAttending&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.3rem"}}>Required</div>}
        </div>
      </SectionCard>

      <SectionCard title="Oracle Team" helpId="8.oracle">
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.75rem"}}>
          <div>
            <Label text="Delivery Lead" required={false} hint="leave blank if you don't know"/>
            <input type="text" value={data.deliveryLead}
              onChange={e=>set("deliveryLead",e.target.value)}
              placeholder="Oracle will assign"
              style={inputBase()}/>
          </div>
          <div>
            <Label text="Technical Lead" required={false} hint="leave blank if you don't know"/>
            <input type="text" value={data.technicalLead}
              onChange={e=>set("technicalLead",e.target.value)}
              placeholder="Oracle will assign"
              style={inputBase()}/>
          </div>
        </div>
        <div>
          <Label text="UX Designer" required={false}/>
          <ChoiceRow data={data} set={set} k="uxDesigner" opts={ROLE_STATUS_OPTS} goodVal="Required"/>
        </div>
      </SectionCard>

      <SectionCard title="Extended Team" helpId="8.extended">
        <div>
          <Label text="University Ambassador" required={false} hint="CAME Outcomes team"/>
          <ChoiceRow data={data} set={set} k="universityAmbassador" opts={REQUEST_OPTS} goodVal="Requested"/>
        </div>
        <div>
          <Label text="Partner" required={false}/>
          <input type="text" value={data.partner}
            onChange={e=>set("partner",e.target.value)}
            placeholder="e.g. Name / firm if applicable"
            style={inputBase()}/>
        </div>
        <div>
          <Label text="Oracle AI Specialist" required={false}/>
          <ChoiceRow data={data} set={set} k="aiSpecialist" opts={REQUEST_OPTS} goodVal="Requested"/>
        </div>
      </SectionCard>

      <SectionCard title="Calendar" helpId="8.calendar">
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.75rem"}}>
          <div>
            <Label text="Day 1 (full day)"/>
            <input type="text" value={data.day1Date}
              onChange={e=>set("day1Date",e.target.value)}
              placeholder="e.g. Tue, March 9, 2027"
              style={inputBase(req("day1Date"))}/>
            {req("day1Date")&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required</div>}
          </div>
          <div>
            <Label text="Day 2 (full day + exec readout 2pm)"/>
            <input type="text" value={data.day2Date}
              onChange={e=>set("day2Date",e.target.value)}
              placeholder="e.g. Wed, March 10, 2027"
              style={inputBase(req("day2Date"))}/>
            {req("day2Date")&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.25rem"}}>Required</div>}
          </div>
        </div>
        <div>
          <Label text="Are the Business Owner and Subject Matter Expert free for both full days?"/>
          <ChoiceRow data={data} set={set} k="teamAvailability" opts={EXEC_ATTEND_OPTS} goodVal="Confirmed"/>
          {showVal&&!data.teamAvailability&&<div style={{fontSize:"0.72rem",color:C.red,marginTop:"0.3rem"}}>Required</div>}
        </div>
      </SectionCard>
    </div>
  );
}

// ── What the reviewer checks (same list the server uses) ─────────────────────
function ReviewChecklist({idx}) {
  const row = c => <li key={c.id} style={{marginBottom:"0.25rem"}}>{c.text}</li>;
  const must = CRITERIA[idx].filter(c=>c.required), nice = CRITERIA[idx].filter(c=>!c.required);
  return (
    <details style={{border:`1px solid ${C.creamDk}`,borderRadius:6,background:C.white,padding:"0.7rem 1.1rem",
      marginBottom:"1.1rem",fontFamily:"system-ui,sans-serif",fontSize:"0.84rem",lineHeight:1.5,color:C.muted}}>
      <summary style={{cursor:"pointer",fontWeight:600,color:C.ink}}>How this step gets approved</summary>
      <p style={{margin:"0.6rem 0 0.4rem"}}>An AI reviewer checks your answers against this list. You're approved when these points are met. One that's nearly there won't hold you up. If you're not approved yet, you'll see why and what to write.</p>
      <ul style={{margin:0,paddingLeft:"1.1rem"}}>{must.map(row)}</ul>
      {nice.length>0&&<>
        <p style={{margin:"0.6rem 0 0.4rem"}}>Also checked, but won't hold you up:</p>
        <ul style={{margin:0,paddingLeft:"1.1rem"}}>{nice.map(row)}</ul>
      </>}
    </details>
  );
}

const Notice = ({children}) => (
  <div style={{background:C.goldBg,border:`1px solid ${C.goldLt}`,borderRadius:5,padding:"0.7rem 1rem",marginBottom:"1.2rem",
    fontFamily:"system-ui,sans-serif",fontSize:"0.84rem",lineHeight:1.5,color:C.ink}}>{children}</div>
);

// ── Suggested wording the customer can drop into the form ─────────────────────
function Rewrite({rw, form, onSetField}) {
  const [before,setBefore] = useState(null); // the customer's own text, kept for Undo
  const current = getAt(form,rw.path);
  const used = before!==null && current===rw.text;
  if(typeof current!=="string") return null; // that line has since been removed
  return (
    <div style={{border:`1px solid ${C.goldLt}`,borderRadius:5,padding:"0.75rem 0.95rem",marginTop:"0.5rem",background:C.ivory}}>
      <div style={{fontSize:"0.76rem",fontWeight:600,color:C.muted,marginBottom:"0.25rem"}}>{rw.label}</div>
      <div style={{fontSize:"0.87rem",lineHeight:1.6,color:C.ink,whiteSpace:"pre-wrap"}}>{rw.text}</div>
      <button type="button" onClick={()=>{ if(used){onSetField(rw.path,before);setBefore(null);} else {setBefore(current);onSetField(rw.path,rw.text);} }}
        style={{marginTop:"0.6rem",background:used?C.white:C.darkest,color:used?C.ink:C.ivory,border:`1px solid ${used?C.creamDk:C.darkest}`,
          padding:"0.38rem 0.85rem",borderRadius:4,cursor:"pointer",fontFamily:"inherit",fontSize:"0.79rem"}}>
        {used?"Undo, keep my wording":"Use this wording"}
      </button>
      {used&&<span style={{marginLeft:"0.7rem",fontSize:"0.79rem",color:C.green}}>Added to the form above.</span>}
    </div>
  );
}

// ── Feedback panel ────────────────────────────────────────────────────────────
function FeedbackPanel({fb, stale, form, onSetField}) {
  if(!fb) return null;
  const must = fb.criteria.filter(c=>c.required);
  const todo = fb.approved ? [] : must.filter(c=>c.status!=="met"), met = fb.criteria.filter(c=>c.status==="met");
  const nice = fb.criteria.filter(c=>(fb.approved||!c.required)&&c.status!=="met");
  const tone = fb.approved ? C.green : C.red;
  const head = (text,color) => <div style={{fontSize:"0.8rem",fontWeight:700,color,margin:"1.1rem 0 0.5rem"}}>{text}</div>;
  const item = (c,color) => (
    <div key={c.id} style={{paddingLeft:"0.85rem",borderLeft:`2px solid ${color}`,marginBottom:"0.8rem",fontSize:"0.86rem",lineHeight:1.55}}>
      <div style={{fontWeight:600,color:C.ink}}>{c.text}</div>
      {c.why&&<div style={{color:C.muted,marginTop:"0.15rem"}}>{c.why}</div>}
      {c.fix&&<div style={{color:C.ink,marginTop:"0.15rem"}}><strong>Try this:</strong> {c.fix}</div>}
    </div>
  );
  return (
    <div style={{borderRadius:6,overflow:"hidden",border:`1px solid ${fb.approved?"#b7dfc9":"#f3c5b9"}`,marginBottom:"1.2rem",fontFamily:"system-ui,sans-serif"}}>
      <div style={{padding:"0.75rem 1.2rem",background:fb.approved?C.greenLt:C.redLt,fontSize:"0.9rem",fontWeight:700,color:tone}}>
        {fb.approved?"Approved":"Not ready yet"}{must.length>0&&`: ${must.filter(c=>c.status==="met").length} of ${must.length} points met`}
      </div>
      <div style={{padding:"1rem 1.2rem",background:C.white}}>
        {stale&&<div style={{fontSize:"0.82rem",color:C.goldDk,fontWeight:600,marginBottom:"0.6rem"}}>You've changed your answers since this review. Select "Review again" when you're ready.</div>}
        <p style={{fontSize:"0.89rem",color:C.ink,lineHeight:1.65,margin:0}}>{fb.summary}</p>
        {todo.length>0&&<>{head("Fix these to get approved",C.red)}{todo.map(c=>item(c,C.red))}</>}
        {fb.rewrites.length>0&&<>
          {head("Suggested wording",C.goldDk)}
          <div style={{fontSize:"0.82rem",color:C.muted,lineHeight:1.5}}>Replace anything in [square brackets] with your own details.</div>
          {fb.rewrites.map(r=><Rewrite key={r.path} rw={r} form={form} onSetField={onSetField}/>)}
        </>}
        {nice.length>0&&<>{head("Optional: make it stronger",C.goldDk)}{nice.map(c=>item(c,C.goldLt))}</>}
        {met.length>0&&<>
          {head("What's working",C.green)}
          {met.map(c=><div key={c.id} style={{fontSize:"0.84rem",lineHeight:1.5,color:C.muted,marginBottom:"0.3rem"}}><span style={{color:C.green,fontWeight:700}}>✓</span> {c.text}</div>)}
        </>}
      </div>
    </div>
  );
}

// ── Sprint Brief ──────────────────────────────────────────────────────────────
function SprintBrief({forms, stepStatus, onBack}) {
  const [copied,setCopied] = useState(false);
  const stepContent = forms.map((f,i)=>assembleStep(i,f));
  const brief = STEPS.map((s,i)=>`${s.id}. ${s.name.toUpperCase()}\n${"─".repeat(40)}\n${stepContent[i]||"(not completed)"}\n`).join("\n");
  const copy = ()=>{navigator.clipboard.writeText(brief).then(()=>{setCopied(true);setTimeout(()=>setCopied(false),2000);});};
  return (
    <div style={{minHeight:"100vh",background:C.ivory,fontFamily:"system-ui,sans-serif"}}>
      <div style={{background:C.darkest,padding:"1.8rem 2.5rem",display:"flex",alignItems:"flex-end",justifyContent:"space-between"}}>
        <div>
          <div style={{fontSize:"0.7rem",fontWeight:700,letterSpacing:"0.22em",textTransform:"uppercase",color:C.gold,marginBottom:"0.5rem"}}>Oracle AI Innovation Sprint</div>
          <h1 style={{fontFamily:"Georgia,serif",fontSize:"2rem",fontWeight:400,fontStyle:"italic",color:C.ivory,margin:0}}>Sprint Brief</h1>
          <p style={{fontFamily:"Georgia,serif",fontSize:"0.9rem",fontStyle:"italic",color:"rgba(197,186,168,0.7)",marginTop:"0.3rem"}}>Ideation Journey — Complete</p>
        </div>
        <div style={{display:"flex",gap:"0.7rem"}}>
          <button onClick={copy} style={{background:copied?C.green:C.gold,color:C.darkest,border:"none",padding:"0.55rem 1.2rem",borderRadius:4,cursor:"pointer",fontFamily:"system-ui,sans-serif",fontSize:"0.82rem",fontWeight:600}}>
            {copied?"Copied!":"Copy to clipboard"}
          </button>
          <button onClick={onBack} style={{background:"transparent",color:C.ivory,border:"1px solid rgba(255,255,255,0.25)",padding:"0.55rem 1.2rem",borderRadius:4,cursor:"pointer",fontFamily:"system-ui,sans-serif",fontSize:"0.82rem"}}>
            Back
          </button>
        </div>
      </div>
      <div style={{maxWidth:820,margin:"0 auto",padding:"2.5rem 2rem"}}>
        {STEPS.map((step,i)=>{
          const st=stepStatus[i];
          return (
            <div key={step.id} style={{marginBottom:"2rem",borderLeft:`3px solid ${st==="overridden"?C.gold:C.green}`,paddingLeft:"1.4rem"}}>
              <div style={{display:"flex",alignItems:"center",gap:"0.7rem",marginBottom:"0.4rem"}}>
                <span style={{fontFamily:"Georgia,serif",fontSize:"1.8rem",fontStyle:"italic",color:C.gold,opacity:0.3,lineHeight:1}}>{String(step.id).padStart(2,"0")}</span>
                <div>
                  <div style={{fontSize:"0.95rem",fontWeight:600,color:C.ink}}>{step.name}</div>
                  <div style={{fontSize:"0.7rem",fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase",color:st==="overridden"?C.gold:C.green}}>
                    {st==="overridden"?"⚡ Admin override":"✓ Approved"}
                  </div>
                </div>
              </div>
              <div style={{background:C.white,borderRadius:4,padding:"1rem 1.2rem",border:`1px solid ${C.creamDk}`,fontFamily:"system-ui,sans-serif",fontSize:"0.87rem",color:C.muted,lineHeight:1.7,whiteSpace:"pre-wrap"}}>
                {stepContent[i]||<em style={{color:C.faint}}>No content entered.</em>}
              </div>
            </div>
          );
        })}
        <div style={{textAlign:"center",paddingTop:"1.4rem",borderTop:`1px solid ${C.creamDk}`,fontSize:"0.78rem",color:C.faint}}>
          Oracle AI Innovation Sprint · Sprint Brief
        </div>
      </div>
    </div>
  );
}

// ── Spinner ───────────────────────────────────────────────────────────────────
const Spinner = ()=>(
  <span style={{display:"inline-block",width:13,height:13,
    border:`2px solid rgba(255,255,255,0.25)`,borderTopColor:C.gold,
    borderRadius:"50%",animation:"spin 0.7s linear infinite"}}/>
);

const STEP_FORMS = [Step1Form,Step2Form,Step3Form,Step4Form,Step5Form,Step6Form,Step7Form,Step8Form];

// ── Main app ──────────────────────────────────────────────────────────────────
export default function IdeationJourney() {
  const [saved] = useState(loadSaved);
  const [currentStep,  setCurrentStep]  = useState(saved.currentStep);
  const [forms,        setForms]        = useState(saved.forms);
  const [stepStatus,   setStepStatus]   = useState(saved.status);
  const [stepFeedback, setStepFeedback] = useState(saved.feedback);
  const [reviewed,     setReviewed]     = useState(saved.reviewed); // the exact answers each review looked at
  const [story,        setStory]        = useState(saved.story);
  const [saveFailed,   setSaveFailed]   = useState(false);
  const [isReviewing,  setIsReviewing]  = useState(false);
  const [reviewError,  setReviewError]  = useState("");
  const [adminMode,    setAdminMode]    = useState(false);
  const [showAdminModal,setShowAdminModal]=useState(false);
  const [adminPin,     setAdminPin]     = useState("");
  const [pinError,     setPinError]     = useState(false);
  const [showBrief,    setShowBrief]    = useState(false);
  const [showVal,      setShowVal]      = useState(false); // red highlights on empty required fields

  useEffect(()=>{
    try {
      localStorage.setItem(SAVE_KEY,JSON.stringify({forms,status:stepStatus,feedback:stepFeedback,reviewed,currentStep,story}));
      setSaveFailed(false);
    } catch { setSaveFailed(true); }
  },[forms,stepStatus,stepFeedback,reviewed,currentStep,story]);

  const feedbackRef = useRef(null);
  const mainRef = useRef(null);

  useEffect(()=>{
    const s=document.createElement("style");
    s.textContent=`
      @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Inter:wght@400;500;600&display=swap');
      body{margin:0;}
      @media (max-width:760px){
        .ij-body{flex-direction:column;}
        .ij-side{width:100%!important;flex-direction:row!important;overflow-x:auto;}
        .ij-side>*{flex:0 0 auto;max-width:210px;}
        .ij-main{padding:1.2rem 1rem!important;}
        .ij-main [style*="1fr 1fr"]{grid-template-columns:1fr!important;}
      }
      .help-btn{width:24px;height:24px;border-radius:50%;border:1.5px solid #B8935A;font:700 13px/1 system-ui,sans-serif;cursor:pointer;padding:0;flex-shrink:0;vertical-align:middle;}
      .help-btn:hover{box-shadow:0 0 0 3px rgba(184,147,90,0.25);}
      button:focus-visible,summary:focus-visible{outline:2px solid #7D5F33;outline-offset:2px;}
      @keyframes spin{to{transform:rotate(360deg);}}
      @keyframes fadeIn{from{opacity:0;transform:translateY(5px);}to{opacity:1;transform:translateY(0);}}
      textarea:focus,input:focus,select:focus{outline:none;border-color:#B8935A!important;box-shadow:0 0 0 2px rgba(184,147,90,0.15)!important;}
    `;
    document.head.appendChild(s);
    return ()=>s.remove();
  },[]);

  useEffect(()=>{if(mainRef.current)mainRef.current.scrollTop=0;},[currentStep]);

  const put = (setter,idx,val) => setter(prev=>prev.map((x,i)=>i===idx?val:x));
  const setForm = (idx,data) => put(setForms,idx,data);

  // An approval only covers the answers that were reviewed. Edit them and the step
  // needs another review; undo the edit and the approval comes back.
  const isStale  = idx => reviewed[idx]!==null && reviewed[idx]!==JSON.stringify(forms[idx]);
  const statuses = stepStatus.map((s,i)=>s==="approved"&&isStale(i)?"changed":s);
  const finished = s => s==="approved"||s==="overridden";

  const step     = STEPS[currentStep];
  const StepForm = STEP_FORMS[currentStep];
  const step1    = forms[0];
  const status   = statuses[currentStep];
  const feedback = stepFeedback[currentStep];
  const formComplete = isStepComplete(currentStep,forms[currentStep]);
  const isDone   = finished(status);
  const allDone  = statuses.every(finished);

  const goToStep = idx => { setCurrentStep(idx); setShowVal(false); setReviewError(""); };

  const handleReview = async () => {
    if(isReviewing) return;
    setReviewError("");
    if(!formComplete){ setShowVal(true); return; }
    setShowVal(false);
    setIsReviewing(true);
    const idx = currentStep, previous = stepStatus[idx], snapshot = JSON.stringify(forms[idx]);
    put(setStepStatus,idx,"reviewing");
    const result = await reviewWithAI(idx,forms);
    setIsReviewing(false);
    if(result.error){ // a connection problem is not a verdict, so leave the step as it was
      put(setStepStatus,idx,previous);
      setReviewError(result.error);
      return;
    }
    put(setStepStatus,idx,result.approved?"approved":"needs_work");
    put(setStepFeedback,idx,result);
    put(setReviewed,idx,snapshot);
    setTimeout(()=>feedbackRef.current?.scrollIntoView({behavior:"smooth",block:"nearest"}),50);
  };

  const handleOverride = () => {
    put(setStepStatus,currentStep,"overridden");
    put(setReviewed,currentStep,null);
    put(setStepFeedback,currentStep,{approved:true,summary:"Marked complete by admin override.",criteria:[],rewrites:[]});
  };

  const startOver = () => {
    if(isReviewing) return;
    if(!window.confirm("Clear every answer in all eight steps and start over? This can't be undone.")) return;
    setForms(emptyForms()); setStepStatus(Array(8).fill("active")); setStepFeedback(Array(8).fill(null));
    setReviewed(Array(8).fill(null)); setStory(null); goToStep(0);
  };

  const handleAdminLogin = () => {
    if(adminPin===ADMIN_PIN){setAdminMode(true);setShowAdminModal(false);setAdminPin("");setPinError(false);}
    else{setPinError(true);setAdminPin("");}
  };

  const statusMeta = {
    approved:{text:"✓ Approved",color:"#7FC8A2"},
    changed:{text:"✎ Changed, review again",color:C.goldLt},
    overridden:{text:"⚡ Override",color:C.goldLt},
    needs_work:{text:"⚑ Needs work",color:"#F0907E"},
    reviewing:{text:"● Reviewing…",color:C.slate3},
  };

  if(showBrief) return <SprintBrief forms={forms} stepStatus={stepStatus} onBack={()=>setShowBrief(false)}/>;

  return (
    <StoryContext.Provider value={{story:story||storyForArea(step1.businessArea),setStory}}>
    <div style={{display:"flex",flexDirection:"column",height:"100vh",background:C.ivory,fontFamily:"system-ui,sans-serif"}}>

      {/* Admin modal */}
      {showAdminModal&&(
        <div style={{position:"fixed",inset:0,background:"rgba(14,23,32,0.72)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200}}>
          <div style={{background:C.ivory,borderRadius:8,padding:"2rem",width:300,animation:"fadeIn 0.2s ease"}}>
            <h3 style={{fontFamily:"Georgia,serif",fontWeight:400,fontSize:"1.25rem",color:C.ink,marginBottom:"0.4rem"}}>Admin Access</h3>
            <p style={{fontFamily:"system-ui,sans-serif",fontSize:"0.8rem",color:C.faint,marginBottom:"1.1rem"}}>Enter your PIN to unlock step overrides.</p>
            <input type="password" value={adminPin}
              onChange={e=>{setAdminPin(e.target.value);setPinError(false);}}
              onKeyDown={e=>e.key==="Enter"&&handleAdminLogin()}
              placeholder="PIN" autoFocus
              style={{width:"100%",padding:"0.6rem 0.8rem",border:`1px solid ${pinError?C.red:C.creamDk}`,borderRadius:4,fontSize:"1rem",boxSizing:"border-box",marginBottom:"0.4rem",fontFamily:"system-ui,sans-serif",color:C.ink,background:C.white}}/>
            {pinError&&<div style={{fontSize:"0.76rem",color:C.red,marginBottom:"0.7rem"}}>Incorrect PIN.</div>}
            <div style={{display:"flex",gap:"0.6rem",marginTop:"0.8rem"}}>
              <button onClick={handleAdminLogin} style={{flex:1,background:C.darkest,color:C.white,border:"none",padding:"0.6rem",borderRadius:4,cursor:"pointer",fontFamily:"system-ui,sans-serif",fontSize:"0.85rem",fontWeight:500}}>Unlock</button>
              <button onClick={()=>{setShowAdminModal(false);setAdminPin("");setPinError(false);}} style={{flex:1,background:C.cream,color:C.ink,border:"none",padding:"0.6rem",borderRadius:4,cursor:"pointer",fontFamily:"system-ui,sans-serif",fontSize:"0.85rem"}}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header style={{background:C.darkest,padding:"0.85rem 1.6rem",display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0,borderBottom:"1px solid rgba(255,255,255,0.05)"}}>
        <div>
          <div style={{fontSize:"0.68rem",fontWeight:700,letterSpacing:"0.24em",textTransform:"uppercase",color:C.gold,marginBottom:"0.2rem"}}>Oracle AI Innovation Sprint</div>
          <div style={{fontFamily:"Georgia,serif",fontSize:"1.15rem",fontStyle:"italic",color:C.ivory}}>Ideation Journey</div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:"0.8rem"}}>
          {/* Company + use case context once step 1 is started */}
          {step1.companyName&&(
            <div style={{fontFamily:"system-ui,sans-serif",fontSize:"0.78rem",color:C.slate3,
              borderLeft:`1px solid rgba(255,255,255,0.1)`,paddingLeft:"0.8rem"}}>
              {step1.companyName}{step1.useCaseTitle&&<span style={{color:C.goldLt}}> — {step1.useCaseTitle}</span>}
            </div>
          )}
          {allDone&&(
            <button onClick={()=>setShowBrief(true)} style={{background:C.gold,color:C.darkest,border:"none",padding:"0.45rem 1rem",borderRadius:4,cursor:"pointer",fontFamily:"system-ui,sans-serif",fontSize:"0.8rem",fontWeight:600}}>
              View Sprint Brief →
            </button>
          )}
          {adminMode?(
            <div style={{display:"flex",alignItems:"center",gap:"0.5rem"}}>
              <span style={{background:C.red,color:C.white,fontSize:"0.62rem",fontWeight:700,padding:"0.18rem 0.5rem",borderRadius:3,letterSpacing:"0.1em",textTransform:"uppercase"}}>Admin</span>
              <button onClick={()=>setAdminMode(false)} style={{background:"transparent",color:"rgba(255,255,255,0.35)",border:"none",cursor:"pointer",fontSize:"0.7rem",fontFamily:"system-ui,sans-serif"}}>Sign out</button>
            </div>
          ):(
            <button onClick={()=>setShowAdminModal(true)} style={{background:"transparent",color:"rgba(255,255,255,0.22)",border:"1px solid rgba(255,255,255,0.1)",padding:"0.22rem 0.6rem",borderRadius:3,cursor:"pointer",fontSize:"0.68rem",fontFamily:"system-ui,sans-serif"}}>Admin</button>
          )}
        </div>
      </header>

      {/* Body */}
      <div className="ij-body" style={{display:"flex",flex:1,overflow:"hidden"}}>

        {/* Sidebar */}
        <aside className="ij-side" style={{width:220,background:C.dark,display:"flex",flexDirection:"column",flexShrink:0,overflowY:"auto",borderRight:"1px solid rgba(255,255,255,0.04)"}}>
          <div style={{padding:"1rem 1.3rem",borderBottom:"1px solid rgba(255,255,255,0.05)"}}>
            <div style={{fontFamily:"system-ui,sans-serif",fontSize:"0.66rem",fontWeight:600,letterSpacing:"0.15em",textTransform:"uppercase",color:C.slate3,marginBottom:"0.5rem"}}>Progress</div>
            <div style={{background:"rgba(255,255,255,0.07)",borderRadius:2,height:3}}>
              <div style={{background:C.gold,height:"100%",borderRadius:2,
                width:`${(statuses.filter(finished).length/8)*100}%`,
                transition:"width 0.4s ease"}}/>
            </div>
            <div style={{fontFamily:"system-ui,sans-serif",fontSize:"0.7rem",color:C.slate3,marginTop:"0.35rem"}}>
              {statuses.filter(finished).length} of 8 complete
            </div>
          </div>
          {STEPS.map((s,idx)=>{
            const st=statuses[idx],isActive=idx===currentStep;
            const meta = st==="active"
              ? {text: isActive ? "In progress" : "Not started", color:C.slate3}
              : statusMeta[st] || {text:"Not started",color:C.slate3};
            return (
              <div key={s.id} onClick={()=>goToStep(idx)} style={{
                padding:"0.85rem 1.3rem",display:"flex",alignItems:"flex-start",gap:"0.7rem",
                borderLeft:isActive?`3px solid ${C.gold}`:"3px solid transparent",
                background:isActive?"rgba(184,147,90,0.09)":"transparent",
                cursor:"pointer",opacity:1,transition:"background 0.15s"}}>
                <div style={{fontFamily:"Georgia,serif",fontSize:"1.4rem",fontStyle:"italic",
                  color:(st==="approved"||st==="overridden")?C.gold:isActive?C.goldLt:"rgba(255,255,255,0.2)",
                  lineHeight:1,minWidth:"2rem",paddingTop:2}}>
                  {String(s.id).padStart(2,"0")}
                </div>
                <div>
                  <div style={{fontFamily:"system-ui,sans-serif",fontSize:"0.79rem",fontWeight:500,color:isActive?C.ivory:"rgba(255,255,255,0.52)",marginBottom:"0.18rem"}}>{s.name}</div>
                  <div style={{fontFamily:"system-ui,sans-serif",fontSize:"0.68rem",color:meta.color}}>{meta.text}</div>
                </div>
              </div>
            );
          })}
          <div style={{padding:"1rem 1.3rem",marginTop:"auto",fontFamily:"system-ui,sans-serif",fontSize:"0.72rem",lineHeight:1.5,color:C.slate3}}>
            {saveFailed?"This browser isn't saving your answers. Keep this tab open until you finish.":"Your answers are saved in this browser on this computer."}
            <button type="button" onClick={startOver} style={{display:"block",marginTop:"0.5rem",padding:0,background:"none",border:"none",
              color:C.goldLt,textDecoration:"underline",cursor:"pointer",fontFamily:"inherit",fontSize:"0.72rem"}}>Clear and start over</button>
          </div>
        </aside>

        {/* Main content */}
        <main ref={mainRef} className="ij-main" style={{flex:1,overflowY:"auto",padding:"2rem 2.8rem",maxWidth:860}}>

          {/* Step header */}
          <div style={{marginBottom:"1.4rem"}}>
            <div style={{fontFamily:"Georgia,serif",fontSize:"3.8rem",fontStyle:"italic",color:C.gold,opacity:0.22,lineHeight:1,marginBottom:"0.1rem"}}>
              {String(step.id).padStart(2,"0")}
            </div>
            <h2 style={{fontFamily:"Georgia,serif",fontSize:"1.9rem",fontWeight:400,color:C.ink,margin:"0 0 0.25rem"}}>
              {step.name}
            </h2>
            <p style={{fontFamily:"Georgia,serif",fontSize:"0.95rem",fontStyle:"italic",color:C.faint,margin:0}}>
              {step.subtitle}
            </p>
            <div style={{width:"2.8rem",height:"2px",background:C.gold,marginTop:"1rem"}}/>
          </div>

          {/* Status banner */}
          {isDone&&(
            <div style={{background:status==="overridden"?C.goldBg:C.greenLt,border:`1px solid ${status==="overridden"?C.goldLt:"#b7dfc9"}`,borderRadius:5,padding:"0.65rem 1rem",display:"flex",alignItems:"center",gap:"0.55rem",marginBottom:"1.1rem",fontFamily:"system-ui,sans-serif",fontSize:"0.8rem",color:status==="overridden"?C.gold:C.green,fontWeight:600}}>
              {status==="overridden"?"⚡ Admin override applied — marked complete.":"✓ Approved. If you change your answers, this step will need another review."}
            </div>
          )}

          {/* All 8 steps: principle/description box + structured form */}
          <div style={{border:`1px solid ${C.creamDk}`,borderRadius:6,padding:"0.9rem 1.1rem",
            background:C.ivory,marginBottom:"1.1rem",borderLeft:`3px solid ${C.gold}`}}>
            <div style={{fontFamily:"Georgia,serif",fontSize:"0.87rem",fontStyle:"italic",
              color:C.gold,lineHeight:1.55,marginBottom:"0.5rem"}}>
              "{step.principle}"
            </div>
            <p style={{fontFamily:"system-ui,sans-serif",fontSize:"0.83rem",color:C.muted,lineHeight:1.55,margin:0}}>
              {step.description}
            </p>
          </div>
          <ReviewChecklist idx={currentStep}/>
          <StepForm key={currentStep} data={forms[currentStep]} onChange={d=>setForm(currentStep,d)} showVal={showVal}/>

          {/* Action buttons */}
          <div style={{display:"flex",gap:"0.7rem",alignItems:"center",flexWrap:"wrap",marginBottom:"1.4rem"}}>
            <button onClick={handleReview} disabled={isReviewing} style={{
              background:C.darkest,color:C.ivory,
              border:"none",padding:"0.62rem 1.4rem",borderRadius:4,
              cursor:isReviewing?"wait":"pointer",
              fontFamily:"system-ui,sans-serif",fontSize:"0.86rem",fontWeight:500,
              display:"flex",alignItems:"center",gap:"0.45rem"}}>
              {isReviewing?<><Spinner/> Reviewing…</>:feedback?"Review again":"Review my answers"}
            </button>
            {isDone&&currentStep<7&&(
              <button onClick={()=>goToStep(currentStep+1)} style={{background:C.green,color:C.white,border:"none",padding:"0.62rem 1.4rem",borderRadius:4,cursor:"pointer",fontFamily:"system-ui,sans-serif",fontSize:"0.86rem",fontWeight:600}}>
                Continue to Step {currentStep+2} →
              </button>
            )}
            {isDone&&currentStep===7&&(
              <button onClick={()=>setShowBrief(true)} style={{background:C.gold,color:C.darkest,border:"none",padding:"0.62rem 1.4rem",borderRadius:4,cursor:"pointer",fontFamily:"system-ui,sans-serif",fontSize:"0.86rem",fontWeight:600}}>
                View Sprint Brief →
              </button>
            )}
            {adminMode&&!isDone&&(
              <button onClick={handleOverride} style={{background:"transparent",color:C.red,border:`1px solid ${C.red}`,padding:"0.62rem 1rem",borderRadius:4,cursor:"pointer",fontFamily:"system-ui,sans-serif",fontSize:"0.8rem",fontWeight:500}}>
                Override &amp; Unlock Next
              </button>
            )}
          </div>

          <div role="status">
            {showVal&&!formComplete&&<Notice>Fill in the parts marked in red, then ask for a review. The ? buttons show examples.</Notice>}
            {reviewError&&<Notice>{reviewError}</Notice>}
          </div>
          <div ref={feedbackRef}>
            <FeedbackPanel key={`${currentStep}-${reviewed[currentStep]}`} fb={feedback} stale={isStale(currentStep)}
              form={forms[currentStep]} onSetField={(path,val)=>setForm(currentStep,setAt(forms[currentStep],path,val))}/>
          </div>

        </main>
      </div>
    </div>
    </StoryContext.Provider>
  );
}
