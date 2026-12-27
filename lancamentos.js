const CHAVE_CREDITO_BASE = 'minhas_financas_credito';

const formTransacao = document.getElementById('form-transacao');
const inputDescricao = document.getElementById('descricao');
const inputDataCompra = document.getElementById('data-compra');
const selectClasse = document.getElementById('classe');
const selectCartao = document.getElementById('cartao');
const inputValor = document.getElementById('valor');
const checkParcelada = document.getElementById('compra-parcelada');
const selectQtdParcelas = document.getElementById('qtd-parcelas');

const filtroMes = document.getElementById('filtro-mes');
const btnMesAtual = document.getElementById('btn-mes-atual');
const btnVoltar = document.getElementById('btn-voltar');
const selectFiltroCartao = document.getElementById('filtro-cartao');
const legendaMes = document.getElementById('legenda-mes');
const totalSaidasEl = document.getElementById('total-saidas');
const listaTransacoes = document.getElementById('lista-transacoes');

const modalEditar = document.getElementById('modal-editar');
const formEditar = document.getElementById('form-editar');
const btnFecharModal = document.getElementById('btn-fechar-modal');
const btnCancelarEdicao = document.getElementById('btn-cancelar-edicao');
const editDescricao = document.getElementById('edit-descricao');
const editData = document.getElementById('edit-data');
const editClasse = document.getElementById('edit-classe');
const editCartao = document.getElementById('edit-cartao');
const editValor = document.getElementById('edit-valor');
const editParcelada = document.getElementById('edit-parcelada');
const editQtdParcelas = document.getElementById('edit-qtd-parcelas');

let transacoes = [];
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

function carregarTransacoes() {
  if (window.ArmazenamentoConta) {
    const dados = window.ArmazenamentoConta.lerDadosConta(CHAVE_CREDITO_BASE, []);
    transacoes = Array.isArray(dados) ? dados : [];
    return;
  }
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_CREDITO_BASE) || '[]');
    transacoes = Array.isArray(dados) ? dados : [];
  } catch {
    transacoes = [];
  }
}

function salvarTransacoes() {
  if (window.ArmazenamentoConta) {
    window.ArmazenamentoConta.salvarDadosConta(CHAVE_CREDITO_BASE, transacoes);
    return;
  }
  localStorage.setItem(CHAVE_CREDITO_BASE, JSON.stringify(transacoes));
}

function expandirLancamentosNoMes(item, mesSelecionado) {
  const valorTotal = Number(item.valor || 0);
  const parcelada = Boolean(item.parcelada);
  const qtdParcelas = parcelada ? Math.max(2, Number(item.qtdParcelas || 2)) : 1;
  const mesInicio = obterMesDeData(item.data);

  if (!mesSelecionado) {
    return [{
      ...item,
      valorExibido: valorTotal,
      infoParcela: parcelada ? `${qtdParcelas}x` : ''
    }];
  }

  if (!parcelada || qtdParcelas <= 1) {
    if (mesInicio === mesSelecionado) {
      return [{
        ...item,
        valorExibido: valorTotal,
        infoParcela: ''
      }];
    }
    return [];
  }

  const [anoIni, mesIni] = mesInicio.split('-').map(Number);
  const [anoSel, mesSel] = mesSelecionado.split('-').map(Number);
  if (!anoIni || !mesIni || !anoSel || !mesSel) return [];

  const diffMeses = (anoSel - anoIni) * 12 + (mesSel - mesIni);
  if (diffMeses >= 0 && diffMeses < qtdParcelas) {
    const valorParcela = valorTotal / qtdParcelas;
    return [{
      ...item,
      valorExibido: valorParcela,
      infoParcela: `${diffMeses + 1}/${qtdParcelas}`
    }];
  }

  return [];
}

function passaFiltroCartao(item, filtroCartao) {
  const cartaoItem = (item.cartao || '').trim();
  if (!filtroCartao || filtroCartao === 'TODOS') return true;
  if (filtroCartao === 'SEM_CARTAO') return cartaoItem === '';
  return cartaoItem === filtroCartao;
}

function renderizarHistorico() {
  if (!listaTransacoes) return;

  const mesSelecionado = filtroMes ? filtroMes.value : '';
  const filtroCartao = selectFiltroCartao ? selectFiltroCartao.value : 'TODOS';

  if (legendaMes) {
    legendaMes.textContent = formatarLegendaMes(mesSelecionado);
  }

  const itensFiltrados = [];
  transacoes.forEach((item) => {
    if (!passaFiltroCartao(item, filtroCartao)) return;
    const expandidos = expandirLancamentosNoMes(item, mesSelecionado);
    expandidos.forEach((exp) => itensFiltrados.push(exp));
  });

  itensFiltrados.sort((a, b) => String(b.data || '').localeCompare(String(a.data || '')));

  const totalMes = itensFiltrados.reduce((acc, item) => acc + Number(item.valorExibido || 0), 0);
  if (totalSaidasEl) {
    totalSaidasEl.textContent = formatarMoeda(totalMes);
  }

  listaTransacoes.innerHTML = '';

  if (itensFiltrados.length === 0) {
    const vazio = document.createElement('li');
    vazio.className = 'item-vazio';
    vazio.textContent = 'Nenhum lançamento encontrado para este filtro.';
    listaTransacoes.appendChild(vazio);
    return;
  }

  itensFiltrados.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'item-transacao';

    const descTexto = item.infoParcela
      ? `${item.descricao} (${item.infoParcela})`
      : item.descricao;

    li.innerHTML = `
      <span class="col-titulo">${descTexto}</span>
      <span class="col-data">${formatarDataBR(item.data)}</span>
      <span class="col-classe">${item.classe || 'Sem classe'}</span>
      <span class="col-cartao">${item.cartao || 'Sem cartão'}</span>
      <span class="col-valor">${formatarMoeda(item.valorExibido)}</span>
      <span class="acoes-item">
        <button type="button" class="btn-acao btn-editar" data-id="${item.id}" title="Editar">✎</button>
        <button type="button" class="btn-acao btn-excluir" data-id="${item.id}" title="Excluir">✕</button>
      </span>
    `;

    listaTransacoes.appendChild(li);
  });
}

