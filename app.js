const main = document.querySelector('main')
const key = 'entre-nos-v1'
let step = -1, answers = []
try {
  const s = JSON.parse(localStorage.getItem(key))
  if (s && Date.now()-s.time < 7*86400000 && /^[AB]{0,12}$/.test(s.code)
      && Number.isInteger(s.step) && s.step >= -1 && s.step <= s.code.length) {
    step = s.step
    answers = [...s.code]
  }
} catch {}
function save(){
  try { localStorage.setItem(key, JSON.stringify({step,code:answers.join(''),time:Date.now()})) } catch {}
}
function go(delta){
  step += delta
  save()
  render()
  main.focus()
  window.scrollTo(0,0)
}
function render(){
  if(step === -1){
    main.innerHTML = document.querySelector('#intro').innerHTML
  } else if(step === 12){
    finish()
  } else {
    main.innerHTML = `<section class="round">
      <header><button class="back">Voltar</button><div>Entre <i>Nós</i></div>
      <span>${String(step+1).padStart(2,'0')} / 12</span></header>
      <div class="line"><div style="width:${100*(step+1)/12}%"></div></div>
      <div class="pair">${['A','B'].map((letter,j)=>`
      <button class="photo" aria-pressed="${answers[step]===letter}">
      <img src="fotos/${step*2+j+1}.webp${step===0?"?v=2":""}" alt=""><span>${letter}</span></button>`).join('')}</div>
      <button class="primary next" ${answers[step]?'':'disabled'}>${step===11?'Concluir':'Avançar'}</button></section>`
    const photos = main.querySelectorAll('.photo')
    photos.forEach(btn=>btn.onclick=()=>{
      answers[step]=btn.querySelector('span').textContent
      photos.forEach(p=>p.setAttribute('aria-pressed',p===btn))
      main.querySelector('.next').disabled=false
      save()
    })
  }
  const next=main.querySelector('.next')
  if(next) next.onclick=()=>go(1)
  main.querySelector('.back')?.addEventListener('click',()=>go(-1))
}
function finish(){
  const code='EN1-'+answers.join('')
  const url='https://wa.me/?text='+encodeURIComponent(code)
  main.innerHTML=`<section class="letter end">
    <button class="back">Voltar</button>
    <h1>Escolhas <i>feitas!</i></h1>
    <p>Pronto, amor! Sua parte está concluída. Agora deixa o resto comigo. Nossa próxima memória juntos já está sendo planejada.</p>
    <input readonly aria-label="Código" value="${code}">
    <button class="copy">Copiar código</button>
    <button class="primary share">Enviar para minha pessoa</button>
    <a href="${url}" target="_blank" rel="noopener noreferrer">Compartilhar pelo WhatsApp</a>
    <small role="status"></small></section>`
  const status=main.querySelector('small')
  main.querySelector('.copy').onclick=async()=>{
    try { await navigator.clipboard.writeText(code) }
    catch {
      const field=main.querySelector('input')
      field.focus()
      field.select()
      field.setSelectionRange(0,code.length)
      if(!document.execCommand('copy')){
        status.textContent='Selecione o código e toque em Copiar.'
        return
      }
    }
    status.textContent='Código copiado!'
  }
  main.querySelector('.share').onclick=async()=>{
    if(!navigator.share) return location.assign(url)
    try {await navigator.share({text:code})}
    catch(e){if(e.name!=='AbortError') status.textContent='Use o link do WhatsApp ou copie o código.'}
  }
}
render()
