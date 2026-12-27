const CHAVE_EMPRESTIMOS_BASE = 'minhas_financas_emprestimos';

const formEmprestimo = document.getElementById('form-emprestimo');
const inputDescricaoEmp = document.getElementById('descricao-emprestimo');
const selectBancoEmp = document.getElementById('banco-emprestimo');
const inputDataEmp = document.getElementById('data-emprestimo');
const inputValorEmp = document.getElementById('valor-emprestimo');
const inputParcelasEmp = document.getElementById('parcelas-emprestimo');

const btnVoltarEmp =
  document.getElementById('btn-voltar-emprestimo') ||
  document.getElementById('btn-voltar') ||
  document.querySelector('.btn-voltar');

const totalEmprestadoEl = document.getElementById('total-emprestado');
const totalPagoEl = document.getElementById('total-pago');
const saldoDevedorEl = document.getElementById('saldo-devedor');
const listaEmprestimos = document.getElementById('lista-emprestimos');

const modalParcela = document.getElementById('modal-parcela');
const formEditarParcela = document.getElementById('form-editar-parcela');
const btnFecharModalParcela = document.getElementById('btn-fechar-modal-parcela');
const btnCancelarParcela = document.getElementById('btn-cancelar-parcela');
const infoParcelaModal = document.getElementById('info-parcela-modal');
const editParcelaValor = document.getElementById('edit-parcela-valor');
const editParcelaVencimento = document.getElementById('edit-parcela-vencimento');
const editParcelaStatus = document.getElementById('edit-parcela-status');

let emprestimos = [];
let contextoParcelaEdicao = null; // { emprestimoId, parcelaId }

