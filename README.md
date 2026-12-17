# Study

<img src="marca/logo.svg" width="240" alt="Study">

Site estático com questões comentadas para o Edital 03/2026 do IBGE (Recenseador, banca Cesgranrio). Não tem servidor nem instalação, e as questões são todas em texto.

- **Prova completa:** 60 questões (15 de Português, 15 de Matemática, 30 de Conhecimentos Técnicos), 4 horas, respostas só no final.
- **Questões infinitas:** sem tempo, resposta certa logo depois de confirmar, sem repetir até o banco acabar.
- Nos dois modos, sair da página faz errar a questão aberta.

## Publicar no GitHub Pages

1. Em github.com, crie um repositório novo e deixe como **Public**.
2. Na página do repositório, clique em **uploading an existing file**.
3. Arraste todos os arquivos e as pastas `dados`, `fontes` e `marca` para a página e clique em **Commit changes**. O `index.html` precisa ficar na raiz, não dentro de outra pasta.
4. Abra **Settings → Pages**. Em **Branch**, escolha `main` e `/ (root)` e clique em **Save**.
5. Espere alguns minutos. O endereço aparece nessa mesma tela, no formato `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

Para testar no computador, basta abrir o `index.html` com dois cliques.

## Arquivos

| Arquivo | O que tem |
| --- | --- |
| `index.html`, `style.css`, `app.js` | o site |
| `marca.js`, `marca/` | o nome, a logo animada, o ícone e a ilustração do início |
| `fontes/` | a fonte Outfit, com a licença dela (OFL) |
| `dados/portugues.js`, `dados/matematica.js`, `dados/tecnicos.js` | as questões, uma por linha |
| `dados/textos.js` | os textos das questões de compreensão |

## Acrescentar uma questão

Copie uma linha do arquivo da matéria, cole antes do `];` final e troque o conteúdo. Toda linha termina com vírgula, menos a última.

```js
{"id":"MIN-001","fonte":"IBGE 2010 – Recenseador (Cesgranrio) – questão 1","assunto":"Porcentagem","enunciado":"Quanto é 10% de 50?","opcoes":["1","5","10","15","20"],"correta":"B","explicacao":"10% de 50 = 50 ÷ 10 = 5."}
```

- `id` não pode repetir.
- `<b>palavra</b>` põe em negrito e `\n` pula linha.
- Tabela: `{t|Mês;Valor|Janeiro;10|Fevereiro;20}`. A primeira linha é o cabeçalho.
- `"texto": 0` mostra o primeiro texto de `dados/textos.js` acima do enunciado.

O tempo e a quantidade de questões da prova ficam no começo do `app.js`.

## De onde vêm as questões

O Study é um site de estudo independente, sem ligação com o IBGE ou a Cesgranrio.

Cada questão mostra a prova de origem acima do enunciado, e o gabarito é o oficial. Questões anuladas, que dependiam de figura ou fora do programa ficaram de fora, e alguns enunciados foram adaptados para dispensar o texto longo ou a imagem original. As explicações foram escritas para este projeto.

As marcadas como **Questão inédita** não caíram em prova: foram escritas a partir da apostila oficial do IBGE ou de textos próprios.

Como o site não tem servidor, o gabarito fica nos arquivos e pode ser visto por quem abrir o código.
