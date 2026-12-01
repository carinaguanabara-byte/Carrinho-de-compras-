// ==========================
// VARIÁVEIS GLOBAIS
// ==========================

// Referências ao DOM (atribuídas após o carregamento da página)
let productList;
let cartList;

// Resumo do carrinho
let subtotalEl;
let freteEl;
let totalEl;
let checkoutTotalEl;
let precoDomicilioEl;
let radiosEntrega;

// Mini carrinho
let miniCart;
let cartCount;
let miniList;
let miniTotal;

// Checkout
let btnFinalizar;
let mensagemCompra;

// Estado do carrinho: cada item guarda só o id do produto e a quantidade
// Ex.: [{ id: 1, qtd: 2 }, { id: 3, qtd: 1 }]
let carrinho = [];

// Modo de entrega escolhido ("retirada" ou "domicilio")
let entrega = "retirada";

// Tarefas da lista de tarefas
let tarefas = [];

// Formata valores em reais (ex.: 1500 -> "R$ 1.500,00")
const formatarPreco = (valor) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });


// ==========================
// DADOS
// ==========================

// Lista de produtos simulando um "banco de dados" local
const produtos = [
  { id: 1, nome: "Smartphone", preco: 1500, imagem: "img/iphone.jpg",
    ref: "#21433254354532", cor: "Preto", extra: "128 GB" },
  { id: 2, nome: "Camiseta", preco: 80, imagem: "img/camisa.jpg",
    ref: "#21433253246353", cor: "Branca", extra: "Tamanho M" },
  { id: 3, nome: "Relógio", preco: 250, imagem: "img/relogio.jpg",
    ref: "#21433251187720", cor: "Prata", extra: "Pulseira de aço" }
];

// Custo de cada modo de entrega
const OPCOES_ENTREGA = {
  retirada: 0,
  domicilio: 19.9
};


// ==========================
// CÁLCULOS
// ==========================

// Junta cada item do carrinho com os dados completos do produto
function itensDetalhados() {
  return carrinho
    .map(item => ({ produto: produtos.find(p => p.id === item.id), qtd: item.qtd }))
    .filter(item => item.produto); // ignora ids que não existem mais
}

// Calcula subtotal, frete e total
function calcularTotais() {
  const subtotal = itensDetalhados()
    .reduce((soma, { produto, qtd }) => soma + produto.preco * qtd, 0);

  // Sem itens no carrinho, não há frete
  const frete = carrinho.length > 0 ? OPCOES_ENTREGA[entrega] : 0;

  return { subtotal, frete, total: subtotal + frete };
}


// ==========================
// RENDERIZAÇÃO DOS PRODUTOS
// ==========================

function renderizarProdutos() {

  productList.innerHTML = "";

  produtos.forEach(produto => {

    const card = document.createElement("div");
    card.classList.add("product-card");

    card.innerHTML = `
      <img src="${produto.imagem}" alt="${produto.nome}">
      <h3>${produto.nome}</h3>
      <p>${formatarPreco(produto.preco)}</p>
      <button type="button">Adicionar ao carrinho</button>
    `;

    card.querySelector("button").addEventListener("click", () => {
      adicionarAoCarrinho(produto.id);
    });

    productList.appendChild(card);
  });
}


// ==========================
// AÇÕES DO CARRINHO
// ==========================

// Adiciona um produto (ou soma +1 se ele já estiver no carrinho)
function adicionarAoCarrinho(id) {

  if (!produtos.some(p => p.id === id)) return;

  const existente = carrinho.find(item => item.id === id);

  if (existente) {
    existente.qtd += 1;
  } else {
    carrinho.push({ id, qtd: 1 });
  }

  // Limpa mensagem de compra anterior (se houver)
  mensagemCompra.textContent = "";

  salvarCarrinho();
}

// Soma ou subtrai quantidade (mínimo 1; para zerar, use o botão ×)
function alterarQuantidade(id, delta) {

  const item = carrinho.find(i => i.id === id);
  if (!item) return;

  item.qtd = Math.max(1, item.qtd + delta);

  salvarCarrinho();
}

// Remove o produto inteiro do carrinho
function removerDoCarrinho(id) {
  carrinho = carrinho.filter(item => item.id !== id);
  salvarCarrinho();
}


// ==========================
// RENDERIZAÇÃO DO CARRINHO PRINCIPAL
// ==========================

