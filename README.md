Carrinho de Compras — Front-end

Interface em React que consome a API do carrinho de compras, permitindo navegar pelo catálogo, montar o carrinho, aplicar cupom de desconto e finalizar a compra.

A API consumida por este front-end está em um repositório separado: CarrinhoCompras — ela precisa estar rodando para o front funcionar.

Tecnologias
React 18
Vite


Como rodar
Pré-requisitos
Node.js
A API rodando localmente (veja o repositório CarrinhoCompras)


Passo a passo
1. Clone o repositório.
2. Instale as dependências:

   npm install

3. Configure a URL da API no arquivo .env (já vem com um valor padrão, ajuste se a porta da sua API for diferente):


   VITE_API_URL=http://localhost:5000


4. Rode o projeto:

   npm run dev

5. Acesse http://localhost:5173.


Estrutura

src/
  api.js      → centraliza todas as chamadas à API (nenhum componente usa fetch direto)
  App.jsx     → tela única: catálogo, carrinho, cupom e totais
  index.css   → estilos

Decisões de design
Sem gerenciador de estado global (Redux, Zustand, etc.) — o estado do carrinho fica no próprio componente App, via useState. Para o tamanho e escopo desta aplicação, adicionar uma lib de estado global seria complexidade desnecessária.
Toda chamada à API está centralizada em src/api.js, isolando a camada de rede do resto da aplicação. Se a URL da API mudar, só se ajusta o .env.
O carrinho é persistido no sessionStorage do navegador (guardando só o id), para que um F5 na página não crie um carrinho novo do zero.
Nenhum cálculo de subtotal/desconto/total acontece no front — todos os valores exibidos vêm prontos da API, evitando duplicar a regra de negócio em dois lugares diferentes.


Uso de IA
Usei IA (Claude) como apoio para estruturar a arquitetura do projeto, organizar o plano de desenvolvimento e revisar a organização do código. A implementação, as decisões técnicas e a validação de cada parte foram feitas por mim.