function obterHojeISO() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const dia = String(hoje.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

function adicionarMesesISO(dataISO, deslocamentoMeses) {
  if (!dataISO || !dataISO.includes('-')) return obterHojeISO();
  const [anoStr, mesStr, diaStr] = dataISO.split('-');
  const anoBase = Number(anoStr);
  const mesBase = Number(mesStr) - 1 + Number(deslocamentoMeses || 0);
  const diaBase = Number(diaStr) || 1;

  const primeiroDia = new Date(anoBase, mesBase, 1);
  const ultimoDiaDoMes = new Date(primeiroDia.getFullYear(), primeiroDia.getMonth() + 1, 0).getDate();
  const diaFinal = Math.min(diaBase, ultimoDiaDoMes);

  const anoFinal = primeiroDia.getFullYear();
  const mesFinal = String(primeiroDia.getMonth() + 1).padStart(2, '0');
  const diaFormatado = String(diaFinal).padStart(2, '0');
  return `${anoFinal}-${mesFinal}-${diaFormatado}`;
}

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

function formatarDataBR(dataISO) {
  if (!dataISO || !dataISO.includes('-')) return dataISO || '';
  const [ano, mes, dia] = dataISO.split('-');
  return `${dia}/${mes}/${ano}`;
}

function gerarParcelasIniciais(emp) {
  const qtd = Math.max(1, Number(emp.qtdParcelas || 1));
  const total = Number(emp.valorTotal || 0);
  const valorBase = Number((total / qtd).toFixed(2));
  const diferencaCentavos = Number((total - valorBase * qtd).toFixed(2));
  const pagasAntigas = Math.min(qtd, Math.max(0, Number(emp.parcelasPagas || 0)));

  const parcelas = [];
  for (let i = 0; i < qtd; i += 1) {
    const ajuste = i === qtd - 1 ? diferencaCentavos : 0;
    parcelas.push({
      id: `${emp.id}_p_${i + 1}`,
      numero: i + 1,
      totalParcelas: qtd,
      valor: Number((valorBase + ajuste).toFixed(2)),
      vencimento: adicionarMesesISO(emp.data, i),
      paga: i < pagasAntigas
    });
  }
  return parcelas;
}

function normalizarEmprestimo(emp) {
  if (Array.isArray(emp.parcelas) && emp.parcelas.length > 0) {
    return {
      ...emp,
      banco: emp.banco || 'Mercado Pago',
      parcelas: emp.parcelas.map((p, idx) => ({
        ...p,
        numero: p.numero || idx + 1,
        totalParcelas: p.totalParcelas || emp.parcelas.length,
        valor: Number(p.valor || 0),
        paga: Boolean(p.paga)
      }))
    };
  }

  return {
    ...emp,
    banco: emp.banco || 'Mercado Pago',
    parcelas: gerarParcelasIniciais(emp)
  };
}

function carregarEmprestimos() {
  let dados = [];
  if (window.ArmazenamentoConta) {
    dados = window.ArmazenamentoConta.lerDadosConta(CHAVE_EMPRESTIMOS_BASE, []);
  } else {
    try {
      dados = JSON.parse(localStorage.getItem(CHAVE_EMPRESTIMOS_BASE) || '[]');
    } catch {
      dados = [];
    }
  }

  emprestimos = Array.isArray(dados) ? dados.map(normalizarEmprestimo) : [];
}

function salvarEmprestimos() {
  if (window.ArmazenamentoConta) {
    window.ArmazenamentoConta.salvarDadosConta(CHAVE_EMPRESTIMOS_BASE, emprestimos);
    return;
  }
  localStorage.setItem(CHAVE_EMPRESTIMOS_BASE, JSON.stringify(emprestimos));
}

function calcularTotaisContrato(emp) {
  const parcelas = Array.isArray(emp.parcelas) ? emp.parcelas : [];
  const valorContrato = parcelas.reduce((acc, p) => acc + Number(p.valor || 0), 0);
  const valorPago = parcelas
    .filter((p) => p.paga)
    .reduce((acc, p) => acc + Number(p.valor || 0), 0);
  const saldoDevedor = parcelas
    .filter((p) => !p.paga)
    .reduce((acc, p) => acc + Number(p.valor || 0), 0);

  return { valorContrato, valorPago, saldoDevedor };
}

function renderizarEmprestimos() {
  let totalGeralEmprestado = 0;
  let totalGeralPago = 0;
  let totalGeralDevedor = 0;

  emprestimos.forEach((emp) => {
    const totais = calcularTotaisContrato(emp);
    totalGeralEmprestado += totais.valorContrato;
    totalGeralPago += totais.valorPago;
    totalGeralDevedor += totais.saldoDevedor;
  });

  if (totalEmprestadoEl) totalEmprestadoEl.textContent = formatarMoeda(totalGeralEmprestado);
  if (totalPagoEl) totalPagoEl.textContent = formatarMoeda(totalGeralPago);
  if (saldoDevedorEl) saldoDevedorEl.textContent = formatarMoeda(totalGeralDevedor);

  if (!listaEmprestimos) return;
  listaEmprestimos.innerHTML = '';

  if (emprestimos.length === 0) {
    const vazio = document.createElement('li');
    vazio.className = 'item-vazio';
    vazio.textContent = 'Nenhum empréstimo lançado nesta conta.';
    listaEmprestimos.appendChild(vazio);
    return;
  }

  emprestimos.forEach((emp) => {
    const totais = calcularTotaisContrato(emp);
    const li = document.createElement('li');
    li.className = 'card-contrato';

    const parcelasHtml = emp.parcelas
      .map(
        (p) => `
          <div class="linha-parcela ${p.paga ? 'parcela-paga' : 'parcela-pendente'}">
            <span class="parcela-num">${p.numero}/${p.totalParcelas}</span>
            <span class="parcela-venc">Venc.: ${formatarDataBR(p.vencimento)}</span>
            <span class="parcela-valor">${formatarMoeda(p.valor)}</span>
            <span class="parcela-status">${p.paga ? 'Paga' : 'Pendente'}</span>
            <span class="parcela-acoes">
              <button
                type="button"
                class="btn-acao btn-editar-parcela"
                data-emp-id="${emp.id}"
                data-parc-id="${p.id}"
                title="Editar valor ou status desta parcela"
              >✎ Editar</button>
              <button
                type="button"
                class="btn-acao btn-toggle-paga"
                data-emp-id="${emp.id}"
                data-parc-id="${p.id}"
                title="${p.paga ? 'Marcar como pendente' : 'Marcar como paga'}"
              >${p.paga ? '↺' : '✓'}</button>
            </span>
          </div>
        `
      )
      .join('');

    li.innerHTML = `
      <div class="topo-contrato">
        <div class="info-contrato">
          <strong>${emp.descricao}</strong>
          <span class="badge-banco">${emp.banco || 'Mercado Pago'}</span>
          <span class="data-contrato">Início: ${formatarDataBR(emp.data)}</span>
        </div>
        <div class="resumo-contrato">
          <span>Restante: <strong>${formatarMoeda(totais.saldoDevedor)}</strong></span>
          <button type="button" class="btn-acao btn-excluir-contrato" data-emp-id="${emp.id}" title="Excluir contrato">✕</button>
        </div>
      </div>
      <div class="lista-parcelas">
        ${parcelasHtml}
      </div>
    `;

    listaEmprestimos.appendChild(li);
  });
}

function abrirModalParcela(empId, parcId) {
  const emp = emprestimos.find((item) => String(item.id) === String(empId));
  if (!emp || !Array.isArray(emp.parcelas)) return;

  const parc = emp.parcelas.find((item) => String(item.id) === String(parcId));
  if (!parc || !modalParcela) return;

  contextoParcelaEdicao = { emprestimoId: emp.id, parcelaId: parc.id };

  if (infoParcelaModal) {
    infoParcelaModal.textContent = `${emp.descricao} (${emp.banco}) — Parcela ${parc.numero}/${parc.totalParcelas}`;
  }
  if (editParcelaValor) editParcelaValor.value = Number(parc.valor || 0).toFixed(2);
  if (editParcelaVencimento) editParcelaVencimento.value = parc.vencimento || obterHojeISO();
  if (editParcelaStatus) editParcelaStatus.value = parc.paga ? 'paga' : 'pendente';

  modalParcela.classList.remove('oculto');
}

function fecharModalParcela() {
  contextoParcelaEdicao = null;
  if (modalParcela) {
    modalParcela.classList.add('oculto');
  }
}

if (btnVoltarEmp) {
  btnVoltarEmp.addEventListener('click', (evento) => {
    evento.preventDefault();
    window.location.href = 'painel.html';
  });
}

if (inputDataEmp && !inputDataEmp.value) {
  inputDataEmp.value = obterHojeISO();
}

if (formEmprestimo) {
  formEmprestimo.addEventListener('submit', (evento) => {
    evento.preventDefault();

    const descricao = inputDescricaoEmp ? inputDescricaoEmp.value.trim() : '';
    const banco = selectBancoEmp ? selectBancoEmp.value : 'Mercado Pago';
    const data = inputDataEmp ? inputDataEmp.value : obterHojeISO();
    const valorTotal = Number(inputValorEmp ? inputValorEmp.value : 0);
    const qtdParcelas = Math.max(1, Number(inputParcelasEmp ? inputParcelasEmp.value : 1));

    if (!descricao || !data || !(valorTotal > 0)) return;

    const novoEmp = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      descricao,
      banco,
      data,
      valorTotal,
      qtdParcelas
    };
    novoEmp.parcelas = gerarParcelasIniciais(novoEmp);

    emprestimos.unshift(novoEmp);
    salvarEmprestimos();

    formEmprestimo.reset();
    if (selectBancoEmp) selectBancoEmp.value = banco;
    if (inputDataEmp) inputDataEmp.value = data;
    if (inputParcelasEmp) inputParcelasEmp.value = '1';

    renderizarEmprestimos();
  });
}

