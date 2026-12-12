'use client'

import {useEffect,useRef,useState} from 'react'
import {gostos,perfis,pessoal,presente} from '@/lib/storefront/quiz-editorial'
import {displayImage} from '@/lib/storefront/scenes'
import type {Design, Variant} from '@/lib/storefront/catalog'
import {CatalogCards} from '@/components/storefront/CatalogCards'
import './quiz.css'

type Flow='pessoal'|'presente'
const brl=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'})

function currency(price: string) {
  const raw=price.replace(/^R\$\s*/,'').trim()
  const amount=Number(raw.includes(',')?raw.replace(/\./g,'').replace(',','.'):raw)
  return amount>0 ? brl.format(amount) : 'Preço na Reserva Ink'
}

function fit(product: Design, type: string) {
  return product.variants.find(variant=>variant.type===type) || product.variants[0]
}

function productURL(product: Design, variant: Variant) {
  const query=new URLSearchParams({model:variant.type,returnTo:'/quiz?retomar=1'})
  return product.slug ? '/produtos/'+encodeURIComponent(product.slug)+'?'+query : '/?product='+product.id+'&'+query+'#vitrine'
}

function Scene({id,position=24,alt=''}:{id:number;position?:number;alt?:string}){
  return <img src={'/obicha-ui/looks/'+id+'.webp'} alt={alt} width={420} height={490} style={{objectPosition:'50% '+position+'%'}} />
}

