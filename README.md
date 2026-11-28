# Black Ross — novo site

Site estático (HTML + CSS + JS puro), mobile-first. Não precisa de instalação nem de build.

## Como rodar no VS Code

1. Descompacte a pasta `blackross-site` e abra no VS Code (**Arquivo › Abrir pasta**).
2. Instale a extensão **Live Server** (Ritwick Dey), se ainda não tiver.
3. Clique com o botão direito em `index.html` › **Open with Live Server**.
4. Para ver no celular: com o PC e o celular no mesmo Wi-Fi, abra `http://IP-DO-PC:5500` no celular.
   Ou use o modo dispositivo do navegador (F12 › ícone de celular).

## Estrutura

```
index.html            Home
sobre.html            A Black Ross
investimentos.html    Renda fixa, fundos, ações, FIIs, internacional
previdencia.html      PGBL, VGBL e sucessão
seguros.html          Vida, residencial, auto, empresarial
consorcios.html       Imóveis, veículos, pesados
capitalizacao.html    Sorteios, reserva, garantia de aluguel
credito.html          Crédito com garantia, imobiliário, empresas
contato.html          Formulário + mapa
assets/css/style.css  Todo o visual (cores e fontes no topo, em :root)
assets/js/main.js     Menu mobile, animações, formulário
assets/img/           Logo/favicon
```

## Trocar cores e fontes

Tudo fica nas variáveis do topo de `assets/css/style.css` (`--gold`, `--ink`, `--serif` etc.).

## Pendências antes de publicar

- [ ] Logo oficial (substituir o SVG aproximado em todas as páginas e o `favicon.svg`)
- [ ] Razão social, CNPJ e texto oficial de disclaimer da XP (rodapé)
- [ ] Telefones de SAC e Ouvidoria da XP (rodapé)
- [ ] Links oficiais "Acesse sua conta" / "Abra sua conta" com o código do escritório (no VS Code, Ctrl+Shift+H e substitua `https://www.xpi.com.br/` em todos os arquivos)
- [ ] Links do LinkedIn e Facebook
- [ ] Biografia e foto do Sandro (sobre.html), imagens e títulos dos artigos
- [ ] Integrar o formulário (hoje só valida e mostra mensagem) — ex.: PHP na KingHost, Formspree ou CRM
- [ ] Política de privacidade (LGPD)
- [ ] Remover a meta tag `robots noindex` de todas as páginas (está lá só para a prévia no GitHub Pages)
- [ ] Aprovação do material pelo compliance/marketing da XP
- [ ] Confirmar quais produtos (seguros, consórcio, capitalização, crédito) o escritório está habilitado a oferecer

## Publicar na KingHost

Envie o conteúdo da pasta por FTP para `public_html` (ou `www`). Se o WordPress atual continuar no ar,
faça backup antes e combine a troca com o suporte da KingHost.
