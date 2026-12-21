(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s)};
var tiles=[].slice.call(document.querySelectorAll(".wk"));
var lb=$("#lightbox"),img=$("#lbImg"),ttl=$("#lbTitle"),cnt=$("#lbCount");
var cur=-1,last=null;
function show(i){
  var n=tiles.length; cur=(i+n)%n;
  var t=tiles[cur],im=t.querySelector("img");
  img.onerror=function(){ttl.textContent="Не удалось загрузить фото"};
  img.src=im.getAttribute("src"); img.alt=im.getAttribute("alt");
  ttl.textContent=im.getAttribute("alt"); cnt.textContent=(cur+1)+" / "+n;
}
function open(i){
  last=document.activeElement; show(i);
  lb.hidden=false; document.body.classList.add("lb-open"); $(".lb-x",lb).focus();
}
function close(){
  if(lb.hidden) return;
  lb.hidden=true; document.body.classList.remove("lb-open"); img.removeAttribute("src");
  if(last&&last.focus) last.focus();
}
tiles.forEach(function(t,i){t.addEventListener("click",function(){open(i)})});
$(".lb-x",lb).addEventListener("click",close);
$(".lb-bg",lb).addEventListener("click",close);
$(".lb-p",lb).addEventListener("click",function(){show(cur-1)});
$(".lb-n",lb).addEventListener("click",function(){show(cur+1)});
var sx=null;
lb.addEventListener("touchstart",function(e){sx=e.touches[0].clientX},{passive:true});
lb.addEventListener("touchend",function(e){
  if(sx===null) return; var dx=e.changedTouches[0].clientX-sx; sx=null;
  if(Math.abs(dx)>50) show(cur+(dx<0?1:-1));
},{passive:true});
var burger=$("#burger"),mnav=$("#mnav");
function menu(o){mnav.hidden=!o;burger.setAttribute("aria-expanded",o?"true":"false")}
burger.addEventListener("click",function(){menu(mnav.hidden)});
[].forEach.call(mnav.querySelectorAll("a"),function(a){a.addEventListener("click",function(){menu(false)})});
window.addEventListener("resize",function(){if(window.innerWidth>1180) menu(false)});
document.addEventListener("keydown",function(e){
  var k=e.key;
  if(!lb.hidden){
    if(k==="Escape"||k==="Esc"){close()}
    else if(k==="ArrowLeft"){show(cur-1)}
    else if(k==="ArrowRight"){show(cur+1)}
  } else if(k==="Escape"&&!mnav.hidden){menu(false)}
});
})();
