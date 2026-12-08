# Buquê de cubinhos

Um buquê de flores em 3D, montado cubinho por cubinho no navegador. Dá pra girar com o dedo ou com o mouse, trocar as cores e montar um arranjo novo.

Nenhuma flor é modelo pronto ou imagem: cada pétala é uma fórmula que decide onde vai um cubinho e de que cor.

## Rodar

```bash
pnpm install
pnpm dev
```

Abre em http://localhost:5197.

## Onde mexer

| Arquivo | O que tem |
|---|---|
| `src/bouquet/flowers.ts` | As fórmulas das flores e das folhas |
| `src/bouquet/palettes.ts` | As cores dos buquês sorteados |
| `src/bouquet/sunflowers.ts` | O buquê de girassóis |
| `src/bouquet/white-roses.ts` | O buquê de rosas brancas |
| `src/scene.ts` | Luz, câmera, giro e montagem |

Feito com TypeScript, Three.js e Vite.
