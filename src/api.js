const API_URL = import.meta.env.VITE_API_URL

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  })

  const data = response.status !== 204 ? await response.json() : null

  if (!response.ok) {
    throw new Error(data?.mensagem || 'Ocorreu um erro inesperado.')
  }

  return data
}

export const api = {
  listarProdutos: () => request('/api/produtos'),

  criarCarrinho: () => request('/api/carrinhos', { method: 'POST' }),

  obterCarrinho: (id) => request(`/api/carrinhos/${id}`),

  adicionarItem: (carrinhoId, produtoId, quantidade) =>
    request(`/api/carrinhos/${carrinhoId}/itens`, {
      method: 'POST',
      body: JSON.stringify({ produtoId, quantidade })
    }),

  alterarQuantidade: (carrinhoId, produtoId, quantidade) =>
    request(`/api/carrinhos/${carrinhoId}/itens/${produtoId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantidade })
    }),

  removerItem: (carrinhoId, produtoId) =>
    request(`/api/carrinhos/${carrinhoId}/itens/${produtoId}`, {
      method: 'DELETE'
    }),

  aplicarCupom: (carrinhoId, codigoCupom) =>
    request(`/api/carrinhos/${carrinhoId}/cupom`, {
      method: 'POST',
      body: JSON.stringify({ codigoCupom })
    }),

  removerCupom: (carrinhoId) =>
    request(`/api/carrinhos/${carrinhoId}/cupom`, { method: 'DELETE' }),

  finalizar: (carrinhoId) =>
    request(`/api/carrinhos/${carrinhoId}/finalizar`, { method: 'POST' })
}
