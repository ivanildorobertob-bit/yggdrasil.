(function () {
  const inputMes = document.getElementById('banco-mes-ref');
  const btnMesAtual = document.getElementById('banco-btn-mes-atual');
  const btnVoltar = document.getElementById('banco-btn-voltar');

  if (!inputMes) return;

  function obterMesAtual() {
    const agora = new Date();
    const ano = agora.getFullYear();
    const mes = String(agora.getMonth() + 1).padStart(2, '0');
    return `${ano}-${mes}`;
  }

  function formatarMoeda(valor, comSinalPositivo = false) {
    const num = Number(valor) || 0;
    const absFormatado = Math.abs(num).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });
    if (num < 0) return `- ${absFormatado}`;
    if (comSinalPositivo && num > 0) return `+ ${absFormatado}`;
    if (comSinalPositivo) return `+ ${absFormatado}`;
    return absFormatado;
  }

  function lerJsonSeguro(chave, fallback) {
    try {
      const raw = localStorage.getItem(chave);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function obterAccountId() {
    return (
      localStorage.getItem('yggdrasil_conta_ativa') ||
      localStorage.getItem('contaAtiva') ||
      ''
    );
  }

  function buscarDadosPorChaves(bases) {
    const accId = obterAccountId();
    const candidatos = [];

    bases.forEach((base) => {
      if (accId) {
        candidatos.push(`${accId}_${base}`);
        candidatos.push(`${accId}:${base}`);
      }
      candidatos.push(base);
    });

    for (const chave of candidatos) {
      const dado = lerJsonSeguro(chave, null);
      if (dado !== null) return dado;
    }
    return [];
  }

  function extrairAnoMes(item) {
    const bruto =
      item?.mesReferencia ||
      item?.mes ||
      item?.data ||
      item?.vencimento ||
      item?.criadoEm ||
      '';
    const match = String(bruto).match(/(\d{4}-\d{2})/);
    return match ? match[1] : '';
  }

  function filtrarPorMes(lista, mesSelecionado) {
    if (!Array.isArray(lista)) return [];
    if (!mesSelecionado) return lista;

    const filtrados = lista.filter((item) => {
      const ym = extrairAnoMes(item);
      return !ym || ym === mesSelecionado;
    });

    return filtrados.length > 0 || !lista.some((i) => extrairAnoMes(i))
      ? filtrados
      : [];
  }

  function calcularTotaisBanco() {
    const mesSel = inputMes.value;

    const aplicacoesRaw = buscarDadosPorChaves([
      'aplicacoes',
      'yggdrasil_aplicacoes',
      'minhas_aplicacoes'
    ]);
    const lancamentosRaw = buscarDadosPorChaves([
      'lancamentos',
      'yggdrasil_lancamentos',
      'minhas_lancamentos'
    ]);

    const aplicacoes = filtrarPorMes(aplicacoesRaw, mesSel);
    const lancamentos = filtrarPorMes(lancamentosRaw, mesSel);

    let picpayAplicado = 0;
    let recargapayAplicado = 0;
    let picpayRendimento = 0;
    let recargapayRendimento = 0;

    if (Array.isArray(aplicacoes)) {
      aplicacoes.forEach((item) => {
        const origem = String(
          item?.banco || item?.instituicao || item?.plataforma || item?.conta || ''
        ).toLowerCase();
        const valor = Number(item?.valor ?? item?.saldo ?? item?.aplicado ?? 0) || 0;
        const rendimento =
          Number(item?.rendimento ?? item?.lucro ?? item?.juros ?? 0) || 0;

        if (origem.includes('recarga')) {
          recargapayAplicado += valor;
          recargapayRendimento += rendimento;
        } else {
          picpayAplicado += valor;
          picpayRendimento += rendimento;
        }
      });
    } else if (aplicacoes && typeof aplicacoes === 'object') {
      picpayAplicado = Number(aplicacoes.picpay || 0) || 0;
      recargapayAplicado = Number(aplicacoes.recargapay || 0) || 0;
      picpayRendimento = Number(aplicacoes.rendimentoPicpay || 0) || 0;
      recargapayRendimento = Number(aplicacoes.rendimentoRecargapay || 0) || 0;
    }

    let devoCartao = 0;
    let devoEmprestimos = 0;
    let cartaoST = 0;
    let cartaoPP = 0;
    let cartaoMP = 0;

    if (Array.isArray(lancamentos)) {
      lancamentos.forEach((item) => {
        const tipo = String(item?.tipo || item?.categoria || '').toLowerCase();
        const forma = String(
          item?.formaPagamento || item?.pagamento || item?.cartao || item?.origem || ''
        ).toLowerCase();
        const valor = Math.abs(Number(item?.valor ?? item?.quantia ?? 0) || 0);

        if (tipo.includes('emprest')) {
          devoEmprestimos += valor;
        } else if (
          tipo.includes('cartao') ||
          tipo.includes('crédito') ||
          tipo.includes('credito') ||
          forma.includes('cartao') ||
          forma.includes('crédito') ||
          forma.includes('credito') ||
          forma.includes('st') ||
          forma.includes('pp') ||
          forma.includes('mp') ||
          forma.includes('7250') ||
          forma.includes('3023') ||
          forma.includes('2967')
        ) {
          devoCartao += valor;

          if (forma.includes('st') || forma.includes('7250')) {
            cartaoST += valor;
          } else if (forma.includes('pp') || forma.includes('3023')) {
            cartaoPP += valor;
          } else if (forma.includes('mp') || forma.includes('2967')) {
            cartaoMP += valor;
          }
        }
      });
    }

    const totalAplicado = picpayAplicado + recargapayAplicado;
    const rendimentoTotal = picpayRendimento + recargapayRendimento;
    const totalDevo = devoCartao + devoEmprestimos;
    const posicaoLiquida = totalAplicado - totalDevo;

    document.getElementById('banco-total-aplicado').textContent = formatarMoeda(totalAplicado);
    document.getElementById('banco-aplicado-picpay').textContent = formatarMoeda(picpayAplicado);
    document.getElementById('banco-aplicado-recargapay').textContent = formatarMoeda(recargapayAplicado);

    document.getElementById('banco-rendimento-total').textContent = formatarMoeda(rendimentoTotal, true);
    document.getElementById('banco-rendimento-picpay').textContent = formatarMoeda(rendimentoTotal ? picpayRendimento : 0, true);
    document.getElementById('banco-rendimento-recargapay').textContent = formatarMoeda(rendimentoTotal ? recargapayRendimento : 0, true);

    document.getElementById('banco-total-devo').textContent = formatarMoeda(totalDevo);
    document.getElementById('banco-devo-cartao').textContent = formatarMoeda(devoCartao);
    document.getElementById('banco-devo-emprestimos').textContent = formatarMoeda(devoEmprestimos);

    document.getElementById('banco-posicao-liquida').textContent = formatarMoeda(posicaoLiquida);

    document.getElementById('banco-cartao-st').textContent = formatarMoeda(cartaoST);
    document.getElementById('banco-cartao-pp').textContent = formatarMoeda(cartaoPP);
    document.getElementById('banco-cartao-mp').textContent = formatarMoeda(cartaoMP);
  }

  inputMes.value = obterMesAtual();
  calcularTotaisBanco();

  inputMes.addEventListener('change', calcularTotaisBanco);
  btnMesAtual?.addEventListener('click', () => {
    inputMes.value = obterMesAtual();
    calcularTotaisBanco();
  });
  btnVoltar?.addEventListener('click', () => {
    if (typeof window.voltarPainel === 'function') {
      window.voltarPainel();
    } else {
      window.history.back();
    }
  });
  window.addEventListener('storage', calcularTotaisBanco);
  window.atualizarTelaBanco = calcularTotaisBanco;
})();