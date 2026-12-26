(function (global) {
  const CHAVE_CONTA_ATIVA = 'minhas_financas_conta_ativa_v1';

  function obterContaAtiva() {
    try {
      const ativa = JSON.parse(localStorage.getItem(CHAVE_CONTA_ATIVA) || 'null');
      if (ativa && ativa.accountId) {
        return ativa;
      }
      return null;
    } catch {
      return null;
    }
  }

  function obterChavePorConta(chaveBase) {
    const conta = obterContaAtiva();
    const idConta = conta && conta.accountId ? String(conta.accountId) : 'conta_sem_sessao';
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
    localStorage.setItem(obterChavePorConta(chaveBase), JSON.stringify(dados));
  }

  function sairParaLogin(destino = 'login.html') {
    localStorage.removeItem(CHAVE_CONTA_ATIVA);
    window.location.href = destino;
  }

  global.ArmazenamentoConta = {
    obterContaAtiva,
    obterChavePorConta,
    lerDadosConta,
    salvarDadosConta,
    sairParaLogin
  };
})(window);