"use strict";
const branches = {
  med:{title:"Медведково",address:"Москва, проезд Дежнёва, 23с1",rooms:[["Брауни",7,1800,"brownie"],["Космо",8,2000,"cosmo"],["Голди",7,2100,"goldie"],["Пандора",9,2200,"pandora"],["Бриз",12,2600,"breeze"],["Дубай",11,2800,"dubai"],["Диско",13,3000,"disco"],["Кристалл",25,4700,"crystal"]]},
  myt:{title:"Мытищи",address:"Мытищи, Новомытищинский проспект, 76",rooms:[["Кенди",5,1400,"candy"],["Кантри",7,1700,"country"],["Мафия",8,2000,"mafia"],["Ретро",12,2600,"retro"],["Неон-сити",16,2800,"neon"],["Хоббиты",22,3000,"hobbit"],["Голливуд",30,4700,"hollywood"]]}
};
const $=q=>document.querySelector(q);
const people=$("#people"),catalog=$("#catalog"),dialog=$("#request"),form=$("#form"),draft=$("#draft"),message=$("#message"),status=$("#status");
const format=new Intl.NumberFormat("ru-RU");
const moscowDate = () => new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Moscow",year:"numeric",month:"2-digit",day:"2-digit"}).format(Date.now());
let branch="med", selected=null, trigger=null;
function guests(){const n=people.valueAsNumber;return Number.isFinite(n) ? Math.min(40,Math.max(1,Math.trunc(n))) : 1}
function render(){
  const n=guests(), loc=branches[branch], rooms=loc.rooms.filter(r=>r[1]>=n);
  document.querySelectorAll("[data-filter]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.filter===branch)));
  $("#address").textContent=loc.address;
  $("#results").textContent=rooms.length?"Подходящих комнат: "+rooms.length:"Подходящих комнат нет";
  $("#less").disabled=n===1;$("#more").disabled=n===40;
  catalog.innerHTML=rooms.map(([name,max,rate,slug])=>`<article class="card"><div class="photo-box"><img src="assets/${slug}.webp" alt="Интерьер комнаты ${name}" width="640" height="394" loading="lazy"><span class="capacity">До ${max} гостей</span></div><div class="card-body"><h3>${name}</h3><p>от ${format.format(rate)} ₽ / час</p><button class="button pale" type="button" aria-label="Выбрать комнату ${name}" data-room="${slug}">Выбрать <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13 13 3M5 3h8v8"/></svg></button></div></article>`).join("");
  if(!rooms.length){
    const other=branch==="med"?"myt":"med";
    const option=branches[other].rooms.some(r=>r[1]>=n);
    catalog.innerHTML=`<article class="empty"><h3>На этой локации нет комнаты для ${n} гостей</h3>${option?`<p>Для вашей компании есть вариант на другой локации.</p><button class="button pale" type="button" data-other="${other}">Посмотреть: ${branches[other].title}</button>`:`<p>Попробуйте меньшее число гостей или обсудите формат с администратором.</p><a class="button pale" href="tel:+79779998820">Позвонить</a>`}</article>`;
  }
}
function selectBranch(value){if(value in branches){branch=value;render()}}
document.querySelectorAll("[data-filter],[data-branch]").forEach(b=>b.addEventListener("click",()=>selectBranch(b.dataset.filter||b.dataset.branch)));
people.addEventListener("input",()=>{if(people.value!==""&&people.validity.valid)render()});people.addEventListener("change",()=>{people.value=guests();render()});
for(const [id,delta] of [["#less",-1],["#more",1]])$(id).addEventListener("click",()=>{people.value=Math.min(40,Math.max(1,guests()+delta));render()});
catalog.addEventListener("click",e=>{
  const btn=e.target.closest("[data-other],[data-room]"); if(!btn)return;
  if(btn.dataset.other){selectBranch(btn.dataset.other);document.querySelector('[data-filter="'+branch+'"]').focus();return}
  const loc=branches[branch], room=loc.rooms.find(r=>r[3]===btn.dataset.room);
  if(!room||room[1]<guests())return;
  trigger=btn;
  selected={name:room[0],max:room[1],guests:guests(),location:loc.title,address:loc.address};
  $("#modal-title").textContent=selected.name;
  $("#selection").textContent=selected.location+" · гостей: "+selected.guests+" · вместимость: до "+selected.max;
  form.reset();form.elements.day.min=moscowDate();form.hidden=false;draft.hidden=true;message.value="";status.textContent="";
  dialog.showModal();form.elements.day.focus();
});
$("#close").addEventListener("click",()=>dialog.close());
dialog.addEventListener("close",()=>{if(trigger?.isConnected)trigger.focus()});
form.addEventListener("submit",e=>{
  e.preventDefault();if(!selected||!form.reportValidity())return;
  const data=new FormData(form),date=data.get("day").split("-").reverse().join("."),note=data.get("note").trim();
  message.value=`Здравствуйте! Подскажите, пожалуйста, свободна ли выбранная комната и сколько будет стоить аренда?\n\nЛокация: ${selected.location} (${selected.address})\nКомната: «${selected.name}»\nГостей: ${selected.guests}\nЖелаемые дата и время: ${date}, ${data.get("time")} (МСК)\nДлительность: ${data.get("hours")} ч${note?"\nПожелания: "+note:""}`;
  form.hidden=true;draft.hidden=false;status.textContent="";message.focus();
});
$("#edit").addEventListener("click",()=>{draft.hidden=true;form.hidden=false;form.elements.day.focus()});
$("#copy").addEventListener("click",async()=>{
  try{await navigator.clipboard.writeText(message.value);status.textContent="Текст скопирован."}
  catch{message.focus();message.select();status.textContent="Текст выделен. Скопируйте его вручную."}
});
$("#download").addEventListener("click",()=>{
  const link=document.createElement("a");const blob=URL.createObjectURL(new Blob(["\uFEFF",message.value],{type:"text/plain;charset=utf-8"}));
  link.href=blob;link.download="znakomye-litsa-zapros.txt";document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(blob),1000);
  status.textContent="Черновик подготовлен для скачивания.";
});
render();
