const CHAVE_BANCOS_BASE = 'minhas_financas_lancamentos_bancos';

const formAplicacao = document.getElementById('form-aplicacao');
const selectBanco = document.getElementById('banco');
const inputValorAplicado = document.getElementById('valor-aplicado');
const inputRendeuDia = document.getElementById('rendeu-dia');
const inputDataRendimento = document.getElementById('data-rendimento');

const filtroMes = document.getElementById('filtro-mes');
const filtroBanco = document.getElementById('filtro-banco');
const btnMesAtual = document.getElementById('btn-mes-atual');
const btnVoltar = document.getElementById('btn-voltar');
const legendaMes = document.getElementById('legenda-mes');

const valorTotalGeralEl = document.getElementById('valor-total-geral');
const totalPicpayEl = document.getElementById('total-picpay');
const totalRecargapayEl = document.getElementById('total-recargapay');

const totalAplicadoEl = document.getElementById('total-aplicado');
const saldoPicpayEl = document.getElementById('saldo-picpay');
const saldoRecargapayEl = document.getElementById('saldo-recargapay');

const rendimentoTotalEl = document.getElementById('rendimento-total');
const rendimentoPicpayEl = document.getElementById('rendimento-picpay');
const rendimentoRecargapayEl = document.getElementById('rendimento-recargapay');
const rendimentoMesEl = document.getElementById('rendimento-mes');

const listaRendimentos = document.getElementById('lista-rendimentos');

const modalEditar = document.getElementById('modal-editar');
const formEditar = document.getElementById('form-editar');
const btnFecharModal = document.getElementById('btn-fechar-modal');
const btnCancelarEdicao = document.getElementById('btn-cancelar-edicao');
const editTipo = document.getElementById('edit-tipo');
const editBanco = document.getElementById('edit-banco');
const editValor = document.getElementById('edit-valor');
const editData = document.getElementById('edit-data');

let lancamentos = [];
let idEmEdicao = null;

function obterMesAtual() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  return `${ano}-${mes}`;
}

function obterHojeISO() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const dia = String(hoje.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

function formatarSinalMoeda(valor) {
  const num = Number(valor || 0);
  if (num < 0) {
    return `- ${formatarMoeda(Math.abs(num))}`;
  }
  return `+ ${formatarMoeda(num)}`;
}

function formatarDataBR(dataISO) {
  if (!dataISO || !dataISO.includes('-')) return dataISO || '';
  const [ano, mes, dia] = dataISO.split('-');
  return `${dia}/${mes}/${ano}`;
}

function obterMesDeData(dataISO) {
  if (!dataISO || dataISO.length < 7) return '';
  return dataISO.slice(0, 7);
}

function formatarLegendaMes(mesStr) {
  if (!mesStr || !mesStr.includes('-')) return 'Todos os meses';
  const [ano, mes] = mesStr.split('-');
  const data = new Date(Number(ano), Number(mes) - 1, 1);
  const nomeMes = data.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  return `Referência: ${nomeMes.charAt(0).toUpperCase() + nomeMes.slice(1)}`;
}

function carregarLancamentos() {
  if (window.ArmazenamentoConta) {
    const dados = window.ArmazenamentoConta.lerDadosConta(CHAVE_BANCOS_BASE, []);
    lancamentos = Array.isArray(dados) ? dados : [];
    return;
  }
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_BANCOS_BASE) || '[]');
    lancamentos = Array.isArray(dados) ? dados : [];
  } catch {
    lancamentos = [];
  }
}

function salvarLancamentos() {
  if (window.ArmazenamentoConta) {
    window.ArmazenamentoConta.salvarDadosConta(CHAVE_BANCOS_BASE, lancamentos);
    return;
  }
  localStorage.setItem(CHAVE_BANCOS_BASE, JSON.stringify(lancamentos));
}

