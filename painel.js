const cardCredito = document.getElementById('card-credito');
const cardAplicacao = document.getElementById('card-aplicacao');
const btnSair = document.getElementById('btn-sair');

if (cardCredito) {
  cardCredito.addEventListener('click', () => {
    window.location.href = 'lancamentos.html?area=credito';
  });
}

if (cardAplicacao) {
  cardAplicacao.addEventListener('click', () => {
    window.location.href = 'aplicacoes.html';
  });
}

if (btnSair) {
  btnSair.addEventListener('click', () => {
    localStorage.removeItem('usuario_logado');
    window.location.href = 'index.html';
  });
}