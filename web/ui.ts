const paths:Record<string,string>={
 ride:'M7 4l12 8-12 8z',right:'M5 12h14m-6-6 6 6-6 6',chev:'m9 6 6 6-6 6',back:'M19 12H5m6-6-6 6 6 6',
 cup:'M7 3h10v6a5 5 0 0 1-10 0V3Zm0 2H3v2a5 5 0 0 0 5 5m9-7h4v2a5 5 0 0 1-5 5m-4 2v5m-5 2h10m-7-2h4',
 fence:'M4 20V4m16 16V4M2 20h4m12 0h4M4 9h16M4 14h16M4 4h4L4 6m16-2h-4l4 2',
 replay:'M3 10a9 9 0 1 1 1 7M3 4v6h6m1-1 5 3-5 3z',
 settings:'M12 8a4 4 0 1 0 .01 8A4 4 0 1 0 12 8ZM10 2h4l.7 2.3 2 .9L19 4l2.2 3.6-1.7 1.8.4 2.2 2.1 1.3-1.3 4-2.5-.2-1.5 1.6.2 2.4-4 1.3-1.4-2.1-2.1-.4L7.6 21 4 18.8l1.1-2.2-.9-2L2 14v-4l2.3-.7.9-2L4 5 7.6 3l1.8 1.5z',
 sound:'M3 9h4l5-4v14l-5-4H3zm13-1q4 4 0 8m3-11q7 7 0 14',mute:'M3 9h4l5-4v14l-5-4H3zm13 0 6 6m-6 0 6-6',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',pause:'M8 5v14m8-14v14',camera:'M3 7h4l2-3h6l2 3h4v13H3zM12 9a4 4 0 1 1-.01 8A4 4 0 0 1 12 9Z',
 check:'m4 12 5 5L20 6',pin:'M12 21S4 14 4 9a8 8 0 1 1 16 0c0 5-8 12-8 12Zm0-9a3 3 0 1 0 0-6 3 3 0 1 0 0 6',
 close:'M6 6l12 12M6 18 18 6',restart:'M3 10a9 9 0 1 1 1 7M3 4v6h6',prev:'M6 4v16M18 4 8 12l10 8z',next:'M18 4v16M6 4l10 8-10 8z'
}
export const icon=(k:string)=>'<svg viewBox="0 0 24 24" aria-hidden="true" class="'+k+'"><path d="'+paths[k]+'"/></svg>'
export const brand=`<div class="brand"><svg viewBox="0 0 72 60" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 49C21 45 17 16 45 12l5-9 2 10 8-5-3 10 4 10 8 11-4 6-15-6c-14 2-14 13-21 18M5 37Q15 16 32 12m-20 7q9-11 25-12M16 54c9-4 10-17 20-24m1-6c-5 8-2 14 5 16m11-17 2 1"/></svg><div><strong>EQUESTRIAN</strong><span>WORLD CIRCUIT</span></div></div>`
export const ui=document.getElementById('ui')!,live=document.getElementById('live')!
export const el=(q:string)=>document.getElementById(q)!
export const announce=(txt:string)=>{live.textContent=txt}
export const btn=(id:string,txt:string,cl='secondary',ico='')=>`<button class="${cl}" data-act="${id}">${txt}${ico?icon(ico):''}</button>`
export const only=(id:string,k:string,desc:string)=>`<button class="iconbtn" data-act="${id}" title="${desc}" aria-label="${desc}">${icon(k)}</button>`
export const choice=(id:string,title:string,desc:string,on=false)=>btn(id,`<div><h3>${title}</h3><small>${desc}</small></div>`,'choice'+(on?' selected':''),on?'check':'chev')
export const row=(id:string,name:string,heading:string)=>btn(id,`<div><strong>${name}</strong><small>${heading}</small></div>`,'selectrow','chev')
export const tabs=(arr:string[],selected:number,id:string)=>'<div class="tabs">'+arr.map((n,i)=>btn(id+i,n,'tab'+(selected===i?' active':''))).join('')+'</div>'
export function panel(title:string,kicker:string,body:string,actions='',wide=false,back='Back'){
 ui.innerHTML=`<div class="cover panel ${wide?'wide':''}"><section class="sheet">${back?btn('back',icon('back')+back,'crumb'):''}<header><div class="kicker">${kicker}</div><h2>${title}</h2></header><div class="body click">${body}</div>${actions?'<div class="actions">'+actions+'</div>':''}</section></div>`
 announce(title)
}
export function filesLink(){
 return document.documentElement.dataset.kit && navigator.onLine ? '<a href="./kit/" target="_blank" class="kit" rel="noopener">Game files ↗</a>' : ''
}
export function home(active:boolean,mute:boolean,nosave:boolean){
 const nav=(id:string,t:string,k:string,main=false)=>btn(id,icon(k)+t+`<span class="arrow">${icon(main?'right':'chev')}</span>`,'navitem'+(main?' primary':''))
 ui.innerHTML=`<div class="cover home">${brand}<div class="homebody"><div><div class="loc"><i></i>Equestrian</div><h1>The Last<span>Stride</span></h1></div><nav class="mainnav">${nav('ride','Ride','ride',true)}${active?nav('resume','Resume championship','restart'):''}${nav('circuit','Grand Prix','cup')}${nav('comp','Competition','cup')}${nav('train','Training','fence')}${nav('archive','Replays','replay')}${nav('settings','Settings','settings')}</nav></div><footer class="foot"><span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span><span><kbd>Enter</kbd>Select</span>${nosave?'<span>Session only</span>':''}${filesLink()}<span class="spot push">Athens 2004 · Grand Prix</span>${only('mute',mute?'mute':'sound',mute?'Enable sound':'Mute')}${only('full','full','Full screen')}</footer></div>`
}