function atualizarResumoELista() {
  const mesSelecionado = filtroMes ? filtroMes.value : '';
  const bancoSelecionado = filtroBanco ? filtroBanco.value : 'todos';

  if (legendaMes) {
    legendaMes.textContent = formatarLegendaMes(mesSelecionado);
  }

  let saldoPicpay = 0;
  let saldoRecargapay = 0;
  let rendPicpay = 0;
  let rendRecargapay = 0;
  let rendNoMes = 0;

  lancamentos.forEach((item) => {
    const valor = Number(item.valor || 0);
    const banco = item.banco === 'RecargaPay' ? 'RecargaPay' : 'PicPay';
    const mesItem = obterMesDeData(item.data);

    if (item.tipo === 'aplicacao') {
      if (banco === 'PicPay') saldoPicpay += valor;
      else saldoRecargapay += valor;
    } else if (item.tipo === 'rendimento') {
      if (banco === 'PicPay') rendPicpay += valor;
      else rendRecargapay += valor;

      if (!mesSelecionado || mesItem === mesSelecionado) {
        rendNoMes += valor;
      }
    }
  });

  const totalAplicado = saldoPicpay + saldoRecargapay;
  const rendimentoTotal = rendPicpay + rendRecargapay;
  const valorTotalGeral = totalAplicado + rendimentoTotal;
  const totalPicpay = saldoPicpay + rendPicpay;
  const totalRecargapay = saldoRecargapay + rendRecargapay;

  if (valorTotalGeralEl) valorTotalGeralEl.textContent = formatarMoeda(valorTotalGeral);
  if (totalPicpayEl) totalPicpayEl.textContent = formatarMoeda(totalPicpay);
  if (totalRecargapayEl) totalRecargapayEl.textContent = formatarMoeda(totalRecargapay);

  if (totalAplicadoEl) totalAplicadoEl.textContent = formatarMoeda(totalAplicado);
  if (saldoPicpayEl) saldoPicpayEl.textContent = formatarMoeda(saldoPicpay);
  if (saldoRecargapayEl) saldoRecargapayEl.textContent = formatarMoeda(saldoRecargapay);

  if (rendimentoTotalEl) rendimentoTotalEl.textContent = formatarSinalMoeda(rendimentoTotal);
  if (rendimentoPicpayEl) rendimentoPicpayEl.textContent = formatarSinalMoeda(rendPicpay);
  if (rendimentoRecargapayEl) rendimentoRecargapayEl.textContent = formatarSinalMoeda(rendRecargapay);
  if (rendimentoMesEl) rendimentoMesEl.textContent = `No mês: ${formatarSinalMoeda(rendNoMes)}`;

  const itensFiltrados = lancamentos.filter((item) => {
    const passaMes = !mesSelecionado || obterMesDeData(item.data) === mesSelecionado;
    const bancoItem = item.banco === 'RecargaPay' ? 'RecargaPay' : 'PicPay';
    const passaBanco = bancoSelecionado === 'todos' || bancoItem === bancoSelecionado;
    return passaMes && passaBanco;
  });

  itensFiltrados.sort((a, b) => String(b.data || '').localeCompare(String(a.data || '')));

  if (!listaRendimentos) return;
  listaRendimentos.innerHTML = '';

  if (itensFiltrados.length === 0) {
    const vazio = document.createElement('li');
    vazio.className = 'item-vazio';
    vazio.textContent = 'Nenhum lançamento registrado para o filtro selecionado.';
    listaRendimentos.appendChild(vazio);
    return;
  }

  itensFiltrados.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'item-transacao';

    const ehRendimento = item.tipo === 'rendimento';
    const nomeTipo = ehRendimento ? 'Rendimento' : 'Aplicação';
    const valorFormatado = ehRendimento
      ? formatarSinalMoeda(item.valor)
      : formatarMoeda(item.valor);

    li.innerHTML = `
      <span class="col-tipo">${nomeTipo}</span>
      <span class="col-banco">${item.banco}</span>
      <span class="col-data">${formatarDataBR(item.data)}</span>
      <span class="col-valor-rendimento ${ehRendimento ? 'destaque-verde' : ''}">${valorFormatado}</span>
      <span class="acoes-item">
        <button type="button" class="btn-acao btn-editar" data-id="${item.id}" title="Editar">✎</button>
        <button type="button" class="btn-acao btn-excluir" data-id="${item.id}" title="Excluir">✕</button>
      </span>
    `;

    listaRendimentos.appendChild(li);
  });
}

function abrirModalEdicao(id) {
  const item = lancamentos.find((l) => String(l.id) === String(id));
  if (!item || !modalEditar) return;

  idEmEdicao = item.id;
  if (editTipo) editTipo.value = item.tipo || 'aplicacao';
  if (editBanco) editBanco.value = item.banco || 'PicPay';
  if (editValor) editValor.value = item.valor ?? '';
  if (editData) editData.value = item.data || '';

  modalEditar.classList.remove('oculto');
}

function fecharModalEdicao() {
  idEmEdicao = null;
  if (modalEditar) {
    modalEditar.classList.add('oculto');
  }
}

if (filtroMes) {
  filtroMes.value = obterMesAtual();
  filtroMes.addEventListener('change', atualizarResumoELista);
}

if (filtroBanco) {
  filtroBanco.addEventListener('change', atualizarResumoELista);
}

if (btnMesAtual && filtroMes) {
  btnMesAtual.addEventListener('click', () => {
    filtroMes.value = obterMesAtual();
    atualizarResumoELista();
  });
}

if (btnVoltar) {
  btnVoltar.addEventListener('click', () => {
    window.location.href = 'painel.html';
  });
}

if (inputDataRendimento && !inputDataRendimento.value) {
  inputDataRendimento.value = obterHojeISO();
}

if (formAplicacao) {
  formAplicacao.addEventListener('submit', (evento) => {
    evento.preventDefault();

    const banco = selectBanco ? selectBanco.value : 'PicPay';
    const valorAplicado = Number(inputValorAplicado && inputValorAplicado.value !== '' ? inputValorAplicado.value : 0);
    const rendeuDia = Number(inputRendeuDia && inputRendeuDia.value !== '' ? inputRendeuDia.value : 0);
    const data = inputDataRendimento ? inputDataRendimento.value : '';

    if (!data || (valorAplicado === 0 && rendeuDia === 0)) return;

    if (valorAplicado !== 0) {
      lancamentos.push({
        id: `${Date.now()}_ap_${Math.random().toString(36).slice(2, 6)}`,
        tipo: 'aplicacao',
        banco,
        valor: valorAplicado,
        data
      });
    }

    if (rendeuDia !== 0) {
      lancamentos.push({
        id: `${Date.now()}_rd_${Math.random().toString(36).slice(2, 6)}`,
        tipo: 'rendimento',
        banco,
        valor: rendeuDia,
        data
      });
    }

    salvarLancamentos();

    const mesItem = obterMesDeData(data);
    if (filtroMes && mesItem) {
      filtroMes.value = mesItem;
    }

    formAplicacao.reset();
    if (selectBanco) selectBanco.value = banco;
    if (inputDataRendimento) inputDataRendimento.value = data || obterHojeISO();

    atualizarResumoELista();
  });
}

if (listaRendimentos) {
  listaRendimentos.addEventListener('click', (evento) => {
    const alvo = evento.target.closest('button');
    if (!alvo) return;

    const id = alvo.getAttribute('data-id');
    if (!id) return;

    if (alvo.classList.contains('btn-editar')) {
      abrirModalEdicao(id);
    } else if (alvo.classList.contains('btn-excluir')) {
      lancamentos = lancamentos.filter((l) => String(l.id) !== String(id));
      salvarLancamentos();
      atualizarResumoELista();
    }
  });
}

if (btnFecharModal) btnFecharModal.addEventListener('click', fecharModalEdicao);
if (btnCancelarEdicao) btnCancelarEdicao.addEventListener('click', fecharModalEdicao);

if (modalEditar) {
  modalEditar.addEventListener('click', (evento) => {
    if (evento.target === modalEditar) {
      fecharModalEdicao();
    }
  });
}

if (formEditar) {
  formEditar.addEventListener('submit', (evento) => {
    evento.preventDefault();
    if (!idEmEdicao) return;

    const tipo = editTipo ? editTipo.value : 'aplicacao';
    const banco = editBanco ? editBanco.value : 'PicPay';
    const valor = Number(editValor ? editValor.value : 0);
    const data = editData ? editData.value : '';

    if (!data || Number.isNaN(valor) || valor === 0) return;

    lancamentos = lancamentos.map((item) => {
      if (String(item.id) !== String(idEmEdicao)) return item;
      return {
        ...item,
        tipo,
        banco,
        valor,
        data
      };
    });

    salvarLancamentos();
    fecharModalEdicao();
    atualizarResumoELista();
  });
}

async function iniciarSincronizacao() {
  carregarLancamentos();
  atualizarResumoELista();

  if (window.ArmazenamentoConta) {
    await window.ArmazenamentoConta.iniciarFirebase();
    lancamentos = await window.ArmazenamentoConta.lerDadosContaAsync(CHAVE_BANCOS_BASE, []);
    atualizarResumoELista();
  }
}

iniciarSincronizacao().catch((erro) => {
  console.warn("[Aplicacoes] Falha ao sincronizar com Firestore:", erro);
});