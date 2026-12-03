# Portfólio de Arte Digital — Davi Veloso

Projeto da disciplina **Programação Web I** (UNIALFA) — entrega da **N2**.

Na N1 o site era uma página estática de apresentação (HTML + CSS). Na N2 ele virou o
**portfólio de um artista, no estilo ArtStation**, com dois tipos de uso:

- **O artista** (dono do site) tem uma conta. Pelo **Painel do artista** ele edita o
  perfil (foto, banner, nome, descrição, contatos), publica, edita, reordena e exclui as
  obras, define os tipos de comissão e lê os pedidos recebidos.
- **O cliente** (visitante) não precisa de conta: ele vê o portfólio, abre cada obra e
  **pede uma comissão**. O pedido vai **direto para o e-mail (Gmail) do artista**.

---

## Tecnologias

| Tecnologia | Para que foi usada |
|---|---|
| **HTML5** | Estrutura semântica das 5 páginas |
| **CSS3** | Estilo próprio (tema escuro, detalhes cromados, grade de obras estilo ArtStation) |
| **Bootstrap 5.3** | Grade responsiva, menu, janelas (modais), abas, formulários, avisos (toasts) |
| **jQuery 3.7** | Manipulação da página, eventos, formulários e montagem das listas |
| **JavaScript** | Regras do site: conta, sessão, upload de imagens, filtros, busca, validação, pedidos |
| **Fetch API + FormSubmit** | Envio dos pedidos de comissão para o e-mail do artista, sem servidor próprio |
| **Web Crypto API** | Senha guardada só como hash (PBKDF2 + sal) |
| **Canvas API** | Redução e compressão das imagens enviadas |
| **localStorage** | Armazenamento do perfil, das obras e da cópia dos pedidos |

O Bootstrap e o jQuery estão na pasta `vendor/`, então o site funciona sem internet
(só o envio de e-mail e os vídeos do YouTube precisam de conexão).

---

## Como executar

1. Descompacte a pasta do projeto.
2. Abra o **`index.html`** no navegador (duplo clique).

O site já abre com o **perfil e as obras de exemplo**, prontos para a apresentação.

### Conta de exemplo do artista

| | |
|---|---|
| **Onde entrar** | Rodapé do site → **Área do artista** |
| **E-mail** | o Gmail do artista, que está em `js/dados-base.js` (campo `email`) |
| **Senha** | `Davi2026` (ou a senha usada na última exportação, ver abaixo) |

> O e-mail do artista fica em `js/dados-base.js`. É para ele que os pedidos de comissão são
> enviados, e ele é também o login do Painel.

---

## O que o site faz

**Para o cliente (sem conta)**
- Perfil do artista no estilo ArtStation: banner, foto, nome, título, cidade, status das comissões e redes.
- Grade de obras com **filtro por categoria** e **busca** por título/tag.
- Página de cada obra: imagem grande com **zoom**, descrição, ficha técnica, tags, **vídeo do YouTube ou do TikTok** (timelapse/processo), **etapas** do desenho e navegação para a obra anterior/próxima (também pelas setas do teclado).
- **Pedir comissão**: nome, e-mail, tipo de pedido e descrição. Também dá para pedir "uma comissão parecida" a partir de uma obra.
- Seções **Sobre**, **Comissões** (tipos, preços e como funciona) e **Contato** (formulário + canais que o artista decidir mostrar).

**Para o artista (Painel)**
- **Perfil**: nome, título, cidade, ferramentas, descrição, **foto de perfil**, **banner**, e-mail, WhatsApp (opcional) e redes. Ao escolher a foto ou o banner, abre uma **janela de recorte no estilo do WhatsApp**: arrastar para posicionar e zoom (barra, roda do mouse, pinça no celular ou teclas + e −). Dá para reajustar o enquadramento, trocar ou remover.
- **Obras**: enviar nova, **editar** (inclusive trocar a imagem), **excluir**, mudar a **ordem**, colocar **link do vídeo do YouTube ou do TikTok** e até 4 imagens de etapas.
- **Comissões**: abrir/fechar, criar/editar/remover tipos de comissão com preço, ligar o envio para o e-mail e **mandar um pedido de teste**.
- **Pedidos**: lista de pedidos com status (chegou no e-mail ou não), responder por e-mail, marcar como lido, excluir.
- **Conta**: alterar senha, ver o espaço usado, **exportar as alterações para publicar**, **restaurar os dados do arquivo** ou **apagar tudo e começar do zero** (aí o site pede para criar a conta do artista).

O site é de **um artista só**: depois que a conta existe, a tela de cadastro fica bloqueada.

---

## Publicar o que você editou no Painel

Tudo o que é feito pelo Painel (perfil, foto, banner, obras novas, comissões) fica salvo
**só no navegador** onde foi feito. Para que o site publicado mostre essas mudanças para
todo mundo:

1. No Painel → **Conta**, em **Publicar as alterações**, digite a sua senha e clique em
   **Exportar para publicar**. O navegador baixa um novo `dados-base.js`.
