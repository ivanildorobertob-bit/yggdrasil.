import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";

(function () {
  const firebaseConfig = {
    apiKey: "AIzaSyAEuDQVeNggcAF5cp_wg-1qcCbtJxO76Mk",
    authDomain: "yggdrasil-2d58e.firebaseapp.com",
    projectId: "yggdrasil-2d58e",
    storageBucket: "yggdrasil-2d58e.firebasestorage.app",
    messagingSenderId: "643136691373",
    appId: "1:643136691373:web:897b781d42a0e0913c3a24",
    measurementId: "G-YQMMY41DLX"
  };

  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);

  const CHAVE_SESSAO = "yggdrasil_conta_ativa";
  const CHAVE_CONTA_ATIVA_V1 = "minhas_financas_conta_ativa_v1";
  const CHAVE_UID = "yggdrasil_uid";
  const DESTINO_APOS_LOGIN = "painel.html";

  function iniciarLogin() {
    const abaEntrar = document.getElementById("aba-entrar");
    const abaCriar = document.getElementById("aba-criar");
    const tituloAuth = document.getElementById("titulo-auth");
    const subtituloAuth = document.getElementById("subtitulo-auth");
    const grupoNome = document.getElementById("grupo-nome-exibicao");
    const grupoConfirmar = document.getElementById("grupo-confirmar-senha");
    const inputNome = document.getElementById("nome-exibicao");
    const inputUsuario =
      document.getElementById("usuario") ||
      document.querySelector('input[type="text"]:not(#nome-exibicao)');
    const inputSenha =
      document.getElementById("senha") ||
      document.querySelector('input[type="password"]');
    const inputConfirmar = document.getElementById("confirmar-senha");
    const feedback = document.getElementById("mensagem-feedback");
    const btnSubmit =
      document.getElementById("btn-submit-auth") ||
      document.querySelector('button[type="submit"]');
    const form =
      document.getElementById("form-auth") ||
      (btnSubmit ? btnSubmit.closest("form") : null);

    if (!inputUsuario || !inputSenha || !btnSubmit) return;

    let modo = "entrar";
    let enviando = false;

    function mostrarMensagem(texto) {
      if (feedback) {
        feedback.textContent = texto;
        feedback.classList.remove("oculto");
      } else {
        alert(texto);
      }
    }

    function limparMensagem() {
      if (feedback) {
        feedback.textContent = "";
        feedback.classList.add("oculto");
      }
    }

    function alternarModo(novoModo) {
      modo = novoModo;
      limparMensagem();

      const ehCriar = modo === "criar";
      if (abaEntrar) {
        abaEntrar.classList.toggle("ativa", !ehCriar);
        abaEntrar.setAttribute("aria-selected", String(!ehCriar));
      }
      if (abaCriar) {
        abaCriar.classList.toggle("ativa", ehCriar);
        abaCriar.setAttribute("aria-selected", String(ehCriar));
      }

      if (grupoNome) grupoNome.classList.toggle("oculto", !ehCriar);
      if (grupoConfirmar) grupoConfirmar.classList.toggle("oculto", !ehCriar);
      if (inputConfirmar) inputConfirmar.required = ehCriar;
      inputSenha.autocomplete = ehCriar ? "new-password" : "current-password";

      if (tituloAuth) {
        tituloAuth.textContent = ehCriar ? "Criar conta" : "Entrar na conta";
      }
      if (subtituloAuth) {
        subtituloAuth.textContent = ehCriar
          ? "Crie um espaço isolado na nuvem para seus registros"
          : "Cada conta mantém seus próprios dados sincronizados";
      }
      btnSubmit.textContent = ehCriar ? "Criar conta" : "Entrar";
    }

    function montarEmailAuth(usuarioLimpo) {
      if (usuarioLimpo.includes("@")) return usuarioLimpo;
      const slug = usuarioLimpo.replace(/[^a-z0-9._-]/g, "_");
      return `${slug}@yggdrasil.local`;
    }

    function construirAccountId(usuarioLimpo, uid) {
      const base = usuarioLimpo.includes("@")
        ? usuarioLimpo.split("@")[0].replace(/[^a-z0-9_-]/g, "_")
        : usuarioLimpo.replace(/[^a-z0-9_-]/g, "_");
      return "acc_" + (base || uid.slice(0, 8));
    }

    function concluirAcesso(conta) {
      localStorage.setItem(CHAVE_SESSAO, conta.accountId);
      localStorage.setItem(CHAVE_UID, conta.uid);
      localStorage.setItem(
        CHAVE_CONTA_ATIVA_V1,
        JSON.stringify({
          accountId: conta.accountId,
          uid: conta.uid,
          usuario: conta.usuario,
          nome: conta.nome
        })
      );

      if (typeof window.onLoginSucesso === "function") {
        window.onLoginSucesso(conta);
      } else {
        window.location.href = DESTINO_APOS_LOGIN;
      }
    }

    function traduzirErroFirebase(erro) {
      switch (erro && erro.code) {
        case "auth/email-already-in-use":
          return "Esse usuário já existe. Tente outro ou entre na conta.";
        case "auth/invalid-credential":
        case "auth/user-not-found":
        case "auth/wrong-password":
          return "Usuário ou senha inválidos.";
        case "auth/weak-password":
          return "A senha deve ter pelo menos 6 caracteres.";
        case "auth/invalid-email":
          return "Formato de usuário ou e-mail inválido.";
        case "auth/unauthorized-domain":
          return "Domínio não autorizado no Firebase Authentication.";
        case "auth/network-request-failed":
          return "Sem conexão com a internet para falar com o Firebase.";
        case "auth/api-key-not-valid-please-pass-a-valid-api-key":
          return "API Key inválida. Verifique o firebaseConfig.";
        default:
          return (erro && erro.message) || "Erro ao autenticar na nuvem.";
      }
    }

    async function processarEnvio(e) {
      if (e) e.preventDefault();
      if (enviando) return;
      limparMensagem();

      const usuarioLimpo = inputUsuario.value.trim().toLowerCase();
      const senhaValor = inputSenha.value;

      if (!usuarioLimpo || !senhaValor) {
        mostrarMensagem("Preencha o usuário e a senha.");
        return;
      }

      if (senhaValor.length < 6) {
        mostrarMensagem("A senha deve ter pelo menos 6 caracteres.");
        return;
      }

      if (modo === "criar" && inputConfirmar && senhaValor !== inputConfirmar.value) {
        mostrarMensagem("As senhas não conferem.");
        return;
      }

      const emailAuth = montarEmailAuth(usuarioLimpo);
      const nomeExibicao = (inputNome && inputNome.value.trim()) || usuarioLimpo;
      const textoOriginalBtn = btnSubmit.textContent;

      enviando = true;
      btnSubmit.disabled = true;
      btnSubmit.textContent = modo === "criar" ? "Criando..." : "Entrando...";

      try {
        let credencial;
        if (modo === "criar") {
          credencial = await createUserWithEmailAndPassword(auth, emailAuth, senhaValor);
          if (credencial.user && nomeExibicao) {
            await updateProfile(credencial.user, { displayName: nomeExibicao });
          }
        } else {
          credencial = await signInWithEmailAndPassword(auth, emailAuth, senhaValor);
        }

        const user = credencial.user;
        const accountId = construirAccountId(usuarioLimpo, user.uid);

        concluirAcesso({
          uid: user.uid,
          accountId,
          usuario: usuarioLimpo,
          nome: (inputNome && inputNome.value.trim()) || user.displayName || nomeExibicao
        });
      } catch (erro) {
        console.error(erro);
        mostrarMensagem(traduzirErroFirebase(erro));
      } finally {
        enviando = false;
        btnSubmit.disabled = false;
        btnSubmit.textContent = textoOriginalBtn;
      }
    }

    if (abaEntrar) abaEntrar.addEventListener("click", () => alternarModo("entrar"));
    if (abaCriar) abaCriar.addEventListener("click", () => alternarModo("criar"));

    if (form) {
      form.addEventListener("submit", processarEnvio);
    }
    btnSubmit.addEventListener("click", function (e) {
      if (!form) processarEnvio(e);
    });

    onAuthStateChanged(auth, (user) => {
      if (user) {
        localStorage.setItem(CHAVE_UID, user.uid);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciarLogin);
  } else {
    iniciarLogin();
  }
})();