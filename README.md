# pedro-lucas · portfólio

No ar: https://pedrolucasgomes.vercel.app

Portfólio em formato de console de monitoramento: experiências e projetos como serviços com status, casos
técnicos como incidentes resolvidos (sintoma → causa → correção) e atividade lida do git a cada build.

```bash
npm install
npm run dev        # local
npm test           # vitest
npm run typecheck && npm run lint && npm run build
npm run cv         # gera public/cv-{pt,en}.pdf (precisa do build servido em localhost:4173)
npm run og         # gera public/og.png, a imagem de prévia do link
```

## Decisões

- **Vite + React 19 + TypeScript + Tailwind v4, sem router e sem lib de UI.** As abas usam o `#hash` da URL
  (`useTabs`): link direto e o botão "voltar" funcionam sem dependência nova. A aba "agora" sai do git (`scripts/github-snapshot.mjs`); de repositório privado entram só contagem e datas.
- **Conteúdo separado da UI.** Todo texto do site e do CV fica em `src/content.ts`, tipado por `Content`.
  Faltar uma chave em pt ou em en é erro de compilação.
- **i18n por estado.** `useState<Lang>` mais `document.documentElement.lang`, sem biblioteca.
- **O navegador não chama a API do GitHub.** O limite de 60 chamadas por hora estourava em rede compartilhada.
  Os commits vêm de um retrato gravado no build (`scripts/github-snapshot.mjs`, no `prebuild`), que a tela mostra com a data.
- **Status medido, não declarado.** O `src/lib/status.ts` lê a última medição do
  [vigia](https://github.com/pedrolucas201/vigia), um programa em Go que roda a cada 15 minutos. Medição com mais de
  1 hora é ignorada.
- **CV em PDF gerado do próprio site.** `cv.html` renderiza o mesmo `content.ts`, e o Chrome headless imprime
  os PDFs. Não tem `window.print()`: no celular o botão baixa o arquivo.
- **Testes de comportamento, não de markup:** paleta Ctrl+K, abas e hash, abertura, medição do vigia e uma
  guarda de conteúdo. A guarda verifica que site, CV e commits não citam cliente sob NDA nem dado privado. Os
  termos ficam só como hash, pra guarda não publicar o que protege.
- **Acessibilidade:** contraste AA, `prefers-reduced-motion` respeitado (sem abertura e sem animação),
  navegação toda por teclado e seções com `aria-labelledby`.
- Ícone de download: [Lucide](https://lucide.dev) (licença ISC).
