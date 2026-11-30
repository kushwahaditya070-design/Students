window.renderCharts = function(data){
  if(!window.Chart) return;
  Chart.defaults.color="#f3f2ed";Chart.defaults.font.family="'DM Sans', sans-serif";Chart.defaults.font.size=10;
  const grid="rgba(255,255,255,.09)";
  const common={responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{usePointStyle:true,boxWidth:8,padding:18}},tooltip:{backgroundColor:"#f5ff59",titleColor:"#190d19",bodyColor:"#190d19",padding:12}},scales:{x:{grid:{display:false},ticks:{color:"#c5bdc5"}},y:{grid:{color:grid},ticks:{color:"#c5bdc5"}}}};
  new Chart(document.getElementById("classChart"),{type:"doughnut",data:{labels:["Pass","Fail"],datasets:[{data:[data.pass_count,data.fail_count],backgroundColor:["#f5ff59","#ff642c"],borderWidth:0,hoverOffset:10}]},options:{responsive:true,maintainAspectRatio:false,cutout:"68%",plugins:{legend:{position:"right",labels:{color:"#f3f2ed",usePointStyle:true,padding:24}},tooltip:common.plugins.tooltip}}});
  const histogram=(values,step=10)=>{const bins=Array(Math.ceil(101/step)).fill(0);values.forEach(v=>bins[Math.min(bins.length-1,Math.floor(v/step))]++);return bins;};
  const labels=(step=10)=>Array.from({length:Math.ceil(101/step)},(_,i)=>`${i*step}–${Math.min(100,i*step+step-1)}`);
  new Chart(document.getElementById("attendanceChart"),{type:"bar",data:{labels:labels(),datasets:[{label:"Students",data:histogram(data.attendance),backgroundColor:"#63bdf4",borderRadius:5}]},options:common});
  const hoursBins=Array(9).fill(0);data.study_hours.forEach(v=>hoursBins[Math.min(8,Math.floor(v/2))]++);
  new Chart(document.getElementById("hoursChart"),{type:"bar",data:{labels:["0–1","2–3","4–5","6–7","8–9","10–11","12–13","14–15","16+"],datasets:[{label:"Students",data:hoursBins,backgroundColor:"#ff642c",borderRadius:5}]},options:common});
  new Chart(document.getElementById("midtermChart"),{type:"bar",data:{labels:labels(),datasets:[{label:"Students",data:histogram(data.midterm),backgroundColor:"#f5ff59",borderRadius:5}]},options:common});
  const names=["attendance_pct","homework_pct","midterm_score","study_hours_per_week","pass"],short=["Attend","Homework","Midterm","Study hrs","Pass"];
  const wrap=document.getElementById("correlation-grid");wrap.innerHTML="";
  wrap.appendChild(Object.assign(document.createElement("div"),{className:"corr-cell label",textContent:""}));
  short.forEach(n=>wrap.appendChild(Object.assign(document.createElement("div"),{className:"corr-cell label",textContent:n})));
  names.forEach((name,i)=>{
    wrap.appendChild(Object.assign(document.createElement("div"),{className:"corr-cell label",textContent:short[i]}));
    names.forEach(other=>{
      const v=Number(data.correlation[name][other]||0),cell=document.createElement("div");
      cell.className="corr-cell";cell.textContent=v.toFixed(2);
      const alpha=.16+Math.abs(v)*.75;cell.style.background=v>=0?`rgba(245,255,89,${alpha})`:`rgba(255,100,44,${alpha})`;
      wrap.appendChild(cell);
    });
  });
};