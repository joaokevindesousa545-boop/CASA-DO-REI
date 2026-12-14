// Casa do Rei: navegação por hash (#inicio, #programacoes, #estudos, #estudo/<id>, #financas, #perfil)
const app = document.getElementById('app');
const nav = document.getElementById('nav');
const navTitulo = document.getElementById('navTitulo');
let igreja = null;

const I = {
  cal: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15.5" rx="3.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  livro: '<svg viewBox="0 0 24 24"><path d="M12 6.5C10.3 5.2 7.9 4.5 4 4.5v14c3.9 0 6.3.7 8 2 1.7-1.3 4.1-2 8-2v-14c-3.9 0-6.3.7-8 2zM12 6.5v14"/></svg>',
  chev: '<svg class="chev" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
  pino: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  rota: '<svg viewBox="0 0 24 24"><path d="M3 11l18-8-8 18-2-8z"/></svg>',
  insta: '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/></svg>',
  fogo: '<svg viewBox="0 0 24 24"><path d="M12 21c-3.9 0-7-2.8-7-6.6 0-4.4 4.2-6.4 4.9-11.4 2.7 1.6 4.3 4.4 4.3 7 1-.6 1.7-1.7 1.9-3 1.9 1.7 2.9 4.4 2.9 7.2C19 18.1 15.9 21 12 21z"/></svg>',
  cartao: '<svg viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="M3 10h18M7 14.5h3.5"/></svg>',
  pessoa: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c1.3-3.6 4.2-5.5 7.5-5.5s6.2 1.9 7.5 5.5"/></svg>'
};

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

async function dados() {
  if (!igreja) igreja = await (await fetch('dados/igreja.json', { cache: 'no-cache' })).json();
  return igreja;
}

const telas = {
  inicio: () => ({
    html: `<div class="blocos">
      <a class="bloco bloco-azul" href="#programacoes">
        <span class="bloco-ico">${I.cal}</span>
        <span class="bloco-nome">Programações</span>
      </a>
      <a class="bloco bloco-ouro" href="#estudos">
        <span class="bloco-ico">${I.livro}</span>
        <span class="bloco-nome">Estudos</span>
      </a>
    </div>`
  }),

  programacoes: async () => {
    const d = await dados();
    const linhas = lista => lista.map(c => `
      <div class="linha">
        <div class="linha-txt"><div class="linha-tit">${esc(c.dia)}</div><div class="linha-sub">${esc(c.nome)}</div></div>
        <div class="linha-dir hora">${esc(c.hora)}</div>
      </div>`).join('');
    let html = `<div class="grupo-rotulo">Cultos semanais</div><div class="lista sem-ico">${linhas(d.cultos)}</div>`;
    if (d.eventos && d.eventos.length)
      html += `<div class="grupo-rotulo">Eventos</div><div class="lista sem-ico">${linhas(d.eventos)}</div>`;
    return { titulo: 'Programações', voltar: '#inicio', html };
  },

  estudos: () => ({
    titulo: 'Estudos', voltar: '#inicio',
    html: `<div class="lista" style="margin-top:8px">${ESTUDOS.map(e => `
      <a class="linha" href="#estudo/${e.id}">
        <span class="linha-ico">${I[e.icone] || I.livro}</span>
        <div class="linha-txt"><div class="linha-tit">${esc(e.titulo)}</div><div class="linha-sub">${esc(e.resumo)}</div></div>
        ${I.chev}
      </a>`).join('')}</div>`
  }),

  estudo: id => {
    const e = ESTUDOS.find(x => x.id === id);
    return { titulo: e ? e.tituloCurto : 'Estudo', voltar: '#estudos',
      html: e ? `<article class="leitura">${e.conteudo}</article>` : vazio(I.livro, 'Estudo não encontrado') };
  },

  financas: () => ({ html: `<h1 class="titulo-grande">Finanças</h1>${vazio(I.cartao, 'Em breve')}` }),

  perfil: async () => {
    const d = await dados();
    return { html: `<h1 class="titulo-grande">Perfil</h1>
      <div class="grupo-rotulo">Localização</div>
      <div class="lista">
        <a class="linha" href="${esc(d.mapa)}" target="_blank" rel="noopener">
          <span class="linha-ico">${I.pino}</span>
          <div class="linha-txt"><div class="linha-tit">${esc(d.endereco)}</div></div>
          ${I.chev}
        </a>
      </div>
      <div class="acoes">
        <a class="acao principal" href="${esc(d.mapa)}" target="_blank" rel="noopener" aria-label="Como chegar">${I.rota}</a>
        <a class="acao" href="${esc(d.instagram)}" target="_blank" rel="noopener" aria-label="Instagram">${I.insta}</a>
      </div>` };
  }
};

function vazio(ico, texto) { return `<div class="vazio">${ico}<p>${texto}</p></div>`; }

async function rotear() {
  const [aba, param] = (location.hash.slice(1) || 'inicio').split('/');
  const fn = telas[aba] || telas.inicio;
  const t = await fn(param);
  app.innerHTML = t.html;
  const temNav = !!t.titulo;
  nav.hidden = !temNav;
  document.body.classList.toggle('com-nav', temNav);
  navTitulo.textContent = t.titulo || '';
  nav.dataset.voltar = t.voltar || '#inicio';
  const raiz = ['financas', 'perfil'].includes(aba) ? aba : 'inicio';
  document.querySelectorAll('.tabbar a').forEach(a => a.classList.toggle('ativo', a.dataset.aba === raiz));
  window.scrollTo(0, 0);
}

document.getElementById('voltar').addEventListener('click', () => { location.hash = nav.dataset.voltar; });
window.addEventListener('hashchange', rotear);
rotear();
