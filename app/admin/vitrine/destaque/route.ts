import { isAdmin } from '@/lib/admin-access'
import { redirect } from 'next/navigation'
export const dynamic='force-dynamic';
export async function GET(){
 if(!await isAdmin())redirect('/admin/login')
 return new Response(`<!doctype html>
<html lang="pt-BR">
<head>
 <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
 <meta name="robots" content="noindex,nofollow,noarchive"><meta name="theme-color" content="#122338">
 <meta name="referrer" content="no-referrer"><title>Gerenciar vitrine | Ô bicha!</title>
 <link rel="icon" type="image/png" href="/Logo_-_O_Bicha.png">
 <link rel="stylesheet" href="/obicha-ui/gestao-base.css"><link rel="stylesheet" href="/obicha-ui/gestao.css">
 <script defer src="/obicha-ui/spotlight-editor.js"></script><script defer src="/obicha-ui/gestao.js"></script>
</head>
<body>
 <header class="top"><div class="bound row">
 <a href="/" aria-label="Ô bicha! Início"><img src="/Logo_-_O_Bicha.png" width="90" height="54" alt="Ô bicha!"></a>
 <span class="private"><i data-icon="lock"></i> Painel administrativo</span>
 <a href="/admin/vitrine" class="link return">Voltar ao painel</a>
 </div></header>
 <main class="bound">
 <div class="headrow row"><div><h1>Gerenciar vitrine<span>.</span></h1>
 <p id="active" aria-live="polite">Carregando campanhas…</p></div>
 <div class="row shortcuts" hidden><button class="soft" id="list"><i data-icon="calendar"></i>Campanhas</button>
 <button class="navy" id="new"><i data-icon="plus"></i>Nova campanha</button></div></div>
 <div id="problem" role="alert" hidden></div>
 <div id="workspace" hidden>
 <div class="two">
 <section class="card editor" aria-label="Editar campanha">
 <nav class="tabs" aria-label="Editar por seção">
  <button data-tab="banner" aria-pressed="true"><i data-icon="photo"></i>Banner</button>
  <button data-tab="items" aria-pressed="false"><i data-icon="shirt"></i>Camisetas</button>
  <button data-tab="dates" aria-pressed="false"><i data-icon="calendar"></i>Agenda</button>
 </nav>
 <div id="banner" class="fields">
 <label>Coleção em destaque<select id="collection"></select></label>
 <div class="field"><strong>Imagem do banner</strong>
 <div class="photo-row row"><img id="thumb" alt="Imagem escolhida">
 <div><div class="row photo-actions"><button id="scene" class="small">Escolher cena</button><button id="send" class="small"><i data-icon="upload"></i>Enviar foto</button></div>
 <p class="hint">JPG, PNG ou WebP até 4 MB</p></div></div>
 <input type="file" hidden id="upload" accept="image/png,image/webp,image/jpeg">
 <label class="check"><input type="checkbox" id="full"> Usar banner pronto, sem texto por cima</label>
 <details id="position"><summary>Ajustar enquadramento</summary><div class="adjust">
 <label>Horizontal<input type="range" id="x" min="0" max="100"></label>
 <label>Vertical<input type="range" id="y" min="0" max="100"></label></div>
 <p class="hint">Confira o corte na prévia de cada tela.</p></details></div>
 <label><span id="titlelabel">Título</span><textarea id="title" maxlength="50" rows="2" spellcheck="true"></textarea></label>
 <label id="phraselabel">Frase de apoio <em>Opcional</em><textarea rows="2" maxlength="90" id="phrase" placeholder="Uma frase curta para a campanha"></textarea></label>
 <label><span id="buttonlabel">Texto do botão</span><input id="button" maxlength="29" type="text"></label>
 <p class="hint" id="destination"></p>
 </div>
 <div class="fields" id="items" hidden>
 <h2>Primeira fileira</h2><p class="explain">Escolha e ordene as quatro camisetas da página inicial. Você pode misturar coleções.</p>
 <div id="slots"></div>
 <button id="suggest" class="soft"></button>
 </div>
 <div class="fields" id="dates" hidden>
 <h2>Quando exibir?</h2><p class="explain">Horário de Brasília. O destaque muda automaticamente na hora marcada.</p>
 <label class="radio"><input name="when" type="radio" id="always"><span>Usar como padrão<small>Fica na vitrine quando não há campanha agendada.</small></span></label>
 <label class="radio"><input name="when" type="radio" id="period"><span>Agendar um período<small>Ao terminar, a vitrine volta ao destaque padrão.</small></span></label>
 <div id="periodbox" hidden><label>Início<input id="start" type="datetime-local" max="2099-12-31T23:59"></label>
 <label>Fim<input id="end" type="datetime-local" max="2099-12-31T23:59"></label>
 <p class="hint" id="datehint"></p></div>
 <div class="agenda"><h3>Na agenda</h3><div id="upcoming"></div></div>
 </div>
 </section>
 <aside><section id="visual" class="card" aria-label="Prévia da campanha">
 <div class="previewbar row"><h2>Prévia</h2>
 <div class="switch row"><button data-device="pc" aria-pressed="true"><i data-icon="pc"></i>Computador</button>
 <button data-device="mobile" aria-pressed="false"><i data-icon="phone"></i>Celular</button></div>
 <button class="enlarge" data-expand aria-label="Ampliar prévia" title="Ampliar prévia"><i data-icon="expand"></i></button></div>
 <div class="stage"><div id="screen"><iframe id="frame" title="Resultado na vitrine" src="/?preview=1&amp;rascunho=1" loading="eager" tabindex="-1" inert></iframe></div></div>
 <div class="caption row"><span id="description"></span><button id="test" data-expand class="link">Testar navegação</button></div>
 </section>
 <div class="explain note"><i data-icon="lock"></i><span>Use a prévia para conferir o resultado. Salvar rascunho guarda a edição. Publicar coloca a campanha no site.</span></div>
 </aside></div>
 </div></main>
 <div class="savebar" hidden><div class="bound row">
  <div class="saveinfo"><strong id="editing"></strong><span id="status" role="status" aria-live="polite"></span></div>
  <button class="small mobile-view" data-expand>Prévia</button>
  <button class="soft" id="save">Salvar rascunho</button><button class="apply" id="apply">Publicar na loja</button>
 </div></div>
 <dialog id="sheet" aria-labelledby="dialog-title"></dialog>
 <dialog id="large" aria-label="Testar prévia">
  <div class="previewbar row"><h2>Prévia</h2><div class="row switch">
  <button data-device="pc" aria-pressed="true"><i data-icon="pc"></i>Computador</button>
  <button data-device="mobile" aria-pressed="false"><i data-icon="phone"></i>Celular</button></div>
  <button class="enlarge" data-close-view aria-label="Fechar prévia"><i data-icon="close"></i></button>
  </div><div class="stage"><div id="bigscreen"></div></div></dialog>
 <div id="feedback" role="status" aria-live="polite" hidden></div>
</body></html>`,{headers:{'cache-control':'private, no-store','x-robots-tag':'noindex, nofollow','content-type':'text/html; charset=utf-8'}})
}
