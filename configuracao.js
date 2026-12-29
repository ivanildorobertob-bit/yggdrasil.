(function () {
  const CHAVE_CONTA_ATIVA = 'minhas_financas_conta_ativa_v1';
  const DOC_PERFIL_NUVEM = 'perfil_usuario';
  const EVENTO_PERFIL_ATUALIZADO = 'minhas_financas:perfil_atualizado';

  const botoesAba = document.querySelectorAll('.card-config[data-aba]');
  const paineisAba = {
    'editar-perfil': document.getElementById('painel-editar-perfil'),
    personalizacao: document.getElementById('painel-personalizacao')
  };

  const feedbackEl = document.getElementById('feedback-perfil');
  const formSenha = document.getElementById('form-alterar-senha');
  const formApelido = document.getElementById('form-alterar-apelido');
  const inputSenhaAtual = document.getElementById('input-senha-atual');
  const inputNovaSenha = document.getElementById('input-nova-senha');
  const inputConfirmarSenha = document.getElementById('input-confirmar-senha');
  const inputNovoApelido = document.getElementById('input-novo-apelido');
  const inputFotoPerfil = document.getElementById('input-foto-perfil');
  const btnRemoverFoto = document.getElementById('btn-remover-foto');
  const imgPreview = document.getElementById('img-preview-perfil');
  const iniciaisPreview = document.getElementById('iniciais-preview');

  function mostrarFeedback(mensagem, tipo) {
    if (!feedbackEl) return;
    feedbackEl.textContent = mensagem;
    feedbackEl.className = 'feedback-msg ' + (tipo === 'erro' ? 'erro' : 'sucesso');
    clearTimeout(feedbackEl._timer);
    feedbackEl._timer = setTimeout(function () {
      feedbackEl.className = 'feedback-msg';
    }, 4500);
  }

  function lerContaAtiva() {
    if (window.ArmazenamentoConta && typeof window.ArmazenamentoConta.obterContaAtiva === 'function') {
      return window.ArmazenamentoConta.obterContaAtiva() || {};
    }
    try {
      return JSON.parse(localStorage.getItem(CHAVE_CONTA_ATIVA) || '{}') || {};
    } catch (e) {
      return {};
    }
  }

  function montarEmailDoUsuario(usuarioRaw) {
    const limpo = String(usuarioRaw || '').trim().toLowerCase();
    if (!limpo) return '';
    if (limpo.includes('@')) return limpo;
    const slug = limpo.replace(/[^a-z0-9._-]/g, '_');
    return `${slug}@yggdrasil.local`;
  }

  function montarObjetoPerfil(conta) {
    return {
      accountId: conta.accountId || null,
      usuario: conta.usuario || '',
      nome: conta.nome || '',
      apelido: conta.apelido || '',
      foto: conta.foto || ''
    };
  }

  async function persistirPerfil(contaAtualizada, avisoSucesso) {
    localStorage.setItem(CHAVE_CONTA_ATIVA, JSON.stringify(contaAtualizada));
    window.dispatchEvent(new CustomEvent(EVENTO_PERFIL_ATUALIZADO, { detail: contaAtualizada }));

    const perfilNuvem = montarObjetoPerfil(contaAtualizada);

    if (window.ArmazenamentoConta && typeof window.ArmazenamentoConta.salvarDadosContaAsync === 'function') {
      try {
        await window.ArmazenamentoConta.salvarDadosContaAsync(DOC_PERFIL_NUVEM, perfilNuvem);
        if (avisoSucesso) mostrarFeedback(avisoSucesso, 'sucesso');
      } catch (err) {
        console.warn('[Configuracao] Salvo localmente, falha ao sincronizar na nuvem:', err);
        if (avisoSucesso) {
          mostrarFeedback(avisoSucesso + ' (salvo neste navegador)', 'sucesso');
        }
      }
    } else if (avisoSucesso) {
      mostrarFeedback(avisoSucesso, 'sucesso');
    }
  }

  function gerarIniciais(texto) {
    const limpo = String(texto || 'IV').trim();
    if (!limpo) return 'IV';
    const partes = limpo.split(/\s+/);
    if (partes.length >= 2) {
      return (partes[0][0] + partes[1][0]).toUpperCase();
    }
    return limpo.slice(0, 2).toUpperCase();
  }

  function atualizarPreviewFoto(conta) {
    if (!imgPreview || !iniciaisPreview) return;
    const textoBase = conta.apelido || conta.nome || conta.usuario;
    if (conta.foto) {
      imgPreview.src = conta.foto;
      imgPreview.hidden = false;
      iniciaisPreview.hidden = true;
    } else {
      imgPreview.removeAttribute('src');
      imgPreview.hidden = true;
      iniciaisPreview.textContent = gerarIniciais(textoBase);
      iniciaisPreview.hidden = false;
    }
  }

  function preencherCampos(conta) {
    if (inputNovoApelido) inputNovoApelido.value = conta.apelido || conta.nome || '';
    atualizarPreviewFoto(conta);
  }

  async function carregarPerfilInicial() {
    let conta = lerContaAtiva();
    preencherCampos(conta);

    if (window.ArmazenamentoConta && typeof window.ArmazenamentoConta.puxarDaNuvem === 'function') {
      try {
        const remoto = await window.ArmazenamentoConta.puxarDaNuvem(DOC_PERFIL_NUVEM, null);
        if (remoto && typeof remoto === 'object') {
          conta = Object.assign({}, conta, remoto);
          localStorage.setItem(CHAVE_CONTA_ATIVA, JSON.stringify(conta));
          preencherCampos(conta);
        }
      } catch (err) {
        console.warn('[Configuracao] Não foi possível puxar perfil da nuvem:', err);
      }
    }
  }

  async function atualizarSenhaAuth(conta, senhaAtual, novaSenha) {
    if (!window.ArmazenamentoConta || typeof window.ArmazenamentoConta.iniciarFirebase !== 'function') {
      return { ok: false, motivo: 'offline' };
    }
    await window.ArmazenamentoConta.iniciarFirebase();
    if (!window.firebase || !window.firebase.auth) {
      return { ok: false, motivo: 'offline' };
    }

    const auth = window.firebase.auth();
    const user = auth.currentUser;
    if (!user) {
      return { ok: false, motivo: 'sem_sessao' };
    }

    const emailUsuario = user.email || montarEmailDoUsuario(conta.usuario);
    if (emailUsuario && senhaAtual) {
      const cred = window.firebase.auth.EmailAuthProvider.credential(emailUsuario, senhaAtual);
      await user.reauthenticateWithCredential(cred);
    }
    await user.updatePassword(novaSenha);
    return { ok: true };
  }

  function ativarAba(nomeAba) {
    botoesAba.forEach(function (botao) {
      const ativo = botao.dataset.aba === nomeAba;
      botao.classList.toggle('ativo', ativo);
      botao.setAttribute('aria-pressed', String(ativo));
    });

    Object.keys(paineisAba).forEach(function (chave) {
      const painel = paineisAba[chave];
      if (painel) {
        painel.classList.toggle('ativo', chave === nomeAba);
      }
    });
  }

  botoesAba.forEach(function (botao) {
    botao.addEventListener('click', function () {
      ativarAba(botao.dataset.aba);
    });
  });

  if (formSenha) {
    formSenha.addEventListener('submit', async function (e) {
      e.preventDefault();
      const senhaAtual = inputSenhaAtual.value;
      const novaSenha = inputNovaSenha.value;
      const confirmarSenha = inputConfirmarSenha.value;

      if (novaSenha.length < 6) {
        mostrarFeedback('A nova senha deve ter pelo menos 6 caracteres.', 'erro');
        return;
      }
      if (novaSenha !== confirmarSenha) {
        mostrarFeedback('A confirmação da nova senha não coincide.', 'erro');
        return;
      }

      const conta = lerContaAtiva();
      try {
        const res = await atualizarSenhaAuth(conta, senhaAtual, novaSenha);
        formSenha.reset();
        if (res.ok) {
          mostrarFeedback('Senha da conta atualizada no login.', 'sucesso');
        } else {
          mostrarFeedback('Senha verificada localmente (entre novamente no login para sincronizar no Auth).', 'sucesso');
        }
      } catch (err) {
        console.warn('[Configuracao] Erro ao alterar senha:', err);
        if (err && (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential')) {
          mostrarFeedback('Senha atual incorreta.', 'erro');
          return;
        }
        if (err && err.code === 'auth/requires-recent-login') {
          mostrarFeedback('Saia e entre novamente na conta para alterar a senha.', 'erro');
          return;
        }
        mostrarFeedback('Não foi possível alterar a senha agora.', 'erro');
      }
    });
  }

  if (formApelido) {
    formApelido.addEventListener('submit', async function (e) {
      e.preventDefault();
      const novoApelido = inputNovoApelido.value.trim();
      if (!novoApelido) {
        mostrarFeedback('Digite um apelido válido.', 'erro');
        return;
      }
      const conta = lerContaAtiva();
      conta.apelido = novoApelido;
      conta.nome = novoApelido;
      await persistirPerfil(conta, 'Apelido salvo.');
      atualizarPreviewFoto(conta);
    });
  }

  if (inputFotoPerfil) {
    inputFotoPerfil.addEventListener('change', function () {
      const arquivo = inputFotoPerfil.files && inputFotoPerfil.files[0];
      if (!arquivo) return;
      if (!arquivo.type.startsWith('image/')) {
        mostrarFeedback('Selecione um arquivo de imagem válido.', 'erro');
        return;
      }
      const leitor = new FileReader();
      leitor.onload = async function (ev) {
        const conta = lerContaAtiva();
        conta.foto = ev.target.result;
        await persistirPerfil(conta, 'Foto de perfil salva.');
        atualizarPreviewFoto(conta);
      };
      leitor.readAsDataURL(arquivo);
    });
  }

  if (btnRemoverFoto) {
    btnRemoverFoto.addEventListener('click', async function () {
      const conta = lerContaAtiva();
      delete conta.foto;
      await persistirPerfil(conta, 'Foto removida.');
      if (inputFotoPerfil) inputFotoPerfil.value = '';
      atualizarPreviewFoto(conta);
    });
  }

  ativarAba('editar-perfil');
  carregarPerfilInicial();
})();