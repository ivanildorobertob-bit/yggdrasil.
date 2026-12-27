(function () {
  function injetarEstilosBanco() {
    if (document.getElementById('estilo-banco-yggdrasil')) return;

    const style = document.createElement('style');
    style.id = 'estilo-banco-yggdrasil';
    style.textContent = `
      body {
        min-height: 100vh;
        background:
          radial-gradient(circle at 80% 25%, rgba(139, 92, 246, 0.35), transparent 45%),
          radial-gradient(circle at 20% 80%, rgba(88, 28, 135, 0.45), transparent 50%),
          #0b0912;
        color: #f4f4f5;
        font-family: 'Segoe UI', Arial, sans-serif;
        margin: 0;
      }

      body.layout-com-menu #menu-lateral-app .menu-topo {
        display: flex !important;
        align-items: center !important;
        justify-content: flex-start !important;
        padding: 12px 10px !important;
        gap: 10px !important;
        box-sizing: border-box !important;
      }

      body.layout-com-menu #menu-lateral-app .btn-tres-tracinhos,
      body.layout-com-menu #menu-lateral-app .menu-item-link {
        width: 44px !important;
        height: 44px !important;
        min-width: 44px !important;
        min-height: 44px !important;
        margin: 0 auto !important;
        padding: 0 !important;
        border-radius: 12px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        box-sizing: border-box !important;
      }

      body.layout-com-menu #menu-lateral-app .menu-lista {
        list-style: none !important;
        margin: 8px 0 0 0 !important;
        padding: 0 10px !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        gap: 10px !important;
      }

      body.layout-com-menu #menu-lateral-app .menu-lista li {
        width: 100% !important;
        display: flex !important;
        justify-content: center !important;
      }

      body.layout-com-menu #menu-lateral-app .menu-icone {
        width: 24px !important;
        height: 24px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
      }

      body.layout-com-menu #menu-lateral-app .menu-icone svg {
        width: 24px !important;
        height: 24px !important;
        display: block !important;
      }

      body.layout-com-menu:not(.menu-esta-aberta) #menu-lateral-app .menu-marca,
      body.layout-com-menu:not(.menu-esta-aberta) #menu-lateral-app .menu-texto {
        display: none !important;
      }

      body.layout-com-menu.menu-esta-aberta #menu-lateral-app .btn-tres-tracinhos,
      body.layout-com-menu.menu-esta-aberta #menu-lateral-app .menu-item-link {
        width: 100% !important;
        justify-content: flex-start !important;
        padding: 0 12px !important;
        gap: 12px !important;
      }

      body.layout-com-menu #tela-banco,
      body.layout-com-menu .banco-container {
        margin-left: 96px;
        margin-right: 24px;
        width: auto;
        max-width: 1280px;
        padding: 24px 28px;
        box-sizing: border-box;
        transition: margin-left 0.2s ease, margin-right 0.2s ease;
      }

      body.layout-com-menu.menu-esta-aberta #tela-banco,
      body.layout-com-menu.menu-esta-aberta .banco-container {
        margin-left: 256px;
        margin-right: 24px;
      }

      #tela-banco,
      .banco-container {
        display: block !important;
        visibility: visible !important;
        opacity: 1 !important;
        width: 100%;
        max-width: 1320px;
        margin: 0 auto;
        padding: 24px 28px;
        box-sizing: border-box;
      }

      .banco-topo {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        justify-content: space-between;
        gap: 16px;
        margin-bottom: 22px;
      }

      .banco-topo h1 {
        font-size: 28px;
        font-weight: 800;
        color: #ffffff;
        margin: 0 0 4px 0;
      }

      .banco-topo p {
        font-size: 14px;
        color: #c4b5fd;
        margin: 0;
      }

      .banco-controles {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        gap: 10px;
      }

      .filtro-mes {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .filtro-mes label {
        font-size: 12px;
        color: #c4b5fd;
      }

      .filtro-mes input[type="month"] {
        height: 36px;
        padding: 0 10px;
        border-radius: 8px;
        border: 1px solid #3f3f46;
        background: #121118;
        color: #ffffff;
        font-size: 13px;
      }

      .banco-btn {
        height: 36px;
        padding: 0 14px;
        border-radius: 8px;
        border: 1px solid rgba(168, 85, 247, 0.45);
        background: rgba(21, 17, 34, 0.92);
        color: #f4f4f5;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
      }

      .banco-btn:hover {
        background: #201936;
        border-color: #a855f7;
      }

      .banco-grid-principal {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 18px;
        margin-bottom: 18px;
      }

      .banco-card {
        width: 100%;
        background: rgba(18, 15, 29, 0.92);
        border: 1px solid rgba(168, 85, 247, 0.4);
        border-radius: 14px;
        padding: 20px 22px;
        box-sizing: border-box;
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.45);
      }

      .banco-card-titulo {
        display: block;
        font-size: 13px;
        color: #d4d4d8;
        margin-bottom: 10px;
      }

      .banco-valor-destaque,
      .banco-valor-positivo,
      .banco-valor-negativo {
        display: block;
        font-size: 28px;
        font-weight: 800;
        margin-bottom: 12px;
      }

      .banco-valor-destaque { color: #ffffff; }
      .banco-valor-positivo { color: #4ade80; }
      .banco-valor-negativo { color: #f87171; }

      .banco-subvalores {
        display: flex;
        flex-wrap: wrap;
        gap: 18px;
        font-size: 13px;
        color: #b8b2cc;
      }

      .banco-subvalores strong {
        color: #e4e4e7;
      }

      .banco-card-nota {
        font-size: 12px;
        color: #b8b2cc;
        margin: 0;
      }

      .banco-secao-titulo {
        font-size: 16px;
        font-weight: 700;
        color: #ffffff;
        margin: 0 0 14px 0;
      }

      .banco-cartoes-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 16px;
        align-items: start;
      }

      .banco-cartao-item {
        position: relative;
        width: 100%;
        aspect-ratio: 1.586 / 1;
        background-color: rgba(10, 9, 14, 0.92);
        background-size: 100% 100%;
        background-position: center;
        background-repeat: no-repeat;
        border: 1px solid rgba(255, 255, 255, 0.18);
        border-radius: 14px;
        padding: 0;
        overflow: hidden;
        box-sizing: border-box;
        box-shadow: 0 10px 24px rgba(0, 0, 0, 0.45);
      }

      .banco-cartao-st {
        background-image: url("cartao-st.webp");
      }

      .banco-cartao-pp {
        background-image: url("cartao-pp.webp");
      }

      .banco-cartao-mp {
        background-image: url("cartao-mp.webp");
      }

      .banco-cartao-conteudo {
        position: absolute;
        left: 20%;
        top: 53%;
        transform: translateX(-50%);
        z-index: 1;
        text-align: center;
        white-space: nowrap;
      }

      .banco-cartao-valor {
        display: block;
        font-size: clamp(12px, 1.25vw, 17px);
        font-weight: 800;
        color: #ffffff;
        margin: 0;
        padding: 0;
        background: transparent;
        text-shadow: 0 2px 6px rgba(0, 0, 0, 0.95), 0 0 8px rgba(0, 0, 0, 0.85);
      }

      @media (max-width: 820px) {
        body.layout-com-menu #tela-banco,
        body.layout-com-menu .banco-container,
        body.layout-com-menu.menu-esta-aberta #tela-banco,
        body.layout-com-menu.menu-esta-aberta .banco-container {
          margin-left: 68px;
          margin-right: 12px;
          padding: 16px;
        }

        .banco-grid-principal,
        .banco-cartoes-grid {
          grid-template-columns: 1fr;
        }

        .banco-cartao-valor {
          font-size: 16px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function obterMesAtual() {
    const agora = new Date();
    const ano = agora.getFullYear();
    const mes = String(agora.getMonth() + 1).padStart(2, '0');
    return `${ano}-${mes}`;
  }

  function formatarMoeda(valor, comSinalPositivo) {
    const num = Number(valor) || 0;
    const absFormatado = Math.abs(num).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });
    if (num < 0) return `- ${absFormatado}`;
    if (comSinalPositivo) return `+ ${absFormatado}`;
    return absFormatado;
  }

  function lerJsonSeguro(chave) {
    try {
      const raw = localStorage.getItem(chave);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function obterAccountId() {
    const ativa = lerJsonSeguro('minhas_financas_conta_ativa_v1');
    if (ativa && ativa.accountId) return String(ativa.accountId).toLowerCase();
    return String(
      localStorage.getItem('yggdrasil_conta_ativa') ||
      localStorage.getItem('contaAtiva') ||
      ''
    ).toLowerCase();
  }

  function pertenceContaAtiva(chave, accId) {
    const chaveLower = String(chave).toLowerCase();
    if (!accId) return true;
    if (chaveLower.includes('__')) {
      return chaveLower.endsWith(`__${accId}`) || chaveLower.includes(`__${accId}__`);
    }
    if (chaveLower.startsWith(`${accId}_`) || chaveLower.startsWith(`${accId}:`)) {
      return true;
    }
    const temOutroPrefixoDeConta =
      chaveLower.includes('minhas_financas_') || chaveLower.includes('yggdrasil_');
    return !temOutroPrefixoDeConta;
  }

  function assinaturaItem(item) {
    if (!item || typeof item !== 'object') return '';
    if (item.id !== undefined && item.id !== null && String(item.id).trim() !== '') {
      return `id:${String(item.id)}`;
    }
    const data = String(item.data || item.mesReferencia || item.mes || '');
    const tipo = String(item.tipo || item.classe || '');
    const bancoOuCartao = String(item.banco || item.cartao || item.formaPagamento || '');
    const desc = String(item.descricao || item.compra || item.titulo || item.nome || '');
    const valor = Number(item.valor ?? item.quantia ?? item.parcela ?? 0) || 0;
    return `${data}|${tipo}|${bancoOuCartao}|${desc}|${valor.toFixed(2)}`;
  }

  function deduplicarItens(lista) {
    const vistos = new Set();
    const unicos = [];

    lista.forEach((item) => {
      if (!item || typeof item !== 'object') return;
      const chaveUnica = assinaturaItem(item);
      if (chaveUnica && vistos.has(chaveUnica)) return;
      if (chaveUnica) vistos.add(chaveUnica);
      unicos.push(item);
    });

    return unicos;
  }

  function coletarItensPorChaveExataOuTermo(termos) {
    const accId = obterAccountId();
    const encontrados = [];

    for (let i = 0; i < localStorage.length; i++) {
      const chave = localStorage.key(i);
      if (!chave) continue;
      const chaveLower = chave.toLowerCase();

      if (!pertenceContaAtiva(chave, accId)) continue;
      const bateu = termos.some((t) => chaveLower.includes(t));
      if (!bateu) continue;

      const dado = lerJsonSeguro(chave);
      if (Array.isArray(dado)) {
        encontrados.push(...dado);
      } else if (dado && typeof dado === 'object') {
        encontrados.push(dado);
      }
    }

    return deduplicarItens(encontrados);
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
    return lista.filter((item) => {
      const ym = extrairAnoMes(item);
      return !ym || ym === mesSelecionado;
    });
  }

  function calcularSaldoDevedorEmprestimos() {
    const accId = obterAccountId();
    const emprestimosRaw = [];

    for (let i = 0; i < localStorage.length; i++) {
      const chave = localStorage.key(i);
      if (!chave) continue;
      const chaveLower = chave.toLowerCase();

      if (!chaveLower.includes('emprest')) continue;
      if (!pertenceContaAtiva(chave, accId)) continue;

      const dado = lerJsonSeguro(chave);
      if (Array.isArray(dado)) emprestimosRaw.push(...dado);
      else if (dado && typeof dado === 'object') emprestimosRaw.push(dado);
    }

    const lista = deduplicarItens(emprestimosRaw);
    let saldoDevedor = 0;

    lista.forEach((emp) => {
      if (!emp || typeof emp !== 'object') return;

      if (Array.isArray(emp.parcelas) && emp.parcelas.length > 0) {
        const somaAbertas = emp.parcelas.reduce((acc, p) => {
          if (!p || p.paga === true) return acc;
          return acc + (Math.abs(Number(p.valor ?? 0)) || 0);
        }, 0);
        saldoDevedor += somaAbertas;
      } else {
        const totalEmp = Number(emp.saldoDevedor ?? emp.valorTotal ?? emp.valor ?? 0) || 0;
        saldoDevedor += Math.abs(totalEmp);
      }
    });

    return saldoDevedor;
  }

  function calcularTotaisBanco() {
    const inputMes = document.getElementById('banco-mes-ref');
    const mesSel = inputMes ? inputMes.value : '';

    const dadosBancosRaw = coletarItensPorChaveExataOuTermo(['lancamentos_bancos', 'aplicac', 'rendiment']);
    const dadosBancos = filtrarPorMes(dadosBancosRaw, mesSel);

    let picpayAplicado = 0;
    let recargapayAplicado = 0;
    let picpayRendimento = 0;
    let recargapayRendimento = 0;

    dadosBancos.forEach((item) => {
      if (!item || typeof item !== 'object') return;
      const tipo = String(item.tipo || '').toLowerCase();
      const banco = String(
        item.banco || item.instituicao || item.plataforma || item.conta || ''
      ).toLowerCase();
      const valor = Number(item.valor ?? item.saldo ?? item.aplicado ?? 0) || 0;
      const rendimentoExtra = Number(item.rendimento ?? item.lucro ?? item.juros ?? 0) || 0;

      const ehRecarga = banco.includes('recarga');
      const ehPicPay = banco.includes('picpay') || !ehRecarga;

      if (tipo.includes('rendiment')) {
        if (ehRecarga) recargapayRendimento += valor;
        else if (ehPicPay) picpayRendimento += valor;
      } else if (tipo.includes('aplicac') || tipo.includes('invest') || valor > 0) {
        if (ehRecarga) recargapayAplicado += valor;
        else if (ehPicPay) picpayAplicado += valor;
      }

      if (rendimentoExtra !== 0) {
        if (ehRecarga) recargapayRendimento += rendimentoExtra;
        else picpayRendimento += rendimentoExtra;
      }
    });

    const outrosItensRaw = [];
    const accId = obterAccountId();
    for (let i = 0; i < localStorage.length; i++) {
      const chave = localStorage.key(i);
      if (!chave) continue;
      const chaveLower = chave.toLowerCase();
      if (!pertenceContaAtiva(chave, accId)) continue;
      if (chaveLower.includes('lancamentos_bancos') || chaveLower.includes('emprest')) continue;
      if (
        chaveLower.includes('lancament') ||
        chaveLower.includes('cartao') ||
        chaveLower.includes('crédito') ||
        chaveLower.includes('credito') ||
        chaveLower.includes('divid') ||
        chaveLower.includes('despes') ||
        chaveLower.includes('transac')
      ) {
        const dado = lerJsonSeguro(chave);
        if (Array.isArray(dado)) outrosItensRaw.push(...dado);
        else if (dado && typeof dado === 'object') outrosItensRaw.push(dado);
      }
    }

    const lancamentosUnicos = deduplicarItens(outrosItensRaw);
    const lancamentos = filtrarPorMes(lancamentosUnicos, mesSel);

    let devoCartao = 0;
    let cartaoST = 0;
    let cartaoPP = 0;
    let cartaoMP = 0;

    lancamentos.forEach((item) => {
      if (!item || typeof item !== 'object') return;
      const tipo = String(item.tipo || item.categoria || item.natureza || '').toLowerCase();
      const classe = String(item.classe || '').toLowerCase();
      const cartao = String(
        item.cartao || item.formaPagamento || item.pagamento || item.origem || item.conta || ''
      ).toLowerCase();
      const valor = Math.abs(Number(item.valor ?? item.quantia ?? item.parcela ?? 0) || 0);

      const ehST = cartao.includes('st') || cartao.includes('7250');
      const ehPP = cartao.includes('pp') || cartao.includes('3023');
      const ehMP = cartao.includes('mp') || cartao.includes('2967');

      const temCartao =
        ehST ||
        ehPP ||
        ehMP ||
        Boolean(item.cartao) ||
        classe.includes('cartao') ||
        classe.includes('crédito') ||
        classe.includes('credito') ||
        tipo.includes('cartao') ||
        tipo.includes('crédito') ||
        tipo.includes('credito');

      if (temCartao) {
        devoCartao += valor;

        if (ehST) cartaoST += valor;
        else if (ehPP) cartaoPP += valor;
        else if (ehMP) cartaoMP += valor;
      }
    });

    const devoEmprestimos = calcularSaldoDevedorEmprestimos();
    const totalAplicado = picpayAplicado + recargapayAplicado;
    const rendimentoTotal = picpayRendimento + recargapayRendimento;
    const valorTotal = totalAplicado + rendimentoTotal;
    const totalPicpay = picpayAplicado + picpayRendimento;
    const totalRecargapay = recargapayAplicado + recargapayRendimento;
    const totalDevo = devoCartao + devoEmprestimos;
    const posicaoLiquida = valorTotal - totalDevo;

    const definirTexto = (id, texto) => {
      const el = document.getElementById(id);
      if (el) el.textContent = texto;
    };

    definirTexto('banco-total-aplicado', formatarMoeda(valorTotal));
    definirTexto('banco-aplicado-picpay', formatarMoeda(totalPicpay));
    definirTexto('banco-aplicado-recargapay', formatarMoeda(totalRecargapay));

    definirTexto('banco-rendimento-total', formatarMoeda(rendimentoTotal, true));
    definirTexto('banco-rendimento-picpay', formatarMoeda(picpayRendimento, true));
    definirTexto('banco-rendimento-recargapay', formatarMoeda(recargapayRendimento, true));

    definirTexto('banco-total-devo', formatarMoeda(totalDevo));
    definirTexto('banco-devo-cartao', formatarMoeda(devoCartao));
    definirTexto('banco-devo-emprestimos', formatarMoeda(devoEmprestimos));

    definirTexto('banco-posicao-liquida', formatarMoeda(posicaoLiquida));

    definirTexto('banco-cartao-st', formatarMoeda(cartaoST));
    definirTexto('banco-cartao-pp', formatarMoeda(cartaoPP));
    definirTexto('banco-cartao-mp', formatarMoeda(cartaoMP));
  }

  function iniciarBanco() {
    injetarEstilosBanco();

    const inputMes = document.getElementById('banco-mes-ref');
    const btnMesAtual = document.getElementById('banco-btn-mes-atual');
    const btnVoltar = document.getElementById('banco-btn-voltar');

    if (inputMes && !inputMes.value) {
      inputMes.value = obterMesAtual();
    }

    async function carregarDadosDaNuvem() {
      if (window.ArmazenamentoConta) {
        try {
          await window.ArmazenamentoConta.iniciarFirebase();
          await window.ArmazenamentoConta.sincronizarTudo([
            'minhas_financas_credito',
            'minhas_financas_lancamentos_bancos',
            'minhas_financas_emprestimos'
          ]);
        } catch (erro) {
          console.warn('[Banco] Falha ao sincronizar dados com Firestore:', erro);
        }
      }
      calcularTotaisBanco();
    }

    calcularTotaisBanco();
    carregarDadosDaNuvem();

    if (inputMes) {
      inputMes.addEventListener('change', calcularTotaisBanco);
    }
    if (btnMesAtual) {
      btnMesAtual.addEventListener('click', function () {
        if (inputMes) inputMes.value = obterMesAtual();
        calcularTotaisBanco();
      });
    }
    if (btnVoltar) {
      btnVoltar.addEventListener('click', function () {
        if (typeof window.voltarPainel === 'function') {
          window.voltarPainel();
        } else {
          window.location.href = 'painel.html';
        }
      });
    }
    window.addEventListener('storage', calcularTotaisBanco);
    window.atualizarTelaBanco = calcularTotaisBanco;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciarBanco);
  } else {
    iniciarBanco();
  }
})();