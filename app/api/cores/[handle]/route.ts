import {readColors} from '@/lib/storefront/reserva-colors'

export async function GET(_:Request,{params}:{params:Promise<{handle:string}>}) {
  const {handle}=await params
  if(!/^[a-z0-9-]{1,200}$/.test(handle)) return Response.json([],{status:400})
  try {
    const res=await fetch('https://lojareservaink.obicha.com.br/obichacamisetas/product/'+handle,{
      redirect:'error',signal:AbortSignal.timeout(12000),cache:'no-store'
    })
    if(res.ok){
      const colors=readColors(await res.text())
      if(colors.length) return Response.json(colors,{headers:{'Cache-Control':'public, max-age=300, s-maxage=3600, stale-while-revalidate=600'}})
    }
  } catch {}
  return Response.json([],{headers:{'Cache-Control':'no-store'}})
}
