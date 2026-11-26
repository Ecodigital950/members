# Área de membros — molde padrão

Site estático (sem build). Funciona no GitHub Pages.

## Como criar um produto novo
1. Copie esta pasta.
2. Edite `config.js` (nome, textos, cores, conteúdos) **ou** use a tela `#/config` do site e copie o código em Backup > Copiar.
3. Troque as imagens em `assets/img/` e coloque os PDFs em `assets/pdf/`.
4. Suba para o GitHub.

## Adicionar conteúdo
- Vídeo: cole o link do YouTube, o código do vídeo ou o iframe inteiro. O site monta o player sozinho.
- PDF: coloque o arquivo em `assets/pdf/` e informe o caminho (ex.: `assets/pdf/guia.pdf`).
- Cada conteúdo tem capa. Vídeo sem capa usa a miniatura do YouTube.

## Liberado / bloqueado
Na tela `#/config` > "Conteúdos e acesso". Ao bloquear, o preço é obrigatório e só aparece para o aluno quando bloqueado.

## Testar no computador
    python3 -m http.server 8080   # abrir http://localhost:8080
(o leitor de PDF não funciona abrindo o arquivo direto, precisa de servidor)

## Ainda não incluído (próximas etapas)
Login por e-mail/telefone, gravação das configurações no Supabase (hoje ficam só no aparelho de quem edita), webhook PagHiper, compra de conteúdo bloqueado.

## Receitas (extras)
As 180 receitas do Saladelie ficam em `assets/receitas.js` + `assets/receitas/` e aparecem abaixo dos conteúdos, em "Extras".
Para produtos sem receitas: apague `assets/receitas.js` ou desligue em Ajustes > Extras.
