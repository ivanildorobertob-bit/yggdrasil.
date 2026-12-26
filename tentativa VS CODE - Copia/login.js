(function () {
  const CHAVE_CONTAS = 'yggdrasil_contas_v1';
  const CHAVE_SESSAO = 'yggdrasil_conta_ativa';
  const CHAVE_CONTA_ATIVA_V1 = 'minhas_financas_conta_ativa_v1';
  const DESTINO_APOS_LOGIN = 'painel.html';

  function iniciarLogin() {
    const abaEntrar = document.getElementById('aba-entrar');
    const abaCriar = document.getElementById('aba-criar');
    const tituloAuth = document.getElementById('titulo-auth');
    const subtituloAuth = document.getElementById('subtitulo-auth');
    const grupoNome = document.getElementById('grupo-nome-exibicao');
    const grupoConfirmar = document.getElementById('grupo-confirmar-senha');
    const inputNome = document.getElementById('nome-exibicao');
    const inputUsuario = document.getElementById('usuario') || document.querySelector('input[type="text"]:not(#nome-exibicao)');
    const inputSenha = document.getElementById('senha') || document.querySelector('input[type="password"]');
    const inputConfirmar = document.getElementById('confirmar-senha');
    const feedback = document.getElementById('mensagem-feedback');
    const btnSubmit = document.getElementById('btn-submit-auth') || document.querySelector('button[type="submit"]');
    const form = document.getElementById('form-auth') || (btnSubmit ? btnSubmit.closest('form') : null);

    if (!inputUsuario || !inputSenha || !btnSubmit) return;

    let modo = 'entrar';

    function lerContas() {
      try {
        return JSON.parse(localStorage.getItem(CHAVE_CONTAS) || '{}');
      } catch (e) {
        return {};
      }
    }

    function salvarContas(contas) {
      localStorage.setItem(CHAVE_CONTAS, JSON.stringify(contas));
    }

    function mostrarMensagem(texto) {
      if (feedback) {
        feedback.textContent = texto;
        feedback.classList.remove('oculto');
      } else {
        alert(texto);
      }
    }

    function limparMensagem() {
      if (feedback) {
        feedback.textContent = '';
        feedback.classList.add('oculto');
      }
    }

    function alternarModo(novoModo) {
      modo = novoModo;
      limparMensagem();

      const ehCriar = modo === 'criar';
      if (abaEntrar) {
        abaEntrar.classList.toggle('ativa', !ehCriar);
        abaEntrar.setAttribute('aria-selected', String(!ehCriar));
      }
      if (abaCriar) {
        abaCriar.classList.toggle('ativa', ehCriar);
        abaCriar.setAttribute('aria-selected', String(ehCriar));
      }

      if (grupoNome) grupoNome.classList.toggle('oculto', !ehCriar);
      if (grupoConfirmar) grupoConfirmar.classList.toggle('oculto', !ehCriar);
      if (inputConfirmar) inputConfirmar.required = ehCriar;
      inputSenha.autocomplete = ehCriar ? 'new-password' : 'current-password';

      if (tituloAuth) {
        tituloAuth.textContent = ehCriar ? 'Criar conta' : 'Entrar na conta';
      }
      if (subtituloAuth) {
        subtituloAuth.textContent = ehCriar
          ? 'Crie um espaço isolado para seus registros'
          : 'Cada conta mantém seus próprios dados isolados';
      }
      btnSubmit.textContent = ehCriar ? 'Criar conta' : 'Entrar';
    }

    function concluirAcesso(conta) {
      localStorage.setItem(CHAVE_SESSAO, conta.accountId);
      localStorage.setItem(
        CHAVE_CONTA_ATIVA_V1,
        JSON.stringify({
          accountId: conta.accountId,
          usuario: conta.usuario,
          nome: conta.nome
        })
      );

      if (typeof window.onLoginSucesso === 'function') {
        window.onLoginSucesso(conta);
      } else {
        window.location.href = DESTINO_APOS_LOGIN;
      }
    }

    function processarEnvio(e) {
      if (e) e.preventDefault();
      limparMensagem();

      const usuarioLimpo = inputUsuario.value.trim().toLowerCase();
      const senhaValor = inputSenha.value;
      const contas = lerContas();

      if (!usuarioLimpo || !senhaValor) {
        mostrarMensagem('Preencha o usuário e a senha.');
        return;
      }

      if (modo === 'criar') {
        if (inputConfirmar && senhaValor !== inputConfirmar.value) {
          mostrarMensagem('As senhas não conferem.');
          return;
        }
        if (contas[usuarioLimpo]) {
          mostrarMensagem('Esse usuário já existe. Tente outro ou entre na conta.');
          return;
        }

        const accountId = 'acc_' + usuarioLimpo.replace(/[^a-z0-9_-]/g, '_');
        const nomeExibicao = (inputNome && inputNome.value.trim()) || usuarioLimpo;

        const novaConta = {
          accountId,
          usuario: usuarioLimpo,
          nome: nomeExibicao,
          senha: senhaValor
        };

        contas[usuarioLimpo] = novaConta;
        salvarContas(contas);
        concluirAcesso(novaConta);
        return;
      }

      const conta = contas[usuarioLimpo];
      if (!conta || conta.senha !== senhaValor) {
        mostrarMensagem('Usuário ou senha inválidos.');
        return;
      }

      const accountId = conta.accountId || ('acc_' + usuarioLimpo.replace(/[^a-z0-9_-]/g, '_'));
      concluirAcesso({
        accountId,
        usuario: conta.usuario || usuarioLimpo,
        nome: conta.nome || usuarioLimpo
      });
    }

    if (abaEntrar) abaEntrar.addEventListener('click', () => alternarModo('entrar'));
    if (abaCriar) abaCriar.addEventListener('click', () => alternarModo('criar'));

    if (form) {
      form.addEventListener('submit', processarEnvio);
    }
    btnSubmit.addEventListener('click', function (e) {
      if (!form) processarEnvio(e);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciarLogin);
  } else {
    iniciarLogin();
  }
})();