function renderizarCarrinho() {

  cartList.innerHTML = "";

  const itens = itensDetalhados();

  // Carrinho vazio: convida a escolher um produto
  if (itens.length === 0) {
    const vazio = document.createElement("li");
    vazio.className = "cart-empty";
    vazio.innerHTML = `Seu carrinho está vazio. <a href="#produtos">Escolha um produto</a>.`;
    cartList.appendChild(vazio);
  }

  itens.forEach(({ produto, qtd }) => {

    const li = document.createElement("li");
    li.className = "cart-item";

    li.innerHTML = `
      <div class="item-thumb"><img src="${produto.imagem}" alt="${produto.nome}"></div>

      <div class="item-info">
        <strong>${produto.nome}</strong>
        <span class="item-ref">${produto.ref}</span>
        <span class="item-meta">Cor: ${produto.cor} // <b>Extra:</b> ${produto.extra}</span>
      </div>

      <div class="item-price">${formatarPreco(produto.preco)}</div>

      <div class="item-qty">
        <button type="button" class="qty-btn" aria-label="Diminuir quantidade de ${produto.nome}"
          ${qtd <= 1 ? "disabled" : ""}>−</button>
        <span>${qtd}</span>
        <button type="button" class="qty-btn" aria-label="Aumentar quantidade de ${produto.nome}">+</button>
      </div>

      <div class="item-total">${formatarPreco(produto.preco * qtd)}</div>

      <button type="button" class="item-remove" aria-label="Remover ${produto.nome}">×</button>
    `;

    const [btnMenos, btnMais] = li.querySelectorAll(".qty-btn");

    btnMenos.addEventListener("click", () => alterarQuantidade(produto.id, -1));
    btnMais.addEventListener("click", () => alterarQuantidade(produto.id, +1));
    li.querySelector(".item-remove").addEventListener("click", () => removerDoCarrinho(produto.id));

    cartList.appendChild(li);
  });

  renderizarResumo();
}

// Atualiza subtotal, frete, total e o valor no botão de finalizar
function renderizarResumo() {

  const { subtotal, frete, total } = calcularTotais();

  subtotalEl.textContent = formatarPreco(subtotal);
  freteEl.textContent = frete === 0 ? "Grátis" : formatarPreco(frete);
  totalEl.textContent = formatarPreco(total);
  checkoutTotalEl.textContent = formatarPreco(total);
}


// ==========================
// MINI CARRINHO
// ==========================

function atualizarMiniCarrinho() {

  const itens = itensDetalhados();

  // O contador mostra a quantidade total de unidades
  cartCount.textContent = itens.reduce((soma, { qtd }) => soma + qtd, 0);

  miniList.innerHTML = "";

  itens.forEach(({ produto, qtd }) => {
    const li = document.createElement("li");
    li.textContent = `${produto.nome} × ${qtd} — ${formatarPreco(produto.preco * qtd)}`;
    miniList.appendChild(li);
  });

  miniTotal.textContent = `Total: ${formatarPreco(calcularTotais().total)}`;
}


// ==========================
// ENTREGA
// ==========================

function configurarEntrega() {

  // Mostra o valor real do frete no HTML (vem da mesma constante usada no cálculo)
  precoDomicilioEl.textContent = formatarPreco(OPCOES_ENTREGA.domicilio);

  // Marca o rádio correspondente à escolha salva
  radiosEntrega.forEach(radio => {
    radio.checked = radio.value === entrega;

    radio.addEventListener("change", () => {
      entrega = radio.value;

      try {
        localStorage.setItem("entrega", entrega);
      } catch (erro) {
        console.warn("Não foi possível salvar a entrega:", erro);
      }

      renderizarResumo();
      atualizarMiniCarrinho();
    });
  });
}


// ==========================
// FINALIZAR COMPRA
// ==========================

function finalizarCompra() {

  // Validação: carrinho vazio
  if (carrinho.length === 0) {
    mensagemCompra.textContent = "Seu carrinho está vazio. Adicione um produto para finalizar.";
    mensagemCompra.className = "erro";
    return;
  }

  // Limpa o carrinho e atualiza as telas
  carrinho = [];
  salvarCarrinho();

  // A mensagem vem depois de salvar, com o estado já consistente
  mensagemCompra.textContent = "Compra realizada com sucesso!";
  mensagemCompra.className = "sucesso";
}


// ==========================
// PERSISTÊNCIA (LOCALSTORAGE)
// ==========================

// Salva o carrinho no navegador e atualiza a interface
function salvarCarrinho() {

  try {
    localStorage.setItem("carrinho", JSON.stringify(carrinho));
  } catch (erro) {
    console.warn("Não foi possível salvar o carrinho:", erro);
  }

  renderizarCarrinho();
  atualizarMiniCarrinho();
}

// Valida e organiza os dados salvos.
// Também aceita o formato antigo (uma lista de produtos repetidos),
// somando as repetições em quantidades.
function normalizarCarrinho(lista) {

  const quantidades = new Map();

  lista.forEach(entrada => {
    const id = Number(entrada && entrada.id);
    if (!produtos.some(p => p.id === id)) return;

    const qtd = Number.isInteger(entrada.qtd) && entrada.qtd > 0 ? entrada.qtd : 1;
    quantidades.set(id, (quantidades.get(id) || 0) + qtd);
  });

  return [...quantidades].map(([id, qtd]) => ({ id, qtd }));
}

function carregarCarrinho() {

  try {
    const salvo = JSON.parse(localStorage.getItem("carrinho"));
    return Array.isArray(salvo) ? normalizarCarrinho(salvo) : [];
  } catch (erro) {
    return [];
  }
}

function carregarEntrega() {

  try {
    const salva = localStorage.getItem("entrega");
    return salva in OPCOES_ENTREGA ? salva : "retirada";
  } catch (erro) {
    return "retirada";
  }
}


// ==========================
// FORMULÁRIO DE CONTATO
// ==========================

function configurarFormulario() {

  const formulario = document.getElementById("formulario");
  const inputNome = document.getElementById("nome");
  const inputEmail = document.getElementById("email");
  const mensagem = document.getElementById("mensagem");

  formulario.addEventListener("submit", (evento) => {

    // Impede o recarregamento da página
    evento.preventDefault();

    const nome = inputNome.value.trim();
    const email = inputEmail.value.trim();

    if (nome === "" || email === "") {
      mensagem.textContent = "Preencha nome e email.";
      mensagem.className = "erro";
      return;
    }

    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!emailValido) {
      mensagem.textContent = "Digite um email válido.";
      mensagem.className = "erro";
      return;
    }

    mensagem.textContent = `Obrigado, ${nome}! Mensagem enviada.`;
    mensagem.className = "sucesso";

    formulario.reset();
  });
}


// ==========================
// LISTA DE TAREFAS
// ==========================

function configurarTarefas() {

  const inputTarefa = document.getElementById("nova-tarefa");
  const btnAdicionar = document.getElementById("adicionar");
  const listaTarefas = document.getElementById("lista-tarefas");

  try {
    const salvas = JSON.parse(localStorage.getItem("tarefas"));
    tarefas = Array.isArray(salvas) ? salvas : [];
  } catch (erro) {
    tarefas = [];
  }

  function salvarTarefas() {
    try {
      localStorage.setItem("tarefas", JSON.stringify(tarefas));
    } catch (erro) {
      console.warn("Não foi possível salvar as tarefas:", erro);
    }
  }

  function renderizarTarefas() {

    listaTarefas.innerHTML = "";

    tarefas.forEach((tarefa, index) => {

      const li = document.createElement("li");
      if (tarefa.concluida) li.classList.add("concluida");

      // textContent evita injeção de HTML digitado pelo usuário
      const texto = document.createElement("span");
      texto.textContent = tarefa.texto;
      texto.addEventListener("click", () => {
        tarefas[index].concluida = !tarefas[index].concluida;
        salvarTarefas();
        renderizarTarefas();
      });

      const btnRemover = document.createElement("button");
      btnRemover.type = "button";
      btnRemover.textContent = "×";
      btnRemover.setAttribute("aria-label", `Remover tarefa: ${tarefa.texto}`);
      btnRemover.addEventListener("click", () => {
        tarefas.splice(index, 1);
        salvarTarefas();
        renderizarTarefas();
      });

      li.appendChild(texto);
      li.appendChild(btnRemover);
      listaTarefas.appendChild(li);
    });
  }

  function adicionarTarefa() {

    const texto = inputTarefa.value.trim();
    if (texto === "") return;

    tarefas.push({ texto, concluida: false });
    salvarTarefas();
    renderizarTarefas();

    inputTarefa.value = "";
    inputTarefa.focus();
  }

  btnAdicionar.addEventListener("click", adicionarTarefa);

  // Enter também adiciona
  inputTarefa.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter") adicionarTarefa();
  });

  renderizarTarefas();
}


// ==========================
// INICIALIZAÇÃO DO SISTEMA
// ==========================

document.addEventListener("DOMContentLoaded", () => {

  // Captura elementos do DOM
  productList = document.getElementById("product-list");
  cartList = document.getElementById("cart-list");

  subtotalEl = document.getElementById("subtotal");
  freteEl = document.getElementById("frete");
  totalEl = document.getElementById("total");
  checkoutTotalEl = document.getElementById("checkout-total");
  precoDomicilioEl = document.getElementById("preco-domicilio");
  radiosEntrega = document.querySelectorAll('input[name="entrega"]');

  miniCart = document.querySelector(".mini-cart");
  cartCount = document.getElementById("cart-count");
  miniList = document.getElementById("mini-cart-list");
  miniTotal = document.getElementById("mini-total");

  btnFinalizar = document.getElementById("finalizar-compra");
  mensagemCompra = document.getElementById("mensagem-compra");

  // Recupera dados salvos
  carrinho = carregarCarrinho();
  entrega = carregarEntrega();

  // Renderização inicial
  configurarEntrega();
  renderizarProdutos();
  renderizarCarrinho();
  atualizarMiniCarrinho();

  btnFinalizar.addEventListener("click", finalizarCompra);

  // Mini carrinho: abre/fecha ao clicar (celulares não têm hover)
  miniCart.addEventListener("click", (evento) => {
    evento.stopPropagation();
    miniCart.classList.toggle("open");
  });

  // Fecha o dropdown ao clicar fora
  document.addEventListener("click", () => {
    miniCart.classList.remove("open");
  });

  configurarFormulario();
  configurarTarefas();
});
