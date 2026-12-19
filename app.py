import sqlite3
from flask import Flask, abort, jsonify, request, send_from_directory

app = Flask(__name__, static_folder=".", static_url_path="")
DB_PATH = "estoque.db"
ARQUIVOS_PERMITIDOS = {"index.html", "style.css", "script.js"}


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_db() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS produtos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nome TEXT NOT NULL,
                categoria TEXT NOT NULL,
                quantidade INTEGER NOT NULL CHECK (quantidade >= 0),
                preco REAL NOT NULL CHECK (preco >= 0)
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS metricas (
                chave TEXT PRIMARY KEY,
                valor INTEGER NOT NULL
            )
            """
        )
        conn.execute(
            """
            INSERT OR IGNORE INTO metricas (chave, valor)
            VALUES ('total_movimentacoes', 0)
            """
        )


def validar_payload(data):
    nome = str(data.get("nome", "")).strip()
    categoria = str(data.get("categoria", "")).strip()
    try:
        quantidade = int(data.get("quantidade"))
        preco = float(data.get("preco"))
    except (TypeError, ValueError):
        return None

    if not nome or not categoria or quantidade < 0 or preco < 0:
        return None
    return nome, categoria, quantidade, preco


@app.get("/")
def index():
    return send_from_directory(".", "index.html")


@app.get("/<path:filename>")
def arquivos_estaticos(filename):
    if filename not in ARQUIVOS_PERMITIDOS:
        abort(404)
    return send_from_directory(".", filename)


@app.get("/api/estado")
def obter_estado():
    with get_db() as conn:
        produtos = [
            dict(row)
            for row in conn.execute(
                "SELECT id, nome, categoria, quantidade, preco FROM produtos ORDER BY id DESC"
            )
        ]
        row = conn.execute(
            "SELECT valor FROM metricas WHERE chave = 'total_movimentacoes'"
        ).fetchone()
        total_movimentacoes = row["valor"] if row else 0

    return jsonify({
        "produtos": produtos,
        "totalMovimentacoes": total_movimentacoes,
    })


@app.post("/api/produtos")
def criar_produto():
    validado = validar_payload(request.get_json(silent=True) or {})
    if not validado:
        return jsonify({"erro": "Dados inválidos"}), 400
    nome, categoria, quantidade, preco = validado

    with get_db() as conn:
        cur = conn.execute(
            """
            INSERT INTO produtos (nome, categoria, quantidade, preco)
            VALUES (?, ?, ?, ?)
            """,
            (nome, categoria, quantidade, preco),
        )
        conn.execute(
            """
            UPDATE metricas
            SET valor = valor + 1
            WHERE chave = 'total_movimentacoes'
            """
        )
        novo_id = cur.lastrowid

    return jsonify({
        "id": novo_id,
        "nome": nome,
        "categoria": categoria,
        "quantidade": quantidade,
        "preco": preco,
    }), 201


@app.put("/api/produtos/<int:produto_id>")
def atualizar_produto(produto_id):
    validado = validar_payload(request.get_json(silent=True) or {})
    if not validado:
        return jsonify({"erro": "Dados inválidos"}), 400
    nome, categoria, quantidade, preco = validado

    with get_db() as conn:
        cur = conn.execute(
            """
            UPDATE produtos
            SET nome = ?, categoria = ?, quantidade = ?, preco = ?
            WHERE id = ?
            """,
            (nome, categoria, quantidade, preco, produto_id),
        )
        if cur.rowcount == 0:
            return jsonify({"erro": "Produto não encontrado"}), 404
        conn.execute(
            """
            UPDATE metricas
            SET valor = valor + 1
            WHERE chave = 'total_movimentacoes'
            """
        )

    return jsonify({"ok": True})


@app.delete("/api/produtos/<int:produto_id>")
def excluir_produto(produto_id):
    with get_db() as conn:
        cur = conn.execute("DELETE FROM produtos WHERE id = ?", (produto_id,))
        if cur.rowcount == 0:
            return jsonify({"erro": "Produto não encontrado"}), 404
        conn.execute(
            """
            UPDATE metricas
            SET valor = valor + 1
            WHERE chave = 'total_movimentacoes'
            """
        )

    return jsonify({"ok": True})


init_db()

if __name__ == "__main__":
    app.run(debug=True)