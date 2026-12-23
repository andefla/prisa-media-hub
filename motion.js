// Cada sección comparte el mismo escenario sticky y una línea de tiempo reversible.
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const clamp = x => Math.max(0, Math.min(1, x))
const smooth = x => clamp(x)**2 * (3 - 2*clamp(x))
let total = 0
const stops = [0]
const scenes = [...document.querySelectorAll('section')].map((el,i,all)=>{
  const start = total, length = Number(el.dataset.length || 1)
  if(el.matches(".network")) stops.push(start+.44, start+1.6, start+2.62)
  else if(i) stops.push(start + length * (length>1 ? .22 : .5))
  if(length>1 && !el.matches(".network")) stops.push(start + length * (el.matches('.impact') ? .88 : .8))
  total += length
  const items = [...el.querySelectorAll('.rail span,.list>*,aside>*')]
  items.forEach((item,n)=>{
    item.style.setProperty('--n',n)
    item.style.setProperty('--side',n%2?1:-1)
  })
  return {el,start,length,items,late:el.querySelector('.late'),first:i===0,last:i===all.length-1}
})
total -= .5
const track = document.querySelector('#track')
const thumb = document.querySelector('#thumb')
const toggle = document.querySelector('#screen-toggle')
let unit, frame, travel, extent, position = 0
function resize(){
  const restore = unit !== undefined
  unit = innerHeight * .85
  document.body.style.height = innerHeight + total*unit + 'px'
  extent = document.documentElement.scrollHeight - innerHeight
  travel = track.clientHeight - thumb.getBoundingClientRect().height
  if(restore) scrollTo(0, position * extent)
  paint()
}
function paint(){
  position = clamp(scrollY / extent)
  thumb.style.transform = 'translateY(' + position * travel + 'px)'
  track.setAttribute('aria-valuenow', Math.round(position * 100))
  const t = scrollY / unit
  for(const {el,start,length,first,last,items,late} of scenes){
    const d = t-start, p = clamp(d/length)
    let a = first?1:smooth((d+.23)/.46)
    let b = last?1:smooth((length-d+.23)/.46)
    if(reduced.matches){a=Number(d>=0);b=Number(d<length)}
    const visible = a*b>0
    el.style.visibility = visible?'visible':'hidden'
    el.inert = a*b<.5
    if(!visible) continue
    // La red conserva sus dos primeras unidades y se unifica en la tercera.
    const network = el.matches('.network')
    const progress = network ? d/2 : p
    const q = reduced.matches?Number(progress>.44):smooth((progress-.22)/.52)
    if(network){
      const merge = reduced.matches ? Number(d>=2.14) : smooth((d-1.84)/.62)
      el.style.setProperty('--merge',merge)
      el.style.setProperty('--label',smooth((merge-.48)/.52))
      el.style.setProperty('--handoff',reduced.matches ? 0 : smooth((d-2.76)/.32))
    }
    el.style.opacity = a*b
    const copy = el.querySelector("article,h1,h2")
    copy.style.opacity = smooth((a*b-.4)/.55)
    el.style.transform = reduced.matches?'none':`translateY(${(b-a)*12}%) scale(${1+(1-b)*.09-(1-a)*.06})`
    el.style.setProperty('--p',reduced.matches?.5:p)
    el.style.setProperty('--in',a*b)
    el.style.setProperty('--q',q)
    if(late){
      const reveal = reduced.matches?q:smooth((progress-(el.matches('.impact') ? .70 : .54))/.18)
      late.style.opacity = network ? reveal * (reduced.matches ? Number(d<2.14) : 1-smooth((progress-.92)/.14)) : reveal
      late.style.transform = reduced.matches?'none':`translateY(${(1-reveal)*28}px)`
    }
    if(el.matches('.flow,.impact,.action,.gains')) items.forEach((item,n)=>{
      const light = el.matches('.gains') ? smooth((q - n*.34)/.30) : smooth((q - n/(items.length-1)+.17)/.17)
      item.style.opacity = el.matches('.gains') ? light : .36+.64*light
      if(!reduced.matches && !el.matches('.flow')) item.style.transform = `translateX(${(1-light)*5}%)`
    })
  }
}
function go(value){
  scrollTo({top:value*unit,behavior:reduced.matches?'instant':'smooth'})
}
addEventListener('scroll',()=>{showTrack();cancelAnimationFrame(frame);frame=requestAnimationFrame(paint)},{passive:true})
addEventListener('resize',resize)
reduced.addEventListener('change',paint)
addEventListener('keydown',e=>{
  if(e.key==='Escape' && document.fullscreenElement){
    document.exitFullscreen().catch(syncScreen)
    return
  }
  if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches('button')&&e.key===' ')return
  const t=scrollY/unit
  const next=stops.find(v=>v>t+.04)??total
  const prev=stops.filter(v=>v<t-.04).pop()??0
  const keys={ArrowDown:next,ArrowRight:next,PageDown:next,' ':e.shiftKey?prev:next,ArrowUp:prev,ArrowLeft:prev,PageUp:prev,Home:0,End:total}
  if(Object.hasOwn(keys,e.key)){e.preventDefault();go(keys[e.key])}
})
document.querySelector('.cover button').onclick=()=>go(stops[1])
document.querySelector('.end button').onclick=()=>scrollTo(0,0)

let idleTimer, grabOffset
function showTrack(){
  track.classList.add('active')
  clearTimeout(idleTimer)
  idleTimer = setTimeout(()=>track.classList.remove('active'),1400)
}
function seek(event){
  if(track.hasPointerCapture(event.pointerId)){
    scrollTo(0,clamp((event.clientY-grabOffset)/travel)*extent)
    paint()
  }
}
track.addEventListener('pointerdown',event=>{
  if(!event.isPrimary || event.button!==0) return
  event.preventDefault()
  const rect = thumb.getBoundingClientRect()
  grabOffset = event.clientY>=rect.top && event.clientY<=rect.bottom
    ? event.clientY-rect.top : rect.height/2
  track.setPointerCapture(event.pointerId)
  track.classList.add('dragging')
  seek(event)
})
track.addEventListener('pointermove',seek)
track.addEventListener('lostpointercapture',()=>track.classList.remove('dragging'))

function syncScreen(){
  const label = document.fullscreenElement ? 'Salir de pantalla completa' : 'Entrar en pantalla completa'
  toggle.title = label
  toggle.setAttribute('aria-label',label)
  resize()
}
toggle.hidden = !document.fullscreenEnabled
toggle.addEventListener('click',async event=>{
  if(event.detail) toggle.blur()
  try{
    if(document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }catch{
    toggle.title = 'El navegador no permite cambiar a pantalla completa'
  }
})
document.addEventListener('fullscreenchange',syncScreen)
resize()
showTrack()