if (listaEmprestimos) {
  listaEmprestimos.addEventListener('click', (evento) => {
    const botao = evento.target.closest('button');
    if (!botao) return;

    const empId = botao.getAttribute('data-emp-id');
    const parcId = botao.getAttribute('data-parc-id');
    if (!empId) return;

    if (botao.classList.contains('btn-excluir-contrato')) {
      emprestimos = emprestimos.filter((emp) => String(emp.id) !== String(empId));
      salvarEmprestimos();
      renderizarEmprestimos();
      return;
    }

    if (!parcId) return;

    if (botao.classList.contains('btn-editar-parcela')) {
      abrirModalParcela(empId, parcId);
      return;
    }

    if (botao.classList.contains('btn-toggle-paga')) {
      emprestimos = emprestimos.map((emp) => {
        if (String(emp.id) !== String(empId)) return emp;
        return {
          ...emp,
          parcelas: emp.parcelas.map((p) =>
            String(p.id) === String(parcId) ? { ...p, paga: !p.paga } : p
          )
        };
      });
      salvarEmprestimos();
      renderizarEmprestimos();
    }
  });
}

if (btnFecharModalParcela) {
  btnFecharModalParcela.addEventListener('click', fecharModalParcela);
}
if (btnCancelarParcela) {
  btnCancelarParcela.addEventListener('click', fecharModalParcela);
}
if (modalParcela) {
  modalParcela.addEventListener('click', (evento) => {
    if (evento.target === modalParcela) {
      fecharModalParcela();
    }
  });
}

if (formEditarParcela) {
  formEditarParcela.addEventListener('submit', (evento) => {
    evento.preventDefault();
    if (!contextoParcelaEdicao) return;

    const novoValor = Number(editParcelaValor ? editParcelaValor.value : 0);
    const novoVencimento = editParcelaVencimento ? editParcelaVencimento.value : obterHojeISO();
    const novoStatus = editParcelaStatus ? editParcelaStatus.value : 'pendente';

    if (Number.isNaN(novoValor) || novoValor < 0) return;

    const { emprestimoId, parcelaId } = contextoParcelaEdicao;

    emprestimos = emprestimos.map((emp) => {
      if (String(emp.id) !== String(emprestimoId)) return emp;
      return {
        ...emp,
        parcelas: emp.parcelas.map((p) => {
          if (String(p.id) !== String(parcelaId)) return p;
          return {
            ...p,
            valor: Number(novoValor.toFixed(2)),
            vencimento: novoVencimento,
            paga: novoStatus === 'paga'
          };
        })
      };
    });

    salvarEmprestimos();
    fecharModalParcela();
    renderizarEmprestimos();
  });
}

async function iniciarSincronizacao() {
  carregarEmprestimos();
  renderizarEmprestimos();

  if (window.ArmazenamentoConta) {
    await window.ArmazenamentoConta.iniciarFirebase();
    emprestimos = await window.ArmazenamentoConta.lerDadosContaAsync(CHAVE_EMPRESTIMOS_BASE, []);
    emprestimos = Array.isArray(emprestimos)
      ? emprestimos.map(normalizarEmprestimo)
      : [];
    renderizarEmprestimos();
  }
}

iniciarSincronizacao().catch((erro) => {
  console.warn("[Emprestimos] Falha ao sincronizar com Firestore:", erro);
});