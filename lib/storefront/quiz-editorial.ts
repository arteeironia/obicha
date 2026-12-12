export type Situação = [foto:number, posição:number, contexto:string, pergunta:string, instrução:string, opções:[resposta:string, perfil:number, apoio:number][]]
export type Preferência = [resposta:string, explicação:string, estampas:number[]]
// Os índices são os mesmos nas situações, nos perfis e nas afinidades.
// Perfil, descrição, bilhete sugerido e estampas favoritas dentro do tema escolhido.
export const perfis: [nome:string, descrição:string, bilhete:string, estampas:number[]][] = [
 ['Deboche de estimação','Lê o grupo em silêncio por 40 minutos. Aí solta uma frase de cinco palavras que vira o nome do grupo.','Vi essa e ouvi seu comentário antes mesmo de comprar. Que bom que eu nunca preciso explicar a piada pra você.',[173,123,12,101,109,205,168,142,194,192,222,128,136,212,146]],
 ['Arquivo vivo do rolê','Lembra a música, a roupa e quem beijou quem em 2009. E tem a foto numa pasta chamada “Diversos”.','Pra quem guarda as melhores histórias e as piores fotos. Te amo. Apaga as de 2009.',[169,122,105,128,132,111,135,206,107,156,178,167,209,10,185,193,227]],
 ['Atração principal','Jura que só vai acompanhar o refrão. Três minutos depois, já escalou duas pessoas pro balé e pediu pro garçom apagar a luz.','A camiseta é por minha conta. O show, como sempre, é com você. Quero lugar na primeira fila.',[175,125,106,133,126,112,134,108,162,115,150,213,155,184,190,224]],
 ['Patrimônio afetivo do grupo','Percebe até o ponto final estranho num “tô bem”. Dez minutos depois, aparece na portaria com o lanche de sempre.','Por todas as vezes que você entendeu meu “tô bem” antes de mim. Dessa vez, o abraço vai embrulhado.',[173,122,105,131,130,102,136,119,164,191,179,147,214,207,140,188,193,223]],
 ['Perigo em horário comercial','Sai pra comprar pão e volta com um encontro marcado pra sábado. O pão ficou no balcão.','Se alguém perguntar onde você comprou, já tem assunto. Como se você precisasse de ajuda pra isso.',[175,123,106,128,126,111,134,205,117,146,148,212,211,153,194,190,225]],
 ['A voz da mesa','Quando alguém diz “era só uma piada”, pede pra explicar. Bem devagar. Até a graça ir embora sozinha.','Adoro quando você fala o que a mesa inteira estava pensando. Inclusive quando a mesa é a da nossa família.',[169,125,12,131,132,101,135,109,121,1,181,147,210,141,189,192,221]]
];
export const pessoal: Situação[] = [
 [175,22,'A amiga que jurou que nunca mais voltava com o ex manda no grupo…','“Voltei com ele.”','O que você responde?',[
  ['“Apago o textão que te mandei ontem ou você já leu?”',0,1],
  ['“Tá feliz mesmo? Me liga.”',3,5],
  ['“Peraí que vou desarquivar a figurinha de vocês.”',1,2],
  ['“Então devolve o contato do amigo dele.”',4,0]]],
 [135,53,'Vocês combinaram de tomar uma e ir embora cedo.','Deu meia-noite. Cadê você?','',[
  ['No karaokê, brigando pela segunda voz de Evidências.',2,1],
  ['Na outra mesa. Fui pedir gelo e o moço sorriu.',4,2],
  ['Puxando uma cadeira pra quem chegou sem conhecer ninguém.',3,4],
  ['Perguntando pro engraçadinho qual foi a graça da piada.',5,0]]],
 [126,25,'Domingo. Almoço em família. Uma tia olha pra sua camiseta.','“Você vai sair assim?”','Qual resposta já tá na ponta da língua?',[
  ['“Vou, tia. Se quiser, tem no seu tamanho.”',0,4],
  ['“Pior era a franja que a senhora fez em mim em 98.”',1,0],
  ['“Só um minuto. Ainda falta o brinco.”',2,4],
  ['“Vou. Agora me conta por que isso te incomoda tanto.”',5,3]]]
];
export const presente: Situação[] = [
 [195,24,'Pensa em quem vai abrir o pacote.','O que essa pessoa manda no grupo?','',[
  ['Um meme que me faz rir no pior momento possível.',0,2],
  ['Uma foto de dez anos atrás que eu jurava ter apagado.',1,0],
  ['“Chegou bem? Me avisa quando entrar em casa.”',3,5],
  ['Um print com a pergunta “isso aqui é flerte, né?”',4,1],
  ['Um áudio cantando, com direito a segunda voz.',2,4],
  ['O link de uma causa e um “bora fazer alguma coisa?”',5,3]]],
 [212,25,'Agora imagina a turma toda reunida.','Em qual cena você reconhece a pessoa?','',[
  ['Pega o microfone antes de alguém ligar o karaokê.',2,1],
  ['Junta duas cadeiras pra ouvir meu drama com calma.',3,0],
  ['Faz a mesa inteira rir só levantando uma sobrancelha.',0,4],
  ['Não deixa passar um comentário preconceituoso.',5,3],
  ['Já sabe o nome e o signo de quem acabou de chegar.',4,2],
  ['Conta a história com data, trilha sonora e testemunhas.',1,5]]]
];
// Tema, foto, perguntas para cada percurso e seleções editoriais por preferência.
export const gostos: [nome:string, foto:number, pergunta:string, perguntaPresente:string, opções:Preferência[]][] = [
 ['Frases e deboche',173,'Qual é o seu tipo de veneno?','Qual é o humor dessa pessoa?',[
  ['Uma alfinetada que parece elogio.','Uma sigla com cara de palavrão e uma explicação perfeitamente inocente.',[123,122,125]],
  ['Paciência esgotada. Pode ter palavrão.','A frase começa comportada e termina do jeito que a gente fala de verdade.',[173,169,175]],
  ['Preguiça de gente, com muito carinho.','Humor de quem já está contando os minutos pra voltar pro sofá.',[12,105,106]]]],
 ['Música e divas',128,'Quem entra na sua playlist sem pedir licença?','O que essa pessoa cantaria sem olhar a letra?',[
  ['Madonna, Britney e Beyoncé.','Pop pra quem sabe até o passo que vem antes do refrão.',[128,133,131]],
  ['Freddie, Prince e Amy Winehouse.','Um ícone da música em versão ilustrada, com figurino que entrega a referência.',[132,126,130]],
  ['Qualquer coisa que dê pra dublar de peruca.','A turma dos desenhos dos anos 80 ganhou salto, maquiagem e nome de drag.',[111,112,101,102,217,219]]]],
 ['Cinema, TV e games',205,'Qual sessão você quer rever?','O que essa pessoa revê como se fosse a primeira vez?',[
  ['Séries que viraram companhia de jantar.','Pra quem reconhece o elenco antes de ler o nome da série.',[136,135,134]],
  ['Vilãs, filmes cult e clássicos de locadora.','Um aceno a quem ainda lembra em que corredor da locadora ficava o filme favorito.',[109,205,206,108,110,119]],
  ['Fliperama, videogame e fatality.','Nostalgia dos jogos com uma boa dose de cultura queer.',[162,164,163,117,107,121,158,160]]]],
 ['Orgulho e resistência',147,'O que você quer levar no peito?','Qual dessas mensagens tem mais a ver com a pessoa?',[
  ['O direito de amar e aparecer.','Uma celebração do orgulho LGBTQIA+ e da liberdade de amar.',[191,1,146,115,143,156,199,200,203]],
  ['A beleza e a força da cultura negra.','Um retrato que dá destaque à beleza e ao protagonismo negro.',[150,148,149,178,179,180,181,182,151]],
  ['Uma cutucada em quem acha que o mundo já evoluiu demais.','Uma estampa pra puxar conversa sobre o que ainda precisa mudar.',[147,167,168]]]],
 ['Ursos e sereios',210,'Qual é o seu tipo de encanto?','Que tipo de ilustração combina com a pessoa?',[
  ['Sereios de férias, com sol e paquera.','O clima de férias dos Sereios, com um flerte pra levar até em dia útil.',[210,212,213,209,214,215]],
  ['Romance entre dois sereios.','Dois sereios dividem a cena e deixam o romance à vista.',[207,211]],
  ['Ursos em releituras de obras de arte.','Um clássico do museu reinterpretado com corpos da cultura bear.',[142,10,140,141,153,154,155]]]],
 ['Arte e fantasia',188,'Em qual dessas exposições você entraria?','Qual dessas artes a pessoa penduraria na sala?',[
  ['Frida de todos os jeitos.','Uma releitura de Frida Kahlo pra quem bate o olho e reconhece a artista.',[188,194,185,184,187,186,189]],
  ['Catrinas, flores e caveiras.','A figura da Catrina em uma composição de flores, cor e irreverência.',[192,193,190]],
  ['O País das Maravilhas, pelo lado mais estranho.','Uma visita ao País das Maravilhas pela parte mais curiosa da história.',[227,222,224,223,220,225,226,228,221]]]]
];

