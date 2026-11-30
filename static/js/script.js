document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#prediction-form");
  const errorBox = document.querySelector("#form-error");
  const result = document.querySelector("#result-panel");
  const rangeFields = [
    ["attendance_pct","attendance-value"],["homework_pct","homework-value"],
    ["midterm_score","midterm-value"],["study_hours_per_week","hours-value"]
  ];
  rangeFields.forEach(([id,output]) => {
    const input=document.getElementById(id), label=document.getElementById(output);
    input.addEventListener("input",()=>label.textContent=input.value);
  });

  const number = (key) => {
    const el=document.querySelector(`[data-stat="${key}"]`);
    if(el) el.textContent=Number(el.dataset.value||0).toLocaleString("en-IN");
  };

  async function loadAnalytics(){
    try{
      const [a,m]=await Promise.all([fetch("/api/analytics"),fetch("/api/model-info")]);
      if(!a.ok||!m.ok) throw new Error("Could not load dataset information.");
      const data=await a.json(), model=await m.json();
      ["total_records","model_features","pass_count","fail_count"].forEach(k=>{
        const el=document.querySelector(`[data-stat="${k}"]`);el.dataset.value=data[k];el.textContent=Number(data[k]).toLocaleString("en-IN");
      });
      document.getElementById("data-note").textContent =
        `${data.total_records} records · ${data.total_columns} CSV columns · ${data.missing_values} missing values · ${data.duplicate_rows} duplicate rows · ${data.pass_rate}% pass share.`;
      if(window.renderCharts) window.renderCharts(data);
      window.modelInfo=model;
    }catch(err){document.getElementById("data-note").textContent=err.message;}
  }

  form.addEventListener("submit",async(event)=>{
    event.preventDefault();errorBox.textContent="";
    const button=form.querySelector("button");button.disabled=true;button.querySelector("span").textContent="CALCULATING…";
    const payload={};rangeFields.forEach(([id])=>payload[id]=Number(document.getElementById(id).value));
    try{
      const response=await fetch("/api/predict",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error||"Prediction request failed.");
      result.classList.remove("is-pass","is-fail");
      result.classList.add(data.prediction===1?"is-pass":"is-fail");
      document.querySelector(".result-kicker").textContent=`YOUR RESULT / ${data.label.toUpperCase()}`;
      document.getElementById("result-title").innerHTML=data.prediction===1?"LOOKS LIKE<br><i>PASS.</i>":"ROOM TO<br><i>GROW.</i>";
      document.getElementById("result-copy").textContent=data.message;
      document.getElementById("probability-label").textContent=data.confidence_percent===null?"Not available":`${data.confidence_percent}%`;
      document.getElementById("probability-bar").style.width=data.confidence_percent===null?"0%":`${data.confidence_percent}%`;
      document.getElementById("result-disclaimer").textContent=data.disclaimer;
      if(window.gsap) gsap.fromTo(result,{y:18,opacity:.7},{y:0,opacity:1,duration:.55,ease:"power3.out"});
      result.scrollIntoView({behavior:"smooth",block:"center"});
    }catch(err){errorBox.textContent=err.message;}
    finally{button.disabled=false;button.querySelector("span").textContent="RUN MY PREDICTION";}
  });

  const menu=document.querySelector(".menu-toggle"),nav=document.querySelector(".nav-links");
  menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));});
  nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menu.setAttribute("aria-expanded","false");}));
  loadAnalytics();
});