function abrirModalEdicao(id) {
  const item = transacoes.find((t) => String(t.id) === String(id));
  if (!item || !modalEditar) return;

  idEmEdicao = item.id;
  if (editDescricao) editDescricao.value = item.descricao || '';
  if (editData) editData.value = item.data || '';
  if (editClasse) editClasse.value = item.classe || '';
  if (editCartao) editCartao.value = item.cartao || '';
  if (editValor) editValor.value = item.valor || '';

  const parcelada = Boolean(item.parcelada);
  if (editParcelada) editParcelada.checked = parcelada;
  if (editQtdParcelas) {
    editQtdParcelas.value = String(item.qtdParcelas || 2);
    editQtdParcelas.classList.toggle('oculto', !parcelada);
  }

  modalEditar.classList.remove('oculto');
}

function fecharModalEdicao() {
  idEmEdicao = null;
  if (modalEditar) {
    modalEditar.classList.add('oculto');
  }
}

if (checkParcelada && selectQtdParcelas) {
  checkParcelada.addEventListener('change', () => {
    selectQtdParcelas.classList.toggle('oculto', !checkParcelada.checked);
  });
}

if (editParcelada && editQtdParcelas) {
  editParcelada.addEventListener('change', () => {
    editQtdParcelas.classList.toggle('oculto', !editParcelada.checked);
  });
}

if (filtroMes) {
  filtroMes.value = obterMesAtual();
  filtroMes.addEventListener('change', renderizarHistorico);
}

if (btnMesAtual && filtroMes) {
  btnMesAtual.addEventListener('click', () => {
    filtroMes.value = obterMesAtual();
    renderizarHistorico();
  });
}

if (selectFiltroCartao) {
  selectFiltroCartao.addEventListener('change', renderizarHistorico);
}

if (btnVoltar) {
  btnVoltar.addEventListener('click', () => {
    window.location.href = 'painel.html';
  });
}

if (inputDataCompra && !inputDataCompra.value) {
  inputDataCompra.value = obterHojeISO();
}

if (formTransacao) {
  formTransacao.addEventListener('submit', (evento) => {
    evento.preventDefault();

    const descricao = inputDescricao ? inputDescricao.value.trim() : '';
    const data = inputDataCompra ? inputDataCompra.value : '';
    const classe = selectClasse ? selectClasse.value : '';
    const cartao = selectCartao ? selectCartao.value : '';
    const valor = Number(inputValor ? inputValor.value : 0);
    const parcelada = Boolean(checkParcelada && checkParcelada.checked);
    const qtdParcelas = parcelada ? Number(selectQtdParcelas ? selectQtdParcelas.value : 2) : 1;

    if (!descricao || !data || !(valor > 0)) return;

    const novoItem = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      descricao,
      data,
      classe,
      cartao,
      valor,
      parcelada,
      qtdParcelas
    };

    transacoes.push(novoItem);
    salvarTransacoes();

    const mesItem = obterMesDeData(data);
    if (filtroMes && mesItem) {
      filtroMes.value = mesItem;
    }

    formTransacao.reset();
    if (inputDataCompra) inputDataCompra.value = data || obterHojeISO();
    if (selectQtdParcelas) selectQtdParcelas.classList.add('oculto');

    renderizarHistorico();
  });
}

if (listaTransacoes) {
  listaTransacoes.addEventListener('click', (evento) => {
    const alvo = evento.target.closest('button');
    if (!alvo) return;

    const id = alvo.getAttribute('data-id');
    if (!id) return;

    if (alvo.classList.contains('btn-editar')) {
      abrirModalEdicao(id);
    } else if (alvo.classList.contains('btn-excluir')) {
      transacoes = transacoes.filter((t) => String(t.id) !== String(id));
      salvarTransacoes();
      renderizarHistorico();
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

    const descricao = editDescricao ? editDescricao.value.trim() : '';
    const data = editData ? editData.value : '';
    const classe = editClasse ? editClasse.value : '';
    const cartao = editCartao ? editCartao.value : '';
    const valor = Number(editValor ? editValor.value : 0);
    const parcelada = Boolean(editParcelada && editParcelada.checked);
    const qtdParcelas = parcelada ? Number(editQtdParcelas ? editQtdParcelas.value : 2) : 1;

    if (!descricao || !data || !(valor > 0)) return;

    transacoes = transacoes.map((item) => {
      if (String(item.id) !== String(idEmEdicao)) return item;
      return {
        ...item,
        descricao,
        data,
        classe,
        cartao,
        valor,
        parcelada,
        qtdParcelas
      };
    });

    salvarTransacoes();
    fecharModalEdicao();
    renderizarHistorico();
  });
}

async function iniciarSincronizacao() {
  carregarTransacoes();
  renderizarHistorico();

  if (window.ArmazenamentoConta) {
    await window.ArmazenamentoConta.iniciarFirebase();
    transacoes = await window.ArmazenamentoConta.lerDadosContaAsync(CHAVE_CREDITO_BASE, []);
    renderizarHistorico();
  }
}

iniciarSincronizacao().catch((erro) => {
  console.warn("[Lancamentos] Falha ao sincronizar com Firestore:", erro);
});