// PRODUTOS INICIAIS
let produtos = [
    {
        nome: "Mouse",
        categoria: "Informática",
        quantidade: 25,
        preco: 45.00
    },
    {
        nome: "Teclado",
        categoria: "Informática",
        quantidade: 4,
        preco: 65.00
    },
    {
        nome: "Papel A4",
        categoria: "Escritório",
        quantidade: 80,
        preco: 28.00
    }
];

// HISTÓRICO DE MOVIMENTAÇÕES
let historico = [];

// ÍNDICE DO PRODUTO EM EDIÇÃO (-1 = nenhum)
let editando = -1;

// ELEMENTOS DO HTML
const formulario = document.getElementById("productForm");
const tabela = document.getElementById("listaProdutos");
const busca = document.getElementById("busca");
const filtroCategoria = document.getElementById("filtroCategoria");
const filtroBaixo = document.getElementById("filtroBaixo");

// SALVAR PRODUTOS NO NAVEGADOR
function salvarDados() {
    localStorage.setItem("produtos", JSON.stringify(produtos));
    localStorage.setItem("historico", JSON.stringify(historico));
    localStorage.setItem("movimentacoes", historico.length);
}

// CARREGAR DADOS SALVOS
function carregarDados() {
    const dados = localStorage.getItem("produtos");
    const historicoSalvo = localStorage.getItem("historico");

    if (dados !== null) {
        produtos = JSON.parse(dados);
    }

    if (historicoSalvo !== null) {
        historico = JSON.parse(historicoSalvo);
    }
}

// REGISTRAR UMA MOVIMENTAÇÃO
function registrarMovimentacao(texto) {
    const agora = new Date().toLocaleString("pt-BR");
    historico.unshift(`${agora} - ${texto}`);
}

// ATUALIZAR INDICADORES
function atualizarIndicadores() {

    document.getElementById("totalProdutos").textContent = produtos.length;

    const baixoEstoque = produtos.filter(
        produto => produto.quantidade <= 5
    );

    document.getElementById("estoqueBaixo").textContent = baixoEstoque.length;

    document.getElementById("movimentacoes").textContent = historico.length;
}

// MOSTRAR HISTÓRICO DE MOVIMENTAÇÕES
function mostrarHistorico() {

    const lista = document.getElementById("listaMovimentacoes");
    lista.innerHTML = "";

    historico.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        lista.appendChild(li);
    });

    document.getElementById("semMovimentacoes").hidden = historico.length > 0;
}

// MOSTRAR PRODUTOS NA TABELA (COM BUSCA E FILTROS)
function mostrarProdutos() {

    tabela.innerHTML = "";

    const termo = busca.value.trim().toLowerCase();
    const categoria = filtroCategoria.value;
    const soBaixo = filtroBaixo.checked;

    let visiveis = 0;

    produtos.forEach((produto, indice) => {

        if (termo !== "" && !produto.nome.toLowerCase().includes(termo)) return;
        if (categoria !== "" && produto.categoria !== categoria) return;
        if (soBaixo && produto.quantidade > 5) return;

        visiveis++;

        const linha = document.createElement("tr");

        const tdNome = document.createElement("td");
        tdNome.textContent = produto.nome;

        const tdCategoria = document.createElement("td");
        tdCategoria.textContent = produto.categoria;

        const tdQuantidade = document.createElement("td");
        tdQuantidade.textContent = produto.quantidade;
        if (produto.quantidade <= 5) {
            tdQuantidade.classList.add("qtd-baixa");
        }

        const tdPreco = document.createElement("td");
        tdPreco.textContent = produto.preco.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

        const tdAcoes = document.createElement("td");

        const btnEditar = document.createElement("button");
        btnEditar.type = "button";
        btnEditar.className = "btn-editar";
        btnEditar.textContent = "Editar";
        btnEditar.addEventListener("click", () => editarProduto(indice));

        const btnExcluir = document.createElement("button");
        btnExcluir.type = "button";
        btnExcluir.className = "btn-excluir";
        btnExcluir.textContent = "Excluir";
        btnExcluir.addEventListener("click", () => excluirProduto(indice));

        tdAcoes.appendChild(btnEditar);
        tdAcoes.appendChild(btnExcluir);

        linha.appendChild(tdNome);
        linha.appendChild(tdCategoria);
        linha.appendChild(tdQuantidade);
        linha.appendChild(tdPreco);
        linha.appendChild(tdAcoes);

        tabela.appendChild(linha);
    });

    document.getElementById("semResultados").hidden = visiveis > 0;

    atualizarIndicadores();
    mostrarHistorico();
}

// EDITAR PRODUTO (PREENCHE O FORMULÁRIO)
function editarProduto(indice) {

    const produto = produtos[indice];
    editando = indice;

    document.getElementById("nome").value = produto.nome;
    document.getElementById("categoria").value = produto.categoria;
    document.getElementById("quantidade").value = produto.quantidade;
    document.getElementById("preco").value = produto.preco;

    document.getElementById("tituloForm").textContent = "Editar produto";
    document.getElementById("btnSubmit").textContent = "Salvar alterações";
    document.getElementById("btnCancelar").hidden = false;

    formulario.scrollIntoView({ behavior: "smooth" });
}

// CANCELAR EDIÇÃO
function cancelarEdicao() {

    editando = -1;
    formulario.reset();

    document.getElementById("tituloForm").textContent = "Cadastrar novo produto";
    document.getElementById("btnSubmit").textContent = "Cadastrar produto";
    document.getElementById("btnCancelar").hidden = true;
}

document.getElementById("btnCancelar").addEventListener("click", cancelarEdicao);

// EXCLUIR PRODUTO
function excluirProduto(indice) {

    const produto = produtos[indice];

    if (!confirm(`Excluir o produto "${produto.nome}"?`)) {
        return;
    }

    produtos.splice(indice, 1);

    if (editando === indice) {
        cancelarEdicao();
    } else if (editando > indice) {
        editando--;
    }

    registrarMovimentacao(`Produto excluído: ${produto.nome}`);

    salvarDados();
    mostrarProdutos();
}

// CADASTRAR OU SALVAR EDIÇÃO
formulario.addEventListener("submit", function(event) {

    event.preventDefault();

    const nome = document.getElementById("nome").value.trim();
    const categoria = document.getElementById("categoria").value;
    const quantidade = Number(document.getElementById("quantidade").value);
    const preco = Number(document.getElementById("preco").value);

    if (nome === "" || categoria === "" ||
        quantidade < 0 || preco < 0 ||
        !Number.isFinite(quantidade) ||
        !Number.isFinite(preco)) {

        alert("Preencha os campos corretamente!");
        return;
    }

    const dadosProduto = {
        nome: nome,
        categoria: categoria,
        quantidade: quantidade,
        preco: preco
    };

    if (editando >= 0) {
        produtos[editando] = dadosProduto;
        registrarMovimentacao(`Produto editado: ${nome}`);
        cancelarEdicao();
        alert("Produto atualizado com sucesso!");
    } else {
        produtos.push(dadosProduto);
        registrarMovimentacao(`Produto cadastrado: ${nome} (qtd. ${quantidade})`);
        formulario.reset();
        alert("Produto cadastrado com sucesso!");
    }

    salvarDados();
    mostrarProdutos();
});

// BUSCA E FILTROS
busca.addEventListener("input", mostrarProdutos);
filtroCategoria.addEventListener("change", mostrarProdutos);
filtroBaixo.addEventListener("change", mostrarProdutos);

// NAVEGAÇÃO DO MENU LATERAL
const titulos = {
    inicio: ["Painel de Controle", "Bem-vindo ao sistema de estoque!"],
    produtos: ["Produtos", "Cadastre, edite e exclua seus produtos."],
    estoque: ["Estoque", "Acompanhe as quantidades — itens com 5 ou menos ficam em vermelho."],
    movimentacoes: ["Movimentações", "Histórico de cadastros, edições e exclusões."]
};

function mostrarView(view) {

    document.querySelectorAll(".sidebar a").forEach((link) => {
        link.classList.toggle("active", link.dataset.view === view);
    });

    document.getElementById("tituloPagina").textContent = titulos[view][0];
    document.getElementById("subtituloPagina").textContent = titulos[view][1];

    document.getElementById("secaoCards").hidden = view === "movimentacoes";
    document.getElementById("secaoProdutos").hidden = view === "movimentacoes";
    document.getElementById("secaoMovimentacoes").hidden = view !== "movimentacoes";

    document.getElementById("tituloProdutos").textContent =
        view === "inicio" ? "Produtos Recentes" : "Produtos";

    if (view === "estoque") {
        filtroBaixo.checked = true;
    } else if (view === "produtos") {
        filtroBaixo.checked = false;
    }

    mostrarProdutos();
}

document.querySelectorAll(".sidebar a").forEach((link) => {
    link.addEventListener("click", function(event) {
        event.preventDefault();
        mostrarView(link.dataset.view);
    });
});

// INICIALIZAÇÃO DO SISTEMA
carregarDados();
mostrarProdutos();
