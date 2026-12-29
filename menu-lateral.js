(function () {
  const CHAVE_MENU_BASE = 'minhas_financas_menu_aberto';
  const PAGINA_CONFIGURACAO = 'configuracao.html';

  function obterChavePorConta(chaveBase) {
    try {
      const ativa = JSON.parse(localStorage.getItem('minhas_financas_conta_ativa_v1') || 'null');
      const idConta = ativa && ativa.accountId ? String(ativa.accountId) : 'conta_padrao';
      return chaveBase + '__' + idConta;
    } catch (e) {
      return chaveBase + '__conta_padrao';
    }
  }

  const itensMenu = [
    {
      pagina: 'painel.html',
      titulo: 'Home',
      svg: '<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M6 16.5L18 7L30 16.5V28C30 29.1046 29.1046 30 28 30H21.5V21.5H14.5V30H8C6.89543 30 6 29.1046 6 28V16.5Z" fill="#1e293b" stroke="#c084fc" stroke-width="1.8" stroke-linejoin="round"/><path d="M14.5 30V21.5H21.5V30" stroke="#e9d5ff" stroke-width="1.6" stroke-linejoin="round"/></svg>'
    },
    {
      pagina: 'emprestimo.html',
      titulo: 'Empréstimo',
      svg: '<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M8 6C8 4.89543 8.89543 4 10 4H21L25 8V26C25 27.1046 24.1046 28 23 28H10C8.89543 28 8 27.1046 8 26V6Z" fill="#1e293b" stroke="#c4b5fd" stroke-width="1.8"/><path d="M21 4V8H25" stroke="#c4b5fd" stroke-width="1.8" stroke-linejoin="round"/><circle cx="13.2" cy="12.5" r="1.6" stroke="#38bdf8" stroke-width="1.5"/><circle cx="18.2" cy="16.8" r="1.6" stroke="#38bdf8" stroke-width="1.5"/><path d="M12.5 17.8L19 11.5" stroke="#38bdf8" stroke-width="1.6" stroke-linecap="round"/><path d="M24.5 16.5C24.5 15.2 25.5 14.5 26.8 14.5H28.8C30.1 14.5 31.1 15.2 31.1 16.5C31.1 17.5 30.3 18.2 29.3 18.5L26.3 19.3C25.2 19.6 24.2 20.4 24.2 21.8V28.5C24.2 30.2 25.5 31.5 27.2 31.5H31.4C33.1 31.5 34.4 30.2 34.4 28.5V21.8C34.4 20.4 33.4 19.6 32.3 19.3L29.3 18.5" fill="#0ea5e9" stroke="#e0f2fe" stroke-width="1.5" stroke-linejoin="round"/><path d="M29.3 21.8V28.2M31.2 23.4C31.2 22.5 30.3 22 29.3 22C28.2 22 27.5 22.6 27.5 23.4C27.5 24.3 28.4 24.7 29.3 25C30.3 25.3 31.2 25.7 31.2 26.7C31.2 27.6 30.3 28.1 29.3 28.1C28.1 28.1 27.4 27.5 27.4 26.6" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/></svg>'
    },
    {
      pagina: 'lancamentos.html',
      titulo: 'Cartão de Crédito',
      svg: '<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="9" y="12" width="22" height="15" rx="3" fill="#1e3a8a" stroke="#93c5fd" stroke-width="1.8"/><path d="M9 16.5H31" stroke="#60a5fa" stroke-width="2.4"/><path d="M12.5 21.5H18.5M12.5 24.2H16.5" stroke="#e0f2fe" stroke-width="1.6" stroke-linecap="round"/><rect x="24" y="21" width="4" height="3" rx="0.8" stroke="#bfdbfe" stroke-width="1.4"/><circle cx="11.5" cy="11.5" r="6.5" fill="#0ea5e9" stroke="#0f0c1a" stroke-width="2"/><path d="M11.5 7.5V15.5M13.6 9.6C13.6 8.8 12.7 8.3 11.5 8.3C10.3 8.3 9.5 8.9 9.5 9.8C9.5 10.8 10.5 11.2 11.5 11.5C12.6 11.8 13.6 12.3 13.6 13.3C13.6 14.3 12.7 14.8 11.5 14.8C10.2 14.8 9.4 14.1 9.4 13.2" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/></svg>'
    },
    {
      pagina: 'aplicacoes.html',
      titulo: 'Aplicação e Rendimento',
      svg: '<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="7" y="22" width="4" height="9" rx="1" fill="#1e293b" stroke="#94a3b8" stroke-width="1.4"/><rect x="13.5" y="17" width="4" height="14" rx="1" fill="#1e293b" stroke="#94a3b8" stroke-width="1.4"/><rect x="20" y="19" width="4" height="12" rx="1" fill="#1e293b" stroke="#94a3b8" stroke-width="1.4"/><rect x="26.5" y="13" width="4" height="18" rx="1" fill="#1e293b" stroke="#94a3b8" stroke-width="1.4"/><path d="M6.5 19.5L14.5 12.5L20.5 17.5L31 7.5M31 7.5H24.5M31 7.5V14" stroke="#14b8a6" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="11" cy="9.5" r="5.5" fill="#0d9488" stroke="#0f0c1a" stroke-width="1.8"/><path d="M11 6.4V12.6M12.7 8C12.7 7.4 12 7 11 7C10.1 7 9.5 7.5 9.5 8.2C9.5 9 10.3 9.3 11 9.5C11.9 9.8 12.7 10.2 12.7 11C12.7 11.8 12 12.2 11 12.2C10 12.2 9.4 11.7 9.4 11" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round"/></svg>'
    },
    {
      pagina: 'banco.html',
      titulo: 'Banco',
      svg: '<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M5 14L18 6.5L31 14H5Z" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.6" stroke-linejoin="round"/><circle cx="18" cy="11.3" r="2" fill="#14b8a6"/><rect x="8.5" y="16" width="3.5" height="11" rx="0.8" fill="#14b8a6"/><rect x="16.25" y="16" width="3.5" height="11" rx="0.8" fill="#14b8a6"/><rect x="24" y="16" width="3.5" height="11" rx="0.8" fill="#14b8a6"/><rect x="6" y="27.5" width="24" height="3.2" rx="1" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.5"/></svg>'
    }
  ];

  const itemEngrenagem = {
    pagina: PAGINA_CONFIGURACAO,
    titulo: 'CONFIGURAÇÃO',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>'
  };

  function criarLinkItem(item, caminhoAtual, classeExtra) {
    const li = document.createElement('li');
    if (classeExtra) li.className = classeExtra;

    const a = document.createElement('a');
    a.href = item.pagina;
    a.className = 'menu-item-link' + (caminhoAtual === item.pagina.toLowerCase() ? ' ativo' : '');
    a.title = item.titulo;
    a.setAttribute('aria-label', item.titulo);
    a.innerHTML = '<span class="menu-icone">' + item.svg + '</span><span class="menu-texto">' + item.titulo + '</span>';
    li.appendChild(a);
    return li;
  }

  function montarMenuLateral() {
    if (document.getElementById('menu-lateral-app')) return;

    const chaveMenu = obterChavePorConta(CHAVE_MENU_BASE);
    const caminhoAtual = (window.location.pathname.split('/').pop() || 'painel.html').toLowerCase();
    const estadoAberto = localStorage.getItem(chaveMenu) === 'true';

    document.body.classList.add('layout-com-menu');
    if (estadoAberto) {
      document.body.classList.add('menu-esta-aberta');
    }

    const nav = document.createElement('nav');
    nav.id = 'menu-lateral-app';
    nav.className = 'menu-lateral' + (estadoAberto ? ' aberta' : '');
    nav.setAttribute('aria-label', 'Navegação principal');

    const topo = document.createElement('div');
    topo.className = 'menu-topo';
    topo.innerHTML = '<button type="button" id="btn-tres-tracinhos" class="btn-tres-tracinhos" title="Abrir ou fechar menu" aria-label="Abrir ou fechar menu">☰</button><span class="menu-marca">Áreas</span>';

    const ul = document.createElement('ul');
    ul.className = 'menu-lista';

    itensMenu.forEach(function (item) {
      ul.appendChild(criarLinkItem(item, caminhoAtual));
    });

    ul.appendChild(criarLinkItem(itemEngrenagem, caminhoAtual, 'menu-item-rodape'));

    nav.appendChild(topo);
    nav.appendChild(ul);
    document.body.prepend(nav);

    const btnTracinhos = document.getElementById('btn-tres-tracinhos');
    if (btnTracinhos) {
      btnTracinhos.addEventListener('click', function () {
        const vaiAbrir = !nav.classList.contains('aberta');
        nav.classList.toggle('aberta', vaiAbrir);
        document.body.classList.toggle('menu-esta-aberta', vaiAbrir);
        localStorage.setItem(chaveMenu, String(vaiAbrir));
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', montarMenuLateral);
  } else {
    montarMenuLateral();
  }
})();