<h1 align="center">Keystation</h1>
<p align="center"><i>Um e-commerce de chaves digitais de jogos para Steam, PlayStation e Xbox, com cofre de chaves e reembolso automático</i></p>

<p align="center">
  <img src="docs/banner.png" alt="Telas da Keystation: o catálogo de jogos no computador, a página do Elden Ring e o cofre com as chaves no celular" width="100%">
</p>

<p align="center">
  <a href="https://luccas03x.github.io/Keystation/"><b>🔗 Acessar a Keystation no navegador</b></a>
</p>

---

## 📌 Sobre o projeto

A **Keystation** é uma loja virtual de **chaves digitais de jogos**. Ela foi criada como projeto da **avaliação A3** da disciplina **Sistemas de Comunicação e Redes**, na **Universidade São Judas Tadeu** (2026), pelo nosso grupo.

Numa loja de chaves, o cliente não recebe nada em casa: ele paga e recebe um código para ativar o jogo na Steam, na PlayStation ou no Xbox. Por isso, o projeto se preocupa com o que acontece com cada chave do começo ao fim: quando ela fica reservada para alguém, quando é entregue, quando o cliente a vê pela primeira vez e quando pode voltar ao estoque.

A loja tem:

- **Página inicial** com ofertas, lançamentos, mais vendidos e categorias
- **Catálogo** com busca, filtros por gênero, plataforma, desenvolvedora e faixa de preço, ordenação e paginação
- **Página do jogo** com trailer, galeria, requisitos de sistema, escolha da plataforma e as outras edições e DLCs do mesmo jogo
- **Carrinho** com cupom de desconto
- **Checkout** com Pix, cartão de crédito ou boleto (simulados), e as chaves **reservadas por 15 minutos** enquanto o pagamento não chega
- **Cofre** ("Minhas Chaves"), onde a chave fica **oculta** até o cliente clicar em "Revelar Chave", com botão de copiar
- **Meus Pedidos**, com o status de cada pedido e **reembolso por jogo em até 7 dias**, desde que a chave ainda não tenha sido revelada
- **Cadastro, login e edição dos dados** da conta
- **Central de suporte** e páginas de ajuda (termos, política de reembolso e como resgatar na Steam)
- **Painel administrativo** para cadastrar jogos, plataformas, promoções e cupons, e acompanhar pedidos, usuários e chamados
- **Layout responsivo**, pensado também para o celular

> ℹ️ **Sobre a versão no navegador:** o projeto completo precisa de um servidor Node.js e de um banco PostgreSQL. Para dar para testar a loja sem instalar nada, a pasta [`docs/`](docs/) tem uma **versão web** publicada no GitHub Pages, com os mesmos jogos, preços e regras. Nela, os pagamentos são simulados e as contas, os pedidos e as chaves ficam salvos só no navegador de quem usa. Para entrar rápido, use o botão **"Entrar com a conta de demonstração"** e teste os cupons `KEY10` e `BEMVINDO20`.

## 🔑 Como funciona uma compra

1. O cliente coloca os jogos no carrinho e confirma o pedido.
2. Uma chave de cada jogo sai do estoque e fica **reservada** para ele por 15 minutos.
3. Se o pagamento for aprovado, as chaves vão para o **cofre**, ainda ocultas. Se não for, o pedido é cancelado, as chaves voltam para o estoque e os jogos voltam para o carrinho.
4. No cofre, o cliente revela a chave quando quiser ativar o jogo.
5. Enquanto a chave não foi revelada, ele pode pedir o **reembolso** daquele jogo em até 7 dias. Se o pedido usou cupom, o desconto é dividido entre os jogos, e a chave volta para o estoque.

## 🛠️ Tecnologias

- **Front-end:** Next.js 16 (App Router), React 19, TypeScript e CSS Modules
- **Back-end:** Next.js (Server Actions e Route Handlers), TypeScript e Zod para validação
- **Banco de dados:** PostgreSQL 16 com o Prisma ORM
- **Login:** sessão em cookie assinado com JWT (`jose`) e senhas com `bcryptjs`
- **Ícones:** Lucide
- **Testes:** Vitest, com um banco de teste separado
- **Infraestrutura local:** Docker Compose
- **Versão web:** HTML, CSS e JavaScript puro, publicada no GitHub Pages

## ▶️ Como executar

### No navegador

É só abrir o [link da loja](https://luccas03x.github.io/Keystation/).

### No computador

Você vai precisar do [Node.js](https://nodejs.org/) (na versão do arquivo `.nvmrc`) e do [Docker](https://www.docker.com/). Também dá para rodar sem o Docker, usando o `prisma dev`.

**1. Instale as dependências:**

```bash
npm install
```

**2. Configure o ambiente.** Copie o `.env.example` para `.env` e preencha as variáveis. Para gerar o `SESSION_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**3. Suba o banco e crie os dados de exemplo:**

```bash
docker compose up -d
npx prisma migrate deploy
npx prisma generate
npx prisma db seed
```

**4. Rode o projeto:**

```bash
npm run dev
```

Depois, é só acessar `http://localhost:3000`. Para entrar como administrador, use o `ADMIN_EMAIL` e o `ADMIN_PASSWORD` do `.env`.

> O passo a passo completo, incluindo como rodar sem o Docker, está no [AGENTS.md](AGENTS.md) e nos comentários do `.env.example`.

### Testes

Crie um arquivo `.env.test` com o `DATABASE_URL` de um banco de teste (o nome precisa ter `_test`) e rode:

```bash
npm run test:run
```

## 📁 Organização das pastas

| Pasta | O que tem |
|---|---|
| `src/app/` | Páginas da loja, da conta, do checkout e do painel administrativo |
| `src/components/` | Componentes reutilizáveis (cards, header, sidebar, botões...) |
| `src/core/modules/` | Regras de negócio: catálogo, carrinho, pedidos, chaves, reembolso, cupons |
| `src/infra/` | Conexão com o banco e sessão |
| `prisma/` | Schema, migrations e seed do banco |
| `docs/` | Versão web publicada no GitHub Pages |

## 👥 Equipe

| Integrante | GitHub |
|---|---|
| Eduardo Nascimento | [@EduardoNascimento-Softwarecraftsman](https://github.com/EduardoNascimento-Softwarecraftsman) |
| Felipe Carvalho Amaral | [@FelipeCarvalho989](https://github.com/FelipeCarvalho989) |
| Geovane dos Santos Martins | [@GeovanedosSantos](https://github.com/GeovanedosSantos) |
| Kaidor98 | [@Kaidor98](https://github.com/Kaidor98) |
| Luccas Alberto Geraldes Andrade | [@luccas03x](https://github.com/luccas03x) |

## 📄 Aviso

Projeto acadêmico, sem fins comerciais. Os nomes, capas e imagens dos jogos pertencem às respectivas empresas e foram usados apenas para fins educacionais. As chaves da loja são fictícias.
