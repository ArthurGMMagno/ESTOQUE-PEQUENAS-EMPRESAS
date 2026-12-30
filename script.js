let produtos = [];
let totalMovimentacoes = 0;
let historico = [];
let viewAtual = "inicio";

// ELEMENTOS DO HTML
const formulario = document.getElementById("productForm");
const tabela = document.getElementById("listaProdutos");
const modal = document.getElementById("modal-editar");
const busca = document.getElementById("busca");
const filtroCategoria = document.getElementById("filtroCategoria");
const filtroBaixo = document.getElementById("filtroBaixo");

function dadosValidos(nome, categoria, quantidade, preco) {
    return (
        nome !== "" &&
        categoria !== "" &&
        quantidade >= 0 &&
        preco >= 0 &&
        Number.isFinite(quantidade) &&
        Number.isFinite(preco)
    );
}

// CARREGAR DADOS DO SERVIDOR (banco de dados)
async function carregarDados() {
    try {
        const resposta = await fetch("/api/estado");
        if (!resposta.ok) {
            throw new Error(`HTTP ${resposta.status}`);
        }
        const estado = await resposta.json();
        produtos = Array.isArray(estado.produtos) ? estado.produtos : [];
        totalMovimentacoes = Number(estado.totalMovimentacoes) || 0;
        historico = Array.isArray(estado.historico) ? estado.historico : [];
    } catch (erro) {
        console.error("Erro ao carregar dados do servidor:", erro);
        produtos = [];
        totalMovimentacoes = 0;
        historico = [];
    }
}

// ATUALIZAR INDICADORES
function atualizarIndicadores() {
    document.getElementById("totalProdutos").textContent = produtos.length;

    const baixoEstoque = produtos.filter(
        produto => Number(produto.quantidade) <= 5
    );

    document.getElementById("estoqueBaixo").textContent = baixoEstoque.length;
    document.getElementById("movimentacoes").textContent = totalMovimentacoes;
}

// PRODUTOS QUE PASSAM NA BUSCA/FILTRO
function produtosFiltrados() {
    const termo = busca.value.trim().toLowerCase();
    const categoria = filtroCategoria.value;
    const soBaixo = filtroBaixo.checked;

    return produtos.filter((produto) => {
        if (termo && !produto.nome.toLowerCase().includes(termo)) return false;
        if (categoria && produto.categoria !== categoria) return false;
        if (soBaixo && Number(produto.quantidade) > 5) return false;
        return true;
    });
}

// MOSTRAR PRODUTOS NA TABELA
function mostrarProdutos() {
    tabela.innerHTML = "";

    const lista = produtosFiltrados();

    lista.forEach((produto) => {
        const linha = document.createElement("tr");

        const tdNome = document.createElement("td");
        tdNome.textContent = produto.nome;

        const tdCategoria = document.createElement("td");
        tdCategoria.textContent = produto.categoria;

        const tdQuantidade = document.createElement("td");
        tdQuantidade.textContent = Number(produto.quantidade);
        if (Number(produto.quantidade) <= 5) {
            tdQuantidade.classList.add("quantidade-baixa");
        }

        const tdPreco = document.createElement("td");
        tdPreco.textContent = Number(produto.preco).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

        const tdAcoes = document.createElement("td");
        const btnEditar = document.createElement("button");
        btnEditar.type = "button";
        btnEditar.textContent = "Editar";
        btnEditar.addEventListener("click", () => abrirModal(produto.id));

        const btnExcluir = document.createElement("button");
        btnExcluir.type = "button";
        btnExcluir.textContent = "Excluir";
        btnExcluir.addEventListener("click", () => excluirProduto(produto.id));

        tdAcoes.append(btnEditar, " ", btnExcluir);

        linha.append(tdNome, tdCategoria, tdQuantidade, tdPreco, tdAcoes);
        tabela.appendChild(linha);
    });

    document.getElementById("semProdutos").hidden = lista.length > 0;

    atualizarIndicadores();
}

// MOSTRAR HISTÓRICO DE MOVIMENTAÇÕES
function mostrarHistorico() {
    const lista = document.getElementById("listaHistorico");
    lista.innerHTML = "";

    historico.forEach((item) => {
        const li = document.createElement("li");
        const data = new Date(String(item.data).replace(" ", "T"));
        const quando = isNaN(data)
            ? item.data
            : data.toLocaleString("pt-BR");
        li.textContent = `${quando} — ${item.descricao}`;
        lista.appendChild(li);
    });

    document.getElementById("semHistorico").hidden = historico.length > 0;
}

// NAVEGAÇÃO DO MENU LATERAL
const TITULOS = {
    inicio: ["Painel de Controle", "Bem-vindo ao sistema de estoque!"],
    produtos: ["Produtos", "Gerencie os produtos cadastrados."],
    estoque: ["Estoque", "Produtos com estoque baixo em destaque."],
    movimentacoes: ["Movimentações", "Histórico de cadastros, edições e exclusões."]
};

function trocarView(view) {
    viewAtual = view;

    document.querySelectorAll(".menu-link").forEach((link) => {
        link.classList.toggle("ativo", link.dataset.view === view);
    });

    const [titulo, subtitulo] = TITULOS[view];
    document.getElementById("tituloPagina").textContent = titulo;
    document.getElementById("subtituloPagina").textContent = subtitulo;

    const ehMovimentacoes = view === "movimentacoes";
    document.getElementById("secaoCards").hidden = ehMovimentacoes;
    document.getElementById("secaoProdutos").hidden = ehMovimentacoes;
    document.getElementById("secaoMovimentacoes").hidden = !ehMovimentacoes;
    document.getElementById("secaoFormulario").hidden = view === "estoque";

    document.getElementById("tituloProdutos").textContent =
        view === "inicio" ? "Produtos Recentes" : "Produtos";

    filtroBaixo.checked = view === "estoque";

    mostrarProdutos();
    mostrarHistorico();
}

document.querySelectorAll(".menu-link").forEach((link) => {
    link.addEventListener("click", (event) => {
        event.preventDefault();
        trocarView(link.dataset.view);
    });
});

// BUSCA E FILTROS
busca.addEventListener("input", mostrarProdutos);
filtroCategoria.addEventListener("change", mostrarProdutos);
filtroBaixo.addEventListener("change", mostrarProdutos);

// EDITAR PRODUTO (modal)
function abrirModal(id) {
    const produto = produtos.find(item => item.id === id);
    if (!produto) return;

    document.getElementById("edit-index").value = produto.id;
    document.getElementById("edit-nome").value = produto.nome;
    document.getElementById("edit-categoria").value = produto.categoria;
    document.getElementById("edit-quantidade").value = produto.quantidade;
    document.getElementById("edit-preco").value = produto.preco;

    modal.style.display = "flex";
}

function fecharModal() {
    modal.style.display = "none";
}

async function salvarEdicao() {
    const id = Number(document.getElementById("edit-index").value);
    const nome = document.getElementById("edit-nome").value.trim();
    const categoria = document.getElementById("edit-categoria").value;
    const quantidade = Number(document.getElementById("edit-quantidade").value);
    const preco = Number(document.getElementById("edit-preco").value);

    if (!Number.isInteger(id) || id <= 0 || !dadosValidos(nome, categoria, quantidade, preco)) {
        alert("Preencha os campos corretamente!");
        return;
    }

    const resposta = await fetch(`/api/produtos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, categoria, quantidade, preco })
    });

    if (!resposta.ok) {
        alert("Não foi possível salvar a edição.");
        return;
    }

    await carregarDados();
    mostrarProdutos();
    mostrarHistorico();
    fecharModal();
}

// EXCLUIR PRODUTO
async function excluirProduto(id) {
    const produto = produtos.find(item => item.id === id);
    if (!produto) return;

    const confirmar = confirm(`Deseja realmente excluir "${produto.nome}"?`);
    if (!confirmar) return;

    const resposta = await fetch(`/api/produtos/${id}`, {
        method: "DELETE"
    });

    if (!resposta.ok) {
        alert("Não foi possível excluir o produto.");
        return;
    }

    await carregarDados();
    mostrarProdutos();
    mostrarHistorico();
}

// CADASTRAR PRODUTOS
formulario.addEventListener("submit", async function (event) {
    event.preventDefault();

    const nome = document.getElementById("nome").value.trim();
    const categoria = document.getElementById("categoria").value;
    const quantidade = Number(document.getElementById("quantidade").value);
    const preco = Number(document.getElementById("preco").value);

    if (!dadosValidos(nome, categoria, quantidade, preco)) {
        alert("Preencha os campos corretamente!");
        return;
    }

    const resposta = await fetch("/api/produtos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, categoria, quantidade, preco })
    });

    if (!resposta.ok) {
        alert("Não foi possível cadastrar o produto.");
        return;
    }

    await carregarDados();
    mostrarProdutos();
    mostrarHistorico();
    formulario.reset();
    alert("Produto cadastrado com sucesso!");
});

// FECHAR MODAL CLICANDO FORA OU COM ESC
if (modal) {
    modal.addEventListener("click", function (event) {
        if (event.target === modal) {
            fecharModal();
        }
    });
}

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && modal && modal.style.display === "flex") {
        fecharModal();
    }
});

// INICIALIZAÇÃO DO SISTEMA
(async function iniciar() {
    await carregarDados();
    trocarView("inicio");
})();