export default function Quiz({catalog}:{catalog:Record<number,Design>}) {
  const [restored,setRestored]=useState(false)
  const [flow,setFlow]=useState<Flow|null>(null)
  const [answers,setAnswers]=useState<number[]>([])
  const [model,setModel]=useState('')
  const [offset,setOffset]=useState(0)
  const [note,setNote]=useState('')
  const [png,setPng]=useState('')
  const [cardBusy,setCardBusy]=useState(false)
  const [cardError,setCardError]=useState('')
  const modal=useRef<HTMLDialogElement>(null)
  const heading=useRef<HTMLHeadingElement>(null)
  const started=useRef(false)
  const step=answers.length
  const gift=flow==='presente'
  const scenes=gift?presente:pessoal
  const theme=gostos[answers[scenes.length]]
  const choice=theme?.[4][answers[scenes.length+1]]
  const byIds=(ids:number[])=>[...new Map(ids.flatMap(id=>catalog[id]?[[catalog[id].id,catalog[id]] as const]:[])).values()]
  const matched=choice ? byIds(choice[2]) : []
  const modelOptions=[...new Set(matched.flatMap(p=>p.variants.map(v=>v.type)))]
    .sort((a,b)=>a==='Camiseta'?-1:b==='Camiseta'?1:a.localeCompare(b,'pt-BR'))
  const effectiveModel=modelOptions.includes(model)?model:modelOptions[0]
  const scores=perfis.map(()=>0)
  scenes.forEach((row,index)=>{
    const answer=row[5][answers[index]]
    if(answer){scores[answer[1]]+=4+index/10;scores[answer[2]]++}
  })
  const profile=perfis[scores.indexOf(Math.max(...scores))]
  const affinities=new Set(byIds(profile[3]).map(p=>p.id))
  const score=(p: Design)=>Number(!!p.scene)*4+Number(affinities.has(p.id))
  const ranked=matched.filter(p=>p.variants.some(v=>v.type===effectiveModel)).sort((a,b)=>score(b)-score(a))
  const winner=ranked[offset%ranked.length]
  const alternatives=winner && theme ? [...new Map([...ranked,...byIds(theme[4].flatMap(item=>item[2]))]
    .filter(p=>p.id!==winner.id && p.variants.some(v=>v.type===effectiveModel))
    .map(p=>[p.id,p])).values()].slice(0,2) : []
  const variant=winner ? fit(winner,effectiveModel) : undefined

  useEffect(()=>{
    if(new URLSearchParams(location.search).has('retomar')) {
      try {
        const previous=JSON.parse(sessionStorage.getItem('obicha-quiz-v2') || 'null')
        if(previous && ['pessoal','presente'].includes(previous.flow) && Array.isArray(previous.answers) &&
           previous.answers.length===5 && previous.answers.every((answer:unknown)=>Number.isInteger(answer))) {
          setFlow(previous.flow)
          setAnswers(previous.answers)
          setModel(previous.model || '')
          setOffset(previous.offset || 0)
          setNote(previous.note || '')
        }
      } catch {}
    }
    setRestored(true)
  },[])
  useEffect(()=>{
    if(restored && flow && step===5) {
      try { sessionStorage.setItem('obicha-quiz-v2',JSON.stringify({flow,answers,model,offset,note})) } catch {}
    }
  },[restored,flow,step,answers,model,offset,note])

  useEffect(()=>{
    if(started.current){
      heading.current?.focus({preventScroll:true})
      heading.current?.scrollIntoView({block:'nearest'})
    }
  },[flow,step])

  function start(next:Flow|null) {
    started.current=true
    setAnswers([])
    setModel('')
    setOffset(0)
    setNote('')
    setFlow(next)
  }
  function pick(index:number) {
    setAnswers([...answers,index])
    setOffset(0)
  }
  function back() {
    if(step===0){start(null);return}
    setAnswers(answers.slice(0,-1))
    setOffset(0)
    setModel('')
  }

  async function makeCard(message: string) {
    setCardBusy(true)
    setCardError('')
    try{
      const canvas=document.createElement('canvas')
      const ctx=canvas.getContext('2d')
      if(!ctx) throw new Error('Seu navegador não conseguiu montar a imagem.')
      canvas.width=1080
      canvas.height=1350
      await document.fonts.ready
      const title=gift?'Vi e pensei em você.':profile[0]
      const ink='#122338',paper='#fcf8ef',red='#bb3023'
      ctx.fillStyle=paper
      ctx.fillRect(0,0,1080,1350)
      ctx.fillStyle=ink
      ctx.fillRect(0,0,1080,478)
      ctx.textAlign='center'
      function text(line:string,y:number,color:string,font:string) {
        ctx!.fillStyle=color
        ctx!.font=font
        ctx!.fillText(line,540,y,880)
      }
      function rows(text:string,font:string,width:number){
        ctx!.font=font
        const result:string[]=[]
        let line=''
        for(const word of text.split(/\s+/)){
          if(line&&ctx!.measureText(line+' '+word).width>width){result.push(line);line=''}
          line+=(line?' ':'')+word
        }
        if(line)result.push(line)
        return result
      }
      text(gift?'★   PRA VOCÊ   ★':'★   MEU PERFIL   ★',115,'#f5bb54','800 38px system-ui')
      const head='900 92px Georgia'
      rows(title,head,850).forEach((line,index)=>text(line,277+index*103,paper,head))
      for(let size=55;size>=31;size-=2){
        const font='700 '+size+'px Georgia'
        const lines=rows(message,font,850)
        if(lines.length*size*1.25<=520||size===31){
          lines.forEach((line,i)=>text(line,770+(i-(lines.length-1)/2)*size*1.25,ink,font))
          break
        }
      }
      if(!gift&&winner)text('Minha escolha · '+winner.name,1080,red,'750 37px system-ui')
      else text('★   ★   ★',1080,red,'800 42px system-ui')
      text('Ô bicha!',1245,red,'900 84px Georgia')
      setPng(canvas.toDataURL('image/png'))
    } catch {
      setCardError('O cartão não carregou. Tente gerar de novo.')
    } finally {
      setCardBusy(false)
    }
  }
  function openCard() {
    setPng('')
    setCardError('')
    modal.current?.showModal()
    if(gift)setNote(note||profile[2])
    else void makeCard(profile[1])
  }

  const card= <dialog ref={modal} className="q-note" aria-labelledby="card-title">
    <form method="dialog"><h2 id="card-title">{gift?'Bilhete do presente':'Meu perfil'}</h2><button aria-label="Fechar cartão">×</button></form>
    {gift && !png && <div className="panel-body"><label htmlFor="gift-note">Deixe o bilhete com a sua cara.</label>
      <textarea id="gift-note" rows={5} maxLength={175} value={note} onChange={e=>setNote(e.target.value)} />
      <div className="q-note-hint"><span>Sem preço e sem link.</span><span>{note.length} / 175</span></div>
      <button type="button" className="button navy" disabled={cardBusy||!note.trim()} onClick={()=>void makeCard(note.trim())}>Gerar cartão</button>
    </div>}
    {cardBusy && <p role="status">Gerando cartão…</p>}
    {cardError && <p role="alert">{cardError}</p>}
    {png && <><img src={png} alt={gift?note:profile[1]} width={1080} height={1350}/>
      <div className="q-pair"><a className="button navy" href={png} download={gift?'bilhete-obicha.png':'perfil-obicha.png'}>Baixar cartão</a>
      {gift && <button className="text-link" onClick={()=>setPng('')}>Editar bilhete</button>}</div></>}
  </dialog>

  if(!flow) return <main className="wrap quiz-new q-entry">
    <div className="q-intro"><p className="kicker">★ Quiz da estampa</p><h1 ref={heading} tabIndex={-1}>Pra quem é a camiseta?</h1>
      <p>Cinco perguntas, um perfil e uma camiseta com a cara de quem vai vestir.</p></div>
    <div className="q-paths">
      <button onClick={()=>start('pessoal')}><Scene id={210} position={1}/><span><strong>É pra mim</strong><small>Quero descobrir qual é a minha.</small></span></button>
      <button onClick={()=>start('presente')}><Scene id={191} position={9}/><span><strong>É pra presente</strong><small>Quero acertar na peça e no bilhete.</small></span></button>
    </div>
    <div className="q-end"><a className="text-link" href="/#vitrine">Voltar à vitrine</a></div>
  </main>

  if(step===5 && winner && variant) return <main className="wrap quiz-new q-result">
    <div className="q-bar"><button onClick={back}>{gift?'Mudar modelo':'Mudar resposta'}</button><button onClick={()=>start(null)}>Refazer quiz</button></div>
    <div className="q-lead">
      <div className="q-bio"><p className="kicker">★ {gift?'O perfil de quem vai ganhar':'Seu perfil'}</p>
        <h1 ref={heading} tabIndex={-1}>{profile[0]}</h1><p>{profile[1]}</p></div>
      <a className="q-primary" href={productURL(winner,variant)}><img width={420} height={490} src={winner.scene||displayImage(variant.image||winner.image)} alt={winner.name}/></a>
      <div className="q-buy"><p className="kicker">{gift?'Nossa escolha pra presente':'A sua camiseta'}</p>
        <h2>{winner.name}</h2><p className="q-match">{choice?.[1]}</p>
        <div className="q-money"><strong>{currency(variant.price)}</strong><span>Até 6x sem juros</span></div>
        <div className="q-model"><label>Modelo <select value={effectiveModel} onChange={e=>{setModel(e.target.value);setOffset(0)}}>
          {modelOptions.map(type=><option key={type}>{type}</option>)}
        </select></label><a className="text-link" href={productURL(winner,variant)+'#medidas'}>Tabela de tamanhos</a></div>
        <div className="q-pair"><a className="button navy" href={productURL(winner,variant)}>Ver a peça</a><button className="button outline" onClick={openCard}>{gift?'Criar bilhete':'Ver meu cartão'}</button></div>
        {ranked.length>1 && <button className="text-link q-another" onClick={()=>setOffset((offset+1)%ranked.length)}>Outra estampa nesse estilo</button>}
      </div>
    </div>
    {alternatives.length>0 && <section className="q-also"><h2>Mais de {theme[0]}</h2><div className="product-grid"><CatalogCards products={alternatives}/></div></section>}
    <div className="q-end"><a className="text-link" href="/produtos">Ver o catálogo</a><button className="text-link" onClick={()=>start(null)}>Fazer o quiz de novo</button></div>
    {card}
  </main>

  const scene=scenes[step]
  const sceneCopy=scene ? [scene[2],scene[3],scene[4]] : null
  const last=step===4 && gift
  const themeStep=step===scenes.length
  const themes=gostos.map(([name,id,_p,_g,prefs],index)=>({name,id,index,available:prefs.some(pref=>byIds(pref[2]).length>0)}))
  if(step===5) return <main className="wrap quiz-new q-entry"><h1>Essa estampa saiu da vitrine.</h1><p>Você pode refazer o quiz com as peças disponíveis agora.</p><button type="button" className="text-link" onClick={()=>start(null)}>Refazer quiz</button></main>
  const title=sceneCopy?.[1] || (themeStep ? (gift?'O que faz os olhos da pessoa brilharem?':'O que te faz parar na vitrine?') : last ? 'Qual modelo cabe no seu bolso?' : theme?.[gift?3:2])
  return <main className="wrap quiz-new q-game">
    <div className="q-bar"><button onClick={back}>{step?'Voltar':'Trocar caminho'}</button><span>{gift?'Pra presente':'Pra mim'} · {Math.min(step+1,5)} de 5</span></div>
    <div className="q-progress" role="progressbar" aria-label="Perguntas" aria-valuenow={Math.min(step+1,5)} aria-valuemin={0} aria-valuemax={5}><i style={{width:Math.min(step+1,5)*20+'%'}}/></div>
    {themeStep ? <><div className="q-intro"><h1 ref={heading} tabIndex={-1}>{title}</h1><p>Escolha um tema pra estampa.</p></div>
      <div className="q-themes">{themes.filter(t=>t.available).map(t=><button key={t.id} onClick={()=>pick(t.index)}><Scene id={t.id}/><span>{t.name}</span></button>)}</div>
      {!themes.some(t=>t.available)&&<p>Veja as estampas disponíveis no <a href="/produtos" className="text-link">catálogo</a>.</p>}
    </> : <div className="q-round">
      <Scene id={scene?.[0] || (last?188:theme?.[1]) || 210} position={scene?.[1] ?? 24}/>
      <div className="q-dialogue"><p className="q-context">{sceneCopy?.[0] || (last?'Última escolha do presente':theme?.[0])}</p>
        <h1 ref={heading} tabIndex={-1}>{title}</h1>
        {sceneCopy?.[2] && <p className="q-prompt">{sceneCopy[2]}</p>}
        {last && <p className="q-prompt">Na dúvida, a camiseta de algodão é a clássica.</p>}
        <div className="q-answers">
          {last ? modelOptions.map((type,i)=>{
            const prices=[...new Set(matched.flatMap(p=>p.variants.filter(v=>v.type===type).map(v=>currency(v.price))))];
            return <button className="q-fit" key={type} onClick={()=>{setModel(type);pick(i)}}><strong>{type}</strong><span>{prices.length===1?prices[0]:'Veja valores'}</span></button>
          }) : (scene?.[5] || theme?.[4] || []).map((item,i)=>{
            if(!scene && (!Array.isArray(item[2]) || !byIds(item[2]).length))return null
            return <button className="q-option" key={item[0]} onClick={()=>pick(i)}><span>{item[0]}</span></button>
          })}
        </div>
      </div>
    </div>}
  </main>
}