2. Copie esse arquivo para a pasta `js` do projeto, **substituindo** o antigo.
3. Suba o arquivo no GitHub.

Quem já tinha aberto o site recebe a versão nova automaticamente na próxima visita.
No navegador do próprio artista, edições feitas **depois** da exportação não são apagadas.
A senha usada na exportação passa a ser a senha de login do site publicado.

## Receber os pedidos no Gmail

O envio usa o **[FormSubmit](https://formsubmit.co)**, um serviço gratuito que entrega
formulários de sites estáticos por e-mail, sem cadastro.

1. **Publique o site** (o FormSubmit não aceita página aberta como arquivo do computador).
   O jeito mais simples é o **GitHub Pages**: suba a pasta para um repositório →
   *Settings* → *Pages* → *Branch: main* → *Save*. Em alguns minutos o site fica em
   `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.
   (Para testar no computador, o **Live Server** do VS Code também serve.)
2. No Painel → **Perfil**, coloque o seu **Gmail** e salve.
3. No Painel → **Comissões**, clique em **"Enviar pedido de teste / ativar"**.
4. Abra o Gmail: chega um e-mail do FormSubmit pedindo ativação. Clique em **Activate Form**.
5. Pronto: cada pedido de cliente chega no seu Gmail. Ao clicar em *Responder*, a
   resposta já vai para o e-mail do cliente.

**Se o envio automático não for possível** (site aberto como arquivo, sem internet ou
e-mail ainda não ativado), o cliente vê o botão **"Enviar pelo meu e-mail"**, que abre o
aplicativo de e-mail dele com a mensagem já pronta e endereçada ao artista. Nenhum pedido
se perde por isso.

---

## Estrutura dos arquivos

```
portfolio-davi/
├── index.html              Portfólio: capa, obras, sobre, comissões, contato
├── pages/
│   ├── obra.html           Página de uma obra (zoom, vídeo, etapas, pedir comissão)
│   ├── painel.html         Painel do artista (perfil, obras, comissões, pedidos, conta)
│   ├── login.html          Área do artista (entrar)
│   └── cadastro.html       Criar a conta do artista (só quando ainda não existe)
├── css/
│   └── style.css           Estilo próprio (complementa o Bootstrap)
├── js/
│   ├── dados-base.js       Conteúdo publicado: perfil e obras (gerado pelo "Exportar para publicar")
│   ├── store.js            Dados: conta, obras, pedidos, envio por e-mail
│   ├── ui.js               Menu, rodapé, janela "Pedir comissão", avisos, utilidades
│   ├── home.js             Página principal
│   ├── obra.js             Página da obra
│   ├── painel.js           Painel do artista
│   ├── recorte.js          Janela de recorte da foto de perfil e do banner
│   └── auth.js             Login e cadastro
├── img/                    Imagens das obras de exemplo
└── vendor/                 Bootstrap 5.3 e jQuery 3.7 (cópias locais)
```

---

## Decisões e limitações (importante)

Este é um projeto **front-end**, sem servidor próprio. Por isso:

- **O perfil e as obras ficam salvos no navegador** (`localStorage`). As alterações feitas
  pelo Painel aparecem naquele navegador. Em outro computador, o site abre com os dados de
  `js/dados-base.js`. Para mudar o conteúdo publicado, use **Exportar para publicar** (seção
  acima) e substitua esse arquivo. Em um site real, o `js/store.js` seria ligado a um banco de
  dados (back-end) e as mudanças apareceriam para todos na hora.
- **Os pedidos chegam por e-mail**, que é o que importa para o artista. A lista na aba
  Pedidos é só uma cópia do que foi enviado naquele navegador.
- **A senha nunca fica em texto puro**: é guardada como hash PBKDF2 com sal (a conta de
  exemplo vem com um hash pronto, refeito em PBKDF2 no primeiro login). Mesmo assim, sem
  servidor, isso é uma proteção de demonstração.
- **As imagens são reduzidas** antes de salvar (obras até 1600 px), porque o `localStorage`
  tem cerca de 5 MB. A aba Conta mostra o espaço usado.
- **Vídeos são por link do YouTube ou do TikTok** (também aceita Shorts, Vimeo e `.mp4`): um vídeo não cabe no navegador.
  No TikTok, use o link completo (`tiktok.com/@usuario/video/...`). O link curto do aplicativo
  (`vm.tiktok.com/...`) não traz o número do vídeo; abra-o no navegador e copie o endereço completo.
- O e-mail do artista aparece no envio do formulário (é assim que o FormSubmit funciona).
  Depois de ativar, o FormSubmit oferece um código aleatório para usar no lugar do e-mail.
- Tudo que o visitante digita entra na página como **texto** (`.text()`), nunca como HTML,
  para evitar injeção de scripts.

> Observação: `img/Treino_de_pintura.png` tem 3,5 MB (2560×1440). Vale reduzir o
> arquivo se quiser deixar o site mais leve.

---

**Autor:** Davi Veloso — ADS / UNIALFA
**Disciplina:** Programação Web I — Prof. George Mendes Marra
