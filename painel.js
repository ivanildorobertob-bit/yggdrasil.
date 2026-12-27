(function () {
  const tituloBoasVindas = document.getElementById('titulo-boas-vindas');
  const imgPerfil = document.getElementById('foto-perfil-img');
  const iniciaisEl = document.getElementById('avatar-iniciais');
  const cardCredito = document.getElementById('card-credito');
  const cardAplicacao = document.getElementById('card-aplicacao');
  const btnSair = document.getElementById('btn-sair');

  function lerJsonSeguro(chave) {
    try {
      const raw = localStorage.getItem(chave);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function gerarIniciais(nome) {
    const limpo = String(nome || '').trim();
    if (!limpo) return 'US';
    const partes = limpo.split(/\s+/).filter(Boolean);
    if (partes.length === 1) {
      return partes[0].slice(0, 2).toUpperCase();
    }
    return `${partes[0][0] || ''}${partes[partes.length - 1][0] || ''}`.toUpperCase();
  }

  function extrairNomeEFoto(fonte) {
    if (!fonte) return { nome: '', foto: '' };
    if (typeof fonte === 'string') {
      const parseado = lerJsonSeguro(fonte);
      if (parseado && typeof parseado === 'object') {
        return extrairNomeEFoto(parseado);
      }
      return { nome: fonte.trim(), foto: '' };
    }
    if (typeof fonte === 'object') {
      const usuarioObj =
        fonte.usuario || fonte.user || fonte.perfil || fonte.conta || fonte;
      const nome = String(
        usuarioObj.nome ||
          usuarioObj.name ||
          usuarioObj.usuario ||
          usuarioObj.username ||
          usuarioObj.apelido ||
          fonte.nome ||
          fonte.name ||
          fonte.usuario ||
          ''
      ).trim();
      const foto = String(
        usuarioObj.foto ||
          usuarioObj.fotoPerfil ||
          usuarioObj.avatar ||
          usuarioObj.imagem ||
          usuarioObj.photoURL ||
          fonte.foto ||
          fonte.fotoPerfil ||
          fonte.avatar ||
          fonte.imagem ||
          ''
      ).trim();
      return { nome, foto };
    }
    return { nome: '', foto: '' };
  }

  function mostrarIniciais(iniciais) {
    if (iniciaisEl) {
      iniciaisEl.textContent = iniciais;
      iniciaisEl.style.display = 'flex';
    }
    if (imgPerfil) {
      imgPerfil.style.display = 'none';
    }
  }

  function mostrarFoto(urlFoto, iniciaisFallback) {
    if (!imgPerfil || !urlFoto) {
      mostrarIniciais(iniciaisFallback);
      return;
    }

    imgPerfil.onload = function () {
      if (imgPerfil.naturalWidth > 0) {
        imgPerfil.style.display = 'block';
        if (iniciaisEl) iniciaisEl.style.display = 'none';
      } else {
        mostrarIniciais(iniciaisFallback);
      }
    };

    imgPerfil.onerror = function () {
      mostrarIniciais(iniciaisFallback);
    };

    imgPerfil.src = urlFoto;
  }

  async function obterDadosContaAtiva() {
    if (window.ArmazenamentoConta) {
      try {
        if (typeof window.ArmazenamentoConta.iniciarFirebase === 'function') {
          await window.ArmazenamentoConta.iniciarFirebase();
        }
        if (typeof window.ArmazenamentoConta.obterContaAtiva === 'function') {
          const ativa = await window.ArmazenamentoConta.obterContaAtiva();
          const extraido = extrairNomeEFoto(ativa);
          if (extraido.nome || extraido.foto) return extraido;
        }
      } catch (e) {
        console.warn('[Painel] Falha ao ler conta ativa via ArmazenamentoConta:', e);
      }
    }

    const chavesCandidatas = [
      'minhas_financas_conta_ativa_v1',
      'yggdrasil_conta_ativa',
      'contaAtiva',
      'usuario_logado'
    ];

    for (const chave of chavesCandidatas) {
      const valor = localStorage.getItem(chave);
      if (!valor) continue;
      const extraido = extrairNomeEFoto(valor);
      if (extraido.nome || extraido.foto) return extraido;
    }

    return { nome: 'Usuário', foto: '' };
  }

  async function atualizarPerfilPainel() {
    const dados = await obterDadosContaAtiva();
    const nomeFinal = dados.nome || 'Usuário';
    const iniciais = gerarIniciais(nomeFinal);

    if (tituloBoasVindas) {
      tituloBoasVindas.textContent = `Olá, ${nomeFinal}`;
    }

    if (dados.foto) {
      mostrarFoto(dados.foto, iniciais);
    } else {
      mostrarIniciais(iniciais);
    }
  }

  if (cardCredito) {
    cardCredito.addEventListener('click', () => {
      window.location.href = 'lancamentos.html?area=credito';
    });
  }

  if (cardAplicacao) {
    cardAplicacao.addEventListener('click', () => {
      window.location.href = 'aplicacoes.html';
    });
  }

  if (btnSair) {
    btnSair.addEventListener('click', () => {
      localStorage.removeItem('usuario_logado');
      if (window.ArmazenamentoConta && typeof window.ArmazenamentoConta.sairParaLogin === 'function') {
        window.ArmazenamentoConta.sairParaLogin('index.html');
      } else {
        window.location.href = 'login.html';
      }
    });
  }

  window.addEventListener('storage', atualizarPerfilPainel);
  window.atualizarPerfilPainel = atualizarPerfilPainel;

  atualizarPerfilPainel();
})();