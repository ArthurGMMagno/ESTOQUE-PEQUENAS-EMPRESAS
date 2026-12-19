let produtos = [];
let totalMovimentacoes = 0;

const formulario = document.getElementById("productForm");
const tabela = document.getElementById("listaProdutos");
const modal = document.getElementById("modal-editar");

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

async function carregarDados() {
    try {
        const resposta = await fetch("/api/estado");
        if (!resposta.ok) {
            throw new Error(`HTTP ${resposta.status}`);
        }
        const estado = await resposta.json();
        produtos = Array.isArray(estado.produtos) ? estado.produtos : [];
        totalMovimentacoes = Number(estado.totalMovimentacoes) || 0;
    } catch (erro) {
        console.error("Erro ao carregar dados do servidor:", erro);
        produtos = [];
        totalMovimentacoes = 0;
    }
}

function atualizarIndicadores() {
    document.getElementById("totalProdutos").textContent = produtos.length;

    const baixoEstoque = produtos.filter(
        produto => Number(produto.quantidade) <= 5
    );
    document.getElementById("estoqueBaixo").textContent = baixoEstoque.length;

    document.getElementById("movimentacoes").textContent = totalMovimentacoes;
}

function mostrarProdutos() {
    tabela.innerHTML = "";

    produtos.forEach((produto) => {
        const linha = document.createElement("tr");

        const tdNome = document.createElement("td");
        tdNome.textContent = produto.nome;

        const tdCategoria = document.createElement("td");
        tdCategoria.textContent = produto.categoria;

        const tdQuantidade = document.createElement("td");
        tdQuantidade.textContent = Number(produto.quantidade);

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

    atualizarIndicadores();
}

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
    fecharModal();
}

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
}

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
    formulario.reset();

    alert("Produto cadastrado com sucesso!");
});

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

(async function iniciar() {
    await carregarDados();
    mostrarProdutos();
})();