const $=s=>document.querySelector(s);
window.DICT={
 en:{title:"Meridian Monitor",t_overview:"Overview",t_nodes:"Nodes",t_console:"Console",cpu:"CPU load",ram:"Memory",lat:"Latency",loss:"Packet loss",bw:"Bandwidth",inb:"Inbound",outb:"Outbound",events:"Recent events",h_id:"Node",h_region:"Region",h_status:"Status",s_online:"Online",s_degraded:"Degraded",s_offline:"Offline",
  e1:"TLS certificate verified",e2:"Routing table synchronised",e3:"High request rate from one client",e4:"Minor packet fragmentation",e5:"Blocked a failed SSH login burst",cmd:"Type help",
  c_help:"Commands: help, status, nodes, ping <node-id>, whoami, clear",c_usage:"Usage: ping <node-id>",c_timeout:"Request timed out",c_nf:"command not found",note:"All telemetry on this page is simulated in the browser."},
 id:{title:"Meridian Monitor",t_overview:"Ringkasan",t_nodes:"Node",t_console:"Konsol",cpu:"Beban CPU",ram:"Memori",lat:"Latensi",loss:"Packet loss",bw:"Bandwidth",inb:"Masuk",outb:"Keluar",events:"Kejadian terbaru",h_id:"Node",h_region:"Wilayah",h_status:"Status",s_online:"Aktif",s_degraded:"Menurun",s_offline:"Mati",
  e1:"Sertifikat TLS terverifikasi",e2:"Tabel routing tersinkron",e3:"Permintaan tinggi dari satu klien",e4:"Fragmentasi paket ringan",e5:"Memblokir rentetan login SSH gagal",cmd:"Ketik help",
  c_help:"Perintah: help, status, nodes, ping <id-node>, whoami, clear",c_usage:"Cara pakai: ping <id-node>",c_timeout:"Waktu permintaan habis",c_nf:"perintah tidak ditemukan",note:"Semua telemetri di halaman ini disimulasikan di browser."}
};
const NODES=[{id:"MKS-CORE-01",r:"Makassar",ip:"10.10.1.1",cpu:42,ram:61,lat:8,s:"online"},{id:"JKT-EDGE-01",r:"Jakarta",ip:"10.20.1.1",cpu:74,ram:58,lat:24,s:"degraded"},{id:"SGP-BRIDGE-01",r:"Singapore",ip:"10.30.1.1",cpu:18,ram:35,lat:41,s:"online"},{id:"BTH-BACKUP-01",r:"Batam",ip:"10.40.1.1",cpu:0,ram:0,lat:0,s:"offline"}];
const N=60,S={cpu:[],inb:[],out:[]},LOG=[];let cur=0,live={};
const j=(b,a)=>Math.max(0,b+(Math.random()-.5)*a);
function sample(){
 const n=NODES[cur],off=n.s==="offline";
 const cpu=off?0:Math.min(100,j(n.cpu,12));
 S.cpu.push(cpu);S.inb.push(off?0:j(40,24));S.out.push(off?0:j(16,10));
 for(const k in S)if(S[k].length>N)S[k].shift();
 live={cpu,ram:off?0:Math.min(100,j(n.ram,4)),lat:off?0:j(n.lat,5),loss:off?100:(n.s==="degraded"?j(.6,.5):j(.02,.04))};
}
function line(cv,series,colors,max){
 const d=devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;cv.width=w*d;cv.height=h*d;
 const x=cv.getContext("2d"),st=getComputedStyle(document.body);x.scale(d,d);
 x.strokeStyle=st.getPropertyValue("--line").trim();x.lineWidth=1;
 for(let i=1;i<4;i++){x.beginPath();x.moveTo(0,h*i/4);x.lineTo(w,h*i/4);x.stroke()}
 series.forEach((s,k)=>{x.strokeStyle=st.getPropertyValue(colors[k]).trim();x.lineWidth=2;x.beginPath();s.forEach((v,i)=>{const px=i/(N-1)*w,py=h-(v/max)*h*.9-4;i?x.lineTo(px,py):x.moveTo(px,py)});x.stroke()});
}
const off=()=>NODES[cur].s==="offline";
function draw(){
 $("#k-cpu").textContent=off()?"–":live.cpu.toFixed(0)+"%";$("#k-ram").textContent=off()?"–":live.ram.toFixed(0)+"%";
 $("#k-lat").textContent=off()?"–":live.lat.toFixed(0)+" ms";$("#k-loss").textContent=live.loss.toFixed(2)+"%";
 line($("#bw"),[S.inb,S.out],["--ok","--accent"],80);
}
function logs(){$("#ev").innerHTML=LOG.slice(0,8).map(e=>`<li class="${e.l}"><time>${e.t}</time><span>${I.t(e.k)}</span></li>`).join("")}
function addLog(){const E=[["e1",""],["e2",""],["e3","warn"],["e4","warn"],["e5","bad"]],[k,l]=E[Math.floor(Math.random()*E.length)];LOG.unshift({k,l,t:new Date().toLocaleTimeString("en-GB")});LOG.length=Math.min(LOG.length,20);logs()}
function nodes(){$("#nodes").innerHTML=NODES.map(n=>`<tr><td>${n.id}</td><td>${n.r}</td><td>${n.ip}</td><td><span class="badge ${n.s}">${I.t("s_"+n.s)}</span></td></tr>`).join("")}
function pick(i){cur=i;for(const k in S)S[k]=[];for(let t=0;t<N;t++)sample();draw()}
$("#node").innerHTML=NODES.map((n,i)=>`<option value="${i}">${n.id}</option>`).join("");
$("#node").onchange=e=>pick(+e.target.value);
document.querySelector(".tabs").onclick=e=>{const b=e.target.closest("button");if(!b)return;document.querySelectorAll(".tabs button").forEach(x=>x.setAttribute("aria-pressed",x===b));["overview","nodes","console"].forEach(v=>$("#v-"+v).hidden=v!==b.dataset.v);if(b.dataset.v==="console")$("#cmd").focus();draw()};
const out=$("#out");
function p(t,c){const d=document.createElement("div");d.textContent=t;if(c)d.className=c;out.appendChild(d);out.scrollTop=out.scrollHeight}
$("#cmd").addEventListener("keydown",e=>{
 if(e.key!=="Enter")return;const v=e.target.value.trim();e.target.value="";if(!v)return;p("$ "+v,"cmdline");
 const[a,b]=v.toLowerCase().split(/\s+/);
 if(a==="help")p(I.t("c_help"));
 else if(a==="clear")out.innerHTML="";
 else if(a==="whoami")p("operator");
 else if(a==="status")NODES.forEach(n=>p(n.id.padEnd(15)+I.t("s_"+n.s)));
 else if(a==="nodes")NODES.forEach(n=>p(`${n.id.padEnd(15)}${n.ip.padEnd(12)}${n.r}`));
 else if(a==="ping"){const n=NODES.find(n=>n.id.toLowerCase()===b);if(!n)p(I.t("c_usage"),"bad");else for(let i=0;i<3;i++)p(n.s==="offline"?I.t("c_timeout"):`64 bytes from ${n.ip}: time=${(n.lat+Math.random()*3).toFixed(1)} ms`,n.s==="offline"?"bad":"")}
 else p(`${a}: ${I.t("c_nf")}`,"bad");
});
window.onLang=()=>{nodes();logs();draw()};
pick(0);for(let i=0;i<4;i++)addLog();
setInterval(()=>{sample();draw()},1500);setInterval(addLog,6000);
addEventListener("resize",draw);
