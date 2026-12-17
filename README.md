# StockControl — Sistema de Controle de Estoque

Aplicação web front-end para cadastro, edição, exclusão e acompanhamento de produtos em estoque, com indicadores em tempo real e persistência local via `localStorage`.

## Funcionalidades

- **Painel de indicadores:** Exibe o total de produtos cadastrados, quantidade de itens com estoque baixo (quantidade menor ou igual a 5) e o contador de movimentações.
- **Cadastro de produtos:** Formulário com validação de nome, categoria (`Informática`, `Escritório`, `Limpeza`, `Outros`), quantidade e preço unitário em reais (`R$`).
- **Edição por modal:** Abre uma janela modal preenchida com os dados do produto selecionado para alterar nome, categoria, quantidade ou preço e atualizar a tabela e os cards.
- **Exclusão de produtos:** Remove o item da lista mediante confirmação e recalcula automaticamente os indicadores do painel.
- **Persistência no navegador:** Salva e carrega produtos e movimentações automaticamente usando `localStorage`.

## Tecnologias utilizadas

- **HTML5** (`index.html`)
- **CSS3** (`style.css`)
- **JavaScript** (`script.js`)

## Estrutura do projeto

```text
.
├── index.html
├── style.css
└── script.js
