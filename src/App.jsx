import { useEffect, useState } from 'react'
import { api } from './api.js'
import './index.css'

const formatarMoeda = (valor) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor)

const CARRINHO_STORAGE_KEY = 'carrinhoId'

function App() {
  const [produtos, setProdutos] = useState([])
  const [carrinho, setCarrinho] = useState(null)
  const [codigoCupom, setCodigoCupom] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    async function iniciar() {
      try {
        const listaProdutos = await api.listarProdutos()
        setProdutos(listaProdutos)

        const idSalvo = sessionStorage.getItem(CARRINHO_STORAGE_KEY)
        let carrinhoAtual

        if (idSalvo) {
          try {
            carrinhoAtual = await api.obterCarrinho(idSalvo)
          } catch {
            carrinhoAtual = null 
          }
        }

        if (!carrinhoAtual) {
          carrinhoAtual = await api.criarCarrinho()
          sessionStorage.setItem(CARRINHO_STORAGE_KEY, carrinhoAtual.id)
        }

        setCarrinho(carrinhoAtual)
      } catch (err) {
        setErro(err.message)
      } finally {
        setCarregando(false)
      }
    }

    iniciar()
  }, [])

  async function executar(acao) {
    setErro('')
    try {
      const carrinhoAtualizado = await acao()
      setCarrinho(carrinhoAtualizado)
    } catch (err) {
      setErro(err.message)
    }
  }

  const carrinhoFinalizado = carrinho?.status === 'Finalizado'

  function handleAdicionar(produtoId) {
    executar(() => api.adicionarItem(carrinho.id, produtoId, 1))
  }

  function handleAlterarQuantidade(produtoId, novaQuantidade) {
    if (novaQuantidade < 1) return
    executar(() => api.alterarQuantidade(carrinho.id, produtoId, novaQuantidade))
  }

  function handleRemoverItem(produtoId) {
    executar(() => api.removerItem(carrinho.id, produtoId))
  }

  function handleAplicarCupom(e) {
    e.preventDefault()
    if (!codigoCupom.trim()) return
    executar(() => api.aplicarCupom(carrinho.id, codigoCupom.trim()))
  }

  function handleRemoverCupom() {
    setCodigoCupom('')
    executar(() => api.removerCupom(carrinho.id))
  }

  function handleFinalizar() {
    executar(() => api.finalizar(carrinho.id))
  }

  async function handleNovoCarrinho() {
    setErro('')
    const novo = await api.criarCarrinho()
    sessionStorage.setItem(CARRINHO_STORAGE_KEY, novo.id)
    setCarrinho(novo)
    setCodigoCupom('')
  }

  if (carregando) {
    return <div className="tela-carregando">Carregando loja…</div>
  }

  return (
    <div className="pagina">
      <header className="cabecalho">
        <span className="cabecalho-logo">teste carrinho</span>
        <span className="cabecalho-carrinho-id">Carrinho #{carrinho?.id}</span>
      </header>

      {erro && (
        <div className="banner-erro" role="alert">
          {erro}
        </div>
      )}

      <main className="layout">
        <section className="catalogo">
          <h1>Catálogo</h1>
          <div className="grade-produtos">
            {produtos.map((produto) => (
              <article key={produto.id} className="cartao-produto">
                <h2>{produto.descricaoProduto}</h2>
                <p className="preco">{formatarMoeda(produto.precoLiquido)}</p>
                <p className="estoque">
                  {produto.quantidadeEstoque > 0
                    ? `${produto.quantidadeEstoque} em estoque`
                    : 'Sem estoque'}
                </p>
                <button
                  onClick={() => handleAdicionar(produto.id)}
                  disabled={carrinhoFinalizado || produto.quantidadeEstoque === 0}
                >
                  Adicionar
                </button>
              </article>
            ))}
          </div>
        </section>

        <aside className="resumo-carrinho">
          <h1>Seu carrinho</h1>

          {carrinhoFinalizado && (
            <div className="aviso-finalizado">
              ✓ Pedido finalizado com sucesso!
              <button className="botao-secundario" onClick={handleNovoCarrinho}>
                Novo carrinho
              </button>
            </div>
          )}

          {carrinho.itens.length === 0 ? (
            <p className="carrinho-vazio">Seu carrinho está vazio.</p>
          ) : (
            <ul className="lista-itens">
              {carrinho.itens.map((item) => (
                <li key={item.produtoId} className="item-carrinho">
                  <div className="item-info">
                    <span className="item-nome">{item.descricaoProduto}</span>
                    <span className="item-preco-unitario">
                      {formatarMoeda(item.precoUnitario)} / un.
                    </span>
                  </div>

                  <div className="item-controles">
                    <button
                      onClick={() => handleAlterarQuantidade(item.produtoId, item.quantidade - 1)}
                      disabled={carrinhoFinalizado}
                      aria-label="Diminuir quantidade"
                    >
                      −
                    </button>
                    <span className="item-quantidade">{item.quantidade}</span>
                    <button
                      onClick={() => handleAlterarQuantidade(item.produtoId, item.quantidade + 1)}
                      disabled={carrinhoFinalizado || item.quantidade >= item.quantidadeEstoqueDisponivel}
                      aria-label="Aumentar quantidade"
                    >
                      +
                    </button>
                  </div>

                  <span className="item-preco-total">{formatarMoeda(item.precoTotal)}</span>

                  <button
                    className="botao-remover"
                    onClick={() => handleRemoverItem(item.produtoId)}
                    disabled={carrinhoFinalizado}
                    aria-label="Remover item"
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          )}

          <form className="form-cupom" onSubmit={handleAplicarCupom}>
            {carrinho.cupomAplicado ? (
              <div className="cupom-aplicado">
                <span>
                  Cupom <strong>{carrinho.cupomAplicado.codigoCupom}</strong> (
                  {carrinho.cupomAplicado.percentualDesconto}% OFF)
                </span>
                <button
                  type="button"
                  className="botao-secundario"
                  onClick={handleRemoverCupom}
                  disabled={carrinhoFinalizado}
                >
                  Remover
                </button>
              </div>
            ) : (
              <>
                <input
                  type="text"
                  placeholder="Cupom de desconto"
                  value={codigoCupom}
                  onChange={(e) => setCodigoCupom(e.target.value)}
                  disabled={carrinhoFinalizado}
                />
                <button type="submit" className="botao-secundario" disabled={carrinhoFinalizado}>
                  Aplicar
                </button>
              </>
            )}
          </form>

          <dl className="totais">
            <div className="linha-total">
              <dt>Subtotal</dt>
              <dd>{formatarMoeda(carrinho.subtotal)}</dd>
            </div>
            <div className="linha-total">
              <dt>Desconto</dt>
              <dd>− {formatarMoeda(carrinho.desconto)}</dd>
            </div>
            <div className="linha-total linha-total-final">
              <dt>Total</dt>
              <dd>{formatarMoeda(carrinho.total)}</dd>
            </div>
          </dl>

          <button
            className="botao-finalizar"
            onClick={handleFinalizar}
            disabled={carrinhoFinalizado || carrinho.itens.length === 0}
          >
            {carrinhoFinalizado ? 'Pedido finalizado' : 'Finalizar compra'}
          </button>
        </aside>
      </main>
    </div>
  )
}

export default App
