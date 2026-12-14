// Casa do Rei: navegação simples por abas (#inicio, #financas, #perfil, #estudo/<id>)
const app = document.getElementById('app');
const voltar = document.getElementById('voltar');
let igreja = null;

async function carregarIgreja() {
  if (igreja) return igreja;
  const r = await fetch('dados/igreja.json', { cache: 'no-cache' });
  igreja = await r.json();
  return igreja;
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

async function telaInicio() {
  const d = await carregarIgreja();
  const cultos = d.cultos.map(c => `
    <div class="culto">
      <div class="culto-hora">${esc(c.hora)}</div>
      <div><div class="culto-dia">${esc(c.dia)}</div><div class="culto-nome">${esc(c.nome || '')}</div></div>
    </div>`).join('');
  const estudos = ESTUDOS.map(e => `
    <a class="estudo-item" href="#estudo/${e.id}">
      <div class="selo">${e.icone}</div>
      <div><h3>${esc(e.titulo)}</h3><p>${esc(e.resumo)}</p></div>
      <span class="seta">&#8250;</span>
    </a>`).join('');
  return `
    <section class="capa">
      <img src="img/logo.png" alt="Logo da Assembleia de Deus Casa do Rei">
      <h1>${esc(d.nome)}</h1>
      <p>${esc(d.lema)}</p>
    </section>

    <h2 class="secao-titulo">Nossos cultos</h2>
    <div class="cartao">${cultos}</div>

    <h2 class="secao-titulo">Onde estamos</h2>
    <div class="cartao">
      <div class="endereco"><span class="ico">📍</span><div>${esc(d.endereco)}</div></div>
      <div class="botoes">
        <a class="btn btn-ouro" href="${esc(d.mapa)}" target="_blank" rel="noopener">Como chegar</a>
        <a class="btn btn-azul" href="${esc(d.instagram)}" target="_blank" rel="noopener">Instagram</a>
      </div>
    </div>

    <h2 class="secao-titulo">Estudos</h2>
    ${estudos}`;
}

function telaEstudo(id) {
  const e = ESTUDOS.find(x => x.id === id);
  if (!e) return telaVazia('📖', 'Estudo não encontrado', 'Volte para o início e escolha outro estudo.');
  return `<article class="leitura">${e.conteudo}</article>`;
}

function telaVazia(ico, titulo, texto) {
  return `<div class="cartao vazio"><div class="ico">${ico}</div><h2>${titulo}</h2><p>${texto}</p></div>`;
}

async function rotear() {
  const hash = location.hash.replace('#', '') || 'inicio';
  const [aba, param] = hash.split('/');
  let html;
  if (aba === 'estudo') html = telaEstudo(param);
  else if (aba === 'financas') html = telaVazia('💰', 'Finanças', 'Em breve: dízimos, ofertas e prestação de contas.');
  else if (aba === 'perfil') html = telaVazia('👤', 'Perfil', 'Em breve: seu perfil de membro.');
  else html = await telaInicio();
  app.innerHTML = html;
  const abaMenu = aba === 'estudo' ? 'inicio' : aba;
  document.querySelectorAll('.menu a').forEach(a => a.classList.toggle('ativo', a.dataset.aba === abaMenu));
  voltar.hidden = aba !== 'estudo';
  window.scrollTo(0, 0);
}

voltar.addEventListener('click', () => { location.hash = '#inicio'; });
window.addEventListener('hashchange', rotear);
rotear();
