<a href="https://matheussilvacydevs.github.io"><img src="img/cartao-pt.jpg" width="100%" alt="Matheus Silva, DevOps e Cloud em Manaus"></a>

# Portfólio

**[matheussilvacydevs.github.io](https://matheussilvacydevs.github.io)** · [English version](https://matheussilvacydevs.github.io/en/)

Em Manaus, o Rio Negro e o Solimões correm lado a lado sem se misturar. O site segue a mesma ideia: no lado escuro está o que mantém cada projeto no ar, no lado claro está o que as pessoas usam.

## Como é feito

- **Sem framework.** O `build.mjs` lê os textos, monta as páginas em português e inglês e não usa nenhuma dependência.
- **Água de verdade.** A capa é um shader WebGL2 (`src/rio.js`). Sem WebGL, com economia de dados ou com "reduzir movimento" ligado, fica uma imagem parada.
- **Medição ao vivo.** O quadro "No ar agora" mede os sites direto do navegador de quem visita, sem servidor no meio.
- **Funciona sem JavaScript.** Os projetos, os textos e os trechos de código já vêm prontos no HTML.

## Mexer no site

```bash
node build.mjs     # escreve as páginas, o CSS e os scripts
npx serve .        # abre no navegador
```

| Pasta | O que tem |
|---|---|
| `conteudo/` | textos, lista de projetos e trechos de código |
| `src/` | visual, água e interações |
| `img/`, `fontes/` | imagens e letras |

O GitHub Pages publica a branch `main`.

## Licenças

As letras são [Archivo](https://github.com/Omnibus-Type/Archivo) e [IM Fell DW Pica](https://iginomarini.com/fell/), as duas com licença OFL. Os textos das licenças estão em `fontes/`.
