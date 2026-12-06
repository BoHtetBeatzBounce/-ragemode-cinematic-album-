
import { createClient } from "@supabase/supabase-js";
import "./style.css";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = SUPABASE_URL && SUPABASE_ANON_KEY
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const tracks = [
["THE INTERLUDE","1.THE INTERLUDE.mp3"],
["SHEEPSKINS","2.SHEEPSKINS.mp3"],
["GET A LIFE","3.GET A LIFE.mp3"],
["HOLD UP!","4.HOLD UP!.mp3"],
["OUT OF CTL","5.OUT OF CTL.mp3"],
["J.O.M.O, MENTION","6.J.O.M.O , MENTION.mp3"],
["WHO'S NEXT..","7.WHO'S NEXT..mp3"],
["MIN KYUANG LAY","8.MIN KYUANG LAY.mp3"],
["NO SLEEP KLUB","9.NO SLEEP KLUB.mp3"],
["THINK ABOUT IT, RAID","10THINK ABOUT IT , RAID.mp3"],
["CALLED THEM OUT","11.CALLED THEM OUT.mp3"],
["TWINSKII","12.TWINSKII.mp3"],
["THE CIRCLES","13.THE CIRCLES.mp3"]
];
let current = 0, audio = new Audio(), unlocked = localStorage.getItem("rgm_unlocked") === "yes";
const app = document.querySelector("#app");
const cover = "/images/album-cover.jpg";
const esc = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function render(){
 app.innerHTML = `
 <main class="shell">
  <header><span class="mark">BOHTET BEATZ BOUNCE</span><span class="tag">PRIVATE ALBUM STREAM</span></header>
  <section class="hero">
   <div class="art"><img src="${cover}" alt="RAGEMODE: CINEMATIC album artwork"></div>
   <div class="intro"><p class="eyebrow">RAGEMODE TRILOGY · CHAPTER I</p><h1>RAGEMODE<span>:</span><br>CINEMATIC</h1>
    <p class="artist">BOHTET BEATZ BOUNCE</p><p class="meta">13 TRACKS <i>·</i> PRIVATE LISTENING</p>
    ${unlocked ? '<div class="unlocked">ACCESS GRANTED</div>' : `<form id="access"><label for="code">ENTER YOUR ACCESS CODE</label><div class="code-row"><input id="code" autocomplete="one-time-code" placeholder="RGM-CINE-XXXXXX" required><button>UNLOCK</button></div><small id="msg">Purchased listeners only.</small></form>`}
   </div>
  </section>
  ${unlocked ? `<section class="player">
    <div class="now"><span class="eyebrow">NOW PLAYING</span><strong id="now-title">${tracks[current][0]}</strong><span id="now-artist">BOHTET BEATZ BOUNCE</span></div>
    <div class="controls"><button id="prev" aria-label="Previous">|◀</button><button id="play" class="play" aria-label="Play">▶</button><button id="next" aria-label="Next">▶|</button><button id="shuffle" class="sub">SHUFFLE</button></div>
    <div class="seek"><span id="elapsed">0:00</span><input id="progress" type="range" min="0" max="1000" value="0"><span id="duration">0:00</span></div>
    <div class="vol"><label for="volume">VOLUME</label><input id="volume" type="range" min="0" max="1" step=".01" value=".8"></div>
   </section>
   <section class="track-section"><div class="section-head"><h2>TRACKLIST</h2><span>13 / 13</span></div><ol class="tracks">${tracks.map((t,i)=>`<li data-i="${i}" class="${i===current?'active':''}"><span class="num">${String(i+1).padStart(2,"0")}</span><span>${esc(t[0])}</span><button aria-label="Play ${esc(t[0])}">▶</button></li>`).join("")}</ol></section>
   <button id="logout" class="logout">LOCK PLAYER</button>` : `<div class="locked-note">THIS ALBUM IS RESERVED FOR AUTHORIZED LISTENERS.</div>`}
  <footer>RAGEMODE : CINEMATIC <span>© BOHTET BEATZ BOUNCE</span></footer>
 </main>`;
 if(!unlocked) document.querySelector("#access").addEventListener("submit",redeem);
 else bindPlayer();
}
async function redeem(e){
 e.preventDefault(); const code=document.querySelector("#code").value.trim().toUpperCase();
 const msg=document.querySelector("#msg"); msg.textContent="Checking access…";
 if(!supabase){msg.textContent="Access verification is not configured yet. See SETUP.md.";return;}
 // Secure one-time redemption must be performed by the supplied Supabase Edge Function.
 const {data,error}=await supabase.functions.invoke("redeem-code",{body:{code}});
 if(error || !data?.ok){msg.textContent=data?.message || "Code invalid or already used.";return;}
 unlocked=true; localStorage.setItem("rgm_unlocked","yes"); render();
}
function fmt(s){if(!Number.isFinite(s))return "0:00";return `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;}
function load(i,autoplay=false){current=(i+tracks.length)%tracks.length;audio.src="/audio/"+encodeURIComponent(tracks[current][1]);document.querySelector("#now-title").textContent=tracks[current][0];document.querySelectorAll(".tracks li").forEach((li,n)=>li.classList.toggle("active",n===current));if(autoplay)audio.play();}
function bindPlayer(){
 audio.volume=.8; load(0);
 document.querySelector("#play").onclick=()=>audio.paused?audio.play():audio.pause();
 document.querySelector("#prev").onclick=()=>load(current-1,true);
 document.querySelector("#next").onclick=()=>load(current+1,true);
 document.querySelector("#shuffle").onclick=()=>load(Math.floor(Math.random()*tracks.length),true);
 document.querySelector("#volume").oninput=e=>audio.volume=Number(e.target.value);
 document.querySelector("#progress").oninput=e=>{if(audio.duration)audio.currentTime=audio.duration*e.target.value/1000;};
 document.querySelectorAll(".tracks li").forEach(li=>li.onclick=()=>load(Number(li.dataset.i),true));
 document.querySelector("#logout").onclick=()=>{localStorage.removeItem("rgm_unlocked");unlocked=false;audio.pause();render();};
 audio.ontimeupdate=()=>{document.querySelector("#elapsed").textContent=fmt(audio.currentTime);document.querySelector("#duration").textContent=fmt(audio.duration);document.querySelector("#progress").value=audio.duration?audio.currentTime/audio.duration*1000:0;};
 audio.onended=()=>load(current+1,true);
 audio.onplay=()=>document.querySelector("#play").textContent="Ⅱ";
 audio.onpause=()=>document.querySelector("#play").textContent="▶";
}
render();
