(function (global) {
  const CHAVE_CONTA_ATIVA = "minhas_financas_conta_ativa_v1";
  const CHAVE_UID = "yggdrasil_uid";

  // Mesmo config do login.js (com a apiKey correta - letra O)
  const firebaseConfig = {
    apiKey: "AIzaSyAEuDQVeNggcAF5cp_wg-1qcCbtJxO76Mk",
    authDomain: "yggdrasil-2d58e.firebaseapp.com",
    projectId: "yggdrasil-2d58e",
    storageBucket: "yggdrasil-2d58e.firebasestorage.app",
    messagingSenderId: "643136691373",
    appId: "1:643136691373:web:897b781d42a0e0913c3a24",
    measurementId: "G-YQMMY41DLX"
  };

  let app = null;
  let auth = null;
  let db = null;
  let firebasePronto = false;
  let uidAtual = null;

  function carregarFirebaseCompat() {
    return new Promise((resolve, reject) => {
      if (global.firebase && global.firebase.firestore) {
        resolve();
        return;
      }

      const scripts = [
        "https://www.gstatic.com/firebasejs/11.6.1/firebase-app-compat.js",
        "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth-compat.js",
        "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore-compat.js"
      ];

      let i = 0;
      function proximo() {
        if (i >= scripts.length) {
          resolve();
          return;
        }
        const s = document.createElement("script");
        s.src = scripts[i++];
        s.onload = proximo;
        s.onerror = () => reject(new Error("Falha ao carregar Firebase: " + s.src));
        document.head.appendChild(s);
      }
      proximo();
    });
  }

  async function iniciarFirebase() {
    if (firebasePronto) return;
    await carregarFirebaseCompat();

    if (!global.firebase.apps.length) {
      app = global.firebase.initializeApp(firebaseConfig);
    } else {
      app = global.firebase.app();
    }
    auth = global.firebase.auth();
    db = global.firebase.firestore();
    firebasePronto = true;

    return new Promise((resolve) => {
      const unsub = auth.onAuthStateChanged((user) => {
        uidAtual = user ? user.uid : null;
        if (user) {
          localStorage.setItem(CHAVE_UID, user.uid);
        }
        unsub();
        resolve(user);
      });
    });
  }

  function obterContaAtiva() {
    try {
      const ativa = JSON.parse(localStorage.getItem(CHAVE_CONTA_ATIVA) || "null");
      if (ativa && ativa.accountId) return ativa;
      return null;
    } catch {
      return null;
    }
  }

  function obterUid() {
    if (uidAtual) return uidAtual;
    const salvo = localStorage.getItem(CHAVE_UID);
    if (salvo) return salvo;
    const conta = obterContaAtiva();
    return conta && conta.uid ? conta.uid : null;
  }

  function obterAccountId() {
    const conta = obterContaAtiva();
    if (conta && conta.accountId) return String(conta.accountId);
    return "";
  }

  function obterChavePorConta(chaveBase) {
    const conta = obterContaAtiva();
    const idConta = conta && conta.accountId ? String(conta.accountId) : "conta_sem_sessao";
    return `${chaveBase}__${idConta}`;
  }

  function lerDadosConta(chaveBase, valorPadrao = []) {
    try {
      const bruto = localStorage.getItem(obterChavePorConta(chaveBase));
      if (!bruto) return valorPadrao;
      const parsed = JSON.parse(bruto);
      return parsed ?? valorPadrao;
    } catch {
      return valorPadrao;
    }
  }

  function salvarDadosConta(chaveBase, dados) {
    // 1) Local (rápido, app não trava)
    localStorage.setItem(obterChavePorConta(chaveBase), JSON.stringify(dados));

    // 2) Nuvem (em segundo plano)
    salvarDadosContaAsync(chaveBase, dados).catch((err) => {
      console.warn("[ArmazenamentoConta] Falha ao salvar na nuvem:", err);
    });
  }

  async function salvarDadosContaAsync(chaveBase, dados) {
    await iniciarFirebase();
    const uid = obterUid();
    if (!uid || !db) {
      throw new Error("[ArmazenamentoConta] Sem uid autenticado.");
    }

    await db
      .collection("usuarios")
      .doc(uid)
      .collection("dados")
      .doc(chaveBase)
      .set(
        {
          data: dados,
          accountId: obterAccountId() || null,
          updatedAt: global.firebase.firestore.FieldValue.serverTimestamp()
        },
        { merge: true }
      );

    localStorage.setItem(obterChavePorConta(chaveBase), JSON.stringify(dados));
  }

  async function sincronizarParaNuvem(chaveBase, dados) {
    await salvarDadosContaAsync(chaveBase, dados);
  }

  async function puxarDaNuvem(chaveBase, valorPadrao = []) {
    await iniciarFirebase();
    const uid = obterUid();
    if (!uid || !db) return lerDadosConta(chaveBase, valorPadrao);

    try {
      const snap = await db
        .collection("usuarios")
        .doc(uid)
        .collection("dados")
        .doc(chaveBase)
        .get();

      if (snap.exists) {
        const remoto = snap.data().data;
        if (remoto !== undefined) {
          localStorage.setItem(obterChavePorConta(chaveBase), JSON.stringify(remoto));
          return remoto;
        }
      }

      const chaveCache = obterChavePorConta(chaveBase);
      const brutoCache =
        localStorage.getItem(chaveCache) || localStorage.getItem(chaveBase);
      if (brutoCache) {
        try {
          const local = JSON.parse(brutoCache);
          localStorage.setItem(chaveCache, JSON.stringify(local));
          await db
            .collection("usuarios")
            .doc(uid)
            .collection("dados")
            .doc(chaveBase)
            .set(
              {
                data: local,
                accountId: obterAccountId() || null,
                updatedAt: global.firebase.firestore.FieldValue.serverTimestamp()
              },
              { merge: true }
            );
          return local;
        } catch (err) {
          console.warn("[ArmazenamentoConta] Falha ao migrar dados locais:", err);
        }
      }
    } catch (err) {
      console.warn("[ArmazenamentoConta] Falha ao ler da nuvem:", err);
    }
    return lerDadosConta(chaveBase, valorPadrao);
  }

  async function lerDadosContaAsync(chaveBase, valorPadrao = []) {
    return puxarDaNuvem(chaveBase, valorPadrao);
  }

  async function migrarCacheParaFirestore(chaves) {
    await iniciarFirebase();
    const lista = Array.isArray(chaves) ? chaves : [chaves];
    for (const chave of lista) {
      const cache = lerDadosConta(chave, null);
      if (cache !== null) {
        await salvarDadosContaAsync(chave, cache);
      }
    }
  }

  /** Chama no início de cada página (painel, lançamentos, etc.) */
  async function sincronizarTudo(chaves) {
    await iniciarFirebase();
    const lista = Array.isArray(chaves) ? chaves : [chaves];
    const resultados = {};
    for (const chave of lista) {
      resultados[chave] = await puxarDaNuvem(chave, []);
    }
    return resultados;
  }

  function sairParaLogin(destino = "login.html") {
    localStorage.removeItem(CHAVE_CONTA_ATIVA);
    localStorage.removeItem(CHAVE_UID);

    const limparFirebase = async () => {
      try {
        await iniciarFirebase();
        if (auth) await auth.signOut();
      } catch (_) {}
      window.location.href = destino;
    };
    limparFirebase();
  }

  // Expõe a API (mesmos nomes de antes + extras)
  global.ArmazenamentoConta = {
    obterContaAtiva,
    obterUid,
    obterAccountId,
    obterChavePorConta,
    lerDadosConta,
    lerDadosContaAsync,
    salvarDadosConta,
    salvarDadosContaAsync,
    sincronizarParaNuvem,
    migrarCacheParaFirestore,
    sairParaLogin,
    puxarDaNuvem,
    sincronizarTudo,
    iniciarFirebase
  };

  // Já inicia o Firebase em background
  iniciarFirebase().catch((err) => {
    console.warn("[ArmazenamentoConta] Firebase ainda não pronto:", err);
  });
})(window);