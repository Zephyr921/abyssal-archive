/* Local visual preference only. No multiplayer, authentication or game data. */
(() => {
  "use strict";
  const key="abyssal-arena-theme-v1";
  const themes=[
    {id:"abyssal",name:"Abyssal",primary:"#d6b77b",secondary:"#14303b",preview:"#081923"},
    {id:"lavender",name:"Lavender Dusk",primary:"#d4baff",secondary:"#7972bf",preview:"#26213c"},
    {id:"rose",name:"Rose Quartz",primary:"#ffb9cf",secondary:"#a75176",preview:"#38202c"},
    {id:"tide",name:"Ocean Tide",primary:"#8dd9ff",secondary:"#2b8da7",preview:"#102f43"},
    {id:"garden",name:"Mint Garden",primary:"#245f50",secondary:"#87c8af",preview:"#eaf7ef"},
    {id:"peach",name:"Peach Sunrise",primary:"#944a3e",secondary:"#dfab86",preview:"#fff1e7"}
  ];
  const valid=id=>themes.some(t=>t.id===id)?id:"abyssal";
  let current="abyssal";
  try{current=valid(localStorage.getItem(key));}catch{}
  const root=document.documentElement;
  root.dataset.aaTheme=current;
  let control=null;
  function apply(id,persist){
    current=valid(id);root.dataset.aaTheme=current;
    if(persist){try{localStorage.setItem(key,current);}catch{}}
    if(control)for(const button of control.querySelectorAll("[data-aa-palette]")){
      const selected=button.dataset.aaPalette===current;
      button.setAttribute("aria-pressed",String(selected));
      button.querySelector(".aa-theme-selected").textContent=selected?"✓":"";
    }
    const meta=document.querySelector('meta[name="theme-color"]');
    if(meta)meta.content=themes.find(t=>t.id===current).preview;
  }
  function mount(){
    const header=document.querySelector("header");
    if(!header||document.getElementById("aa-theme-control"))return;
    control=document.createElement("details");
    control.id="aa-theme-control";control.className="aa-theme-control";
    control.innerHTML='<summary><span class="aa-theme-glyph" aria-hidden="true">◐</span> Theme</summary><div class="aa-theme-panel"><h2>Choose your palette</h2><p>Only changes this browser. Your game stays the same.</p><div class="aa-theme-options">'+themes.map(t=>'<button type="button" data-aa-palette="'+t.id+'" aria-pressed="false"><span class="aa-theme-swatch" aria-hidden="true" style="background:'+t.preview+'"><i style="background:'+t.primary+'"></i><i style="background:'+t.secondary+'"></i></span><span>'+t.name+'</span><span class="aa-theme-selected" aria-hidden="true"></span></button>').join("")+'</div></div>';
    header.insertBefore(control,header.querySelector(".back,.home-link"));
    control.addEventListener("click",e=>{
      const palette=e.target.closest("[data-aa-palette]");
      if(palette&&control.contains(palette))apply(palette.dataset.aaPalette,true);
    });
    document.addEventListener("click",e=>{if(control.open&&!control.contains(e.target))control.open=false;});
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&control.open){control.open=false;control.querySelector("summary").focus();}});
    apply(current,false);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
  window.addEventListener("storage",e=>{if(e.key===key||e.key===null)apply(e.newValue,false);});
})();
