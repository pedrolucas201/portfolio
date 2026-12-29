// Todo texto do site e do CV. Cada afirmação tem fonte no dossiê do Pedro (fora do repo)
// ou no repositório público citado. Nada de métrica inventada.

export type Lang = 'pt' | 'en'
export type Status = 'ok' | 'testing' | 'paused' | 'ended' | 'off'

export type Link = { label: string; href: string }

// Diagrama de código público, ou de produto próprio privado só em blocos genéricos (sem nome interno, endpoint
// ou dado). Cada bloco tem lastro no código (fonte em comentário). x/y em % do quadro.
export type Diagram = {
  nodes: { id: string; label: string; x: number; y: number }[]
  edges: { from: string; to: string; label?: string }[]
}

export type Service = {
  id: string
  name: string
  status: Status
  period?: string
  role?: string
  summary: string
  highlights?: string[] // resultados do cargo: aba currículo e PDF
  stack: string[]
  live?: string // site público no ar
  shot?: string // print do site no ar, em public/shots
  architecture?: string // diagrama completo (archify), só de projeto próprio e em alto nível
  links?: Link[]
  diagram?: Diagram
  freela?: true // no PDF do CV vira uma linha só (cvFreelance), pra caber em 1 página
}

export type LogLine = { t: string; level: 'err' | 'warn' | 'ok' | 'info'; text: string }

export type Incident = {
  date: string
  service: string
  title: string
  symptom: string
  cause: string
  fix: string
  log: LogLine[]
  backoffMinutes?: number[]
  link?: Link
}

export type Content = {
  ui: {
    switchLang: string
    contactNav: string
    statusLabel: Record<Status, string>
    nav: {
      aria: string
      tabs: string
      collapse: string
      expand: string
      services: string
      overview: string
      work: string
      projects: string
      now: string
      method: string
      incidents: string
      stack: string
      cv: string
      requests: string
      contact: string
    }
    contact: { intro: string; copy: string }
    boot: { skip: string; lines: [string, string][]; done: string }
    top: { since: string; local: string; menu: string }
    cta: { projects: string; hello: string; email: string }
    kpi: { operational: string; commits: string; private: string; incident: string; incidents: string; stack: string }
    service: { open: string; close: string; architecture: string; live: string; code: string; measured: string; fullArchitecture: string }
    incident: { symptom: string; cause: string; fix: string; replay: string; backoff: string; resolved: string }
    activity: { title: string; snapshot: string }
    palette: { hint: string; placeholder: string; copyEmail: string; copied: string; download: string; none: string }
    stackProd: string
    stackKnown: string
    clean: { button: string; back: string }
    nowPage: { title: string; subtitle: string; commits: string; last: string; private: string }
    stackPage: { intro: string; legend: string; query: string; usedIn: string; none: string }
    education: string
    cvWork: string
    cvFreelance: string
    cvPage: { subtitle: string; summary: string; skills: string; download: string }
    projects: string
  }
  name: string // curto: sidebar e abertura
  fullName: string // título do início e currículo
  role: string
  availability: string
  location: string
  summary: string
  contacts: Link[]
  cv: Link
  work: Service[]
  projects: Service[]
  incidents: Incident[]
  stack: { prod: string[]; known: string[] }
  stackGroups: { label: string; items: string[] }[]
  education: string[]
  method: { title: string; text: string }[]
  about: { title: string; text: string }[]
  business: string // linha do início pra dono de negócio
  request: {
    title: string
    intro: string
    typeLabel: string
    types: string[]
    nameLabel: string
    messageLabel: string
    preview: string
    from: string
    empty: string
    send: string
    sendWhatsapp: string
    note: string
    signature: string
  }
}

export const EMAIL = 'devgomesss@gmail.com'
// Telefone: link wa.me dos pedidos e, escrito, na aba currículo e nos PDFs (ok do Pedro em 09/11/2026).
export const WHATSAPP = '5581993259534'
export const PHONE = { label: '+55 (81) 99325-9534', href: `tel:+${WHATSAPP}` }
export const GITHUB_USER = 'pedrolucas201'
// Repositórios públicos do gráfico de atividade e do total de commits. Lista fechada de propósito:
// nada de repo de cliente entra por acidente.
export const PUBLIC_REPOS = ['dashunlock', 'portfolio']
// Repositórios próprios da aba "agora". Privado mostra só contagem e data. Trabalho de cliente entra somado por
// empresa, com o mapa de repos fora do git (activity.private.json).
export const ACTIVITY_REPOS = ['dashunlock', 'gas-manager', 'portfolio']
export const CAREER_START = new Date(2024, 10, 1) // nov/2024, primeiro emprego como dev (CV)

const contacts: Link[] = [
  { label: EMAIL, href: `mailto:${EMAIL}` },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/gomesdev1' },
  { label: 'GitHub', href: `https://github.com/${GITHUB_USER}` },
]

const repo = (name: string): Link => ({ label: 'GitHub', href: `https://github.com/${GITHUB_USER}/${name}` })

const stack = {
  prod: ['Flutter', 'Dart', 'Go', 'React', 'React Native', 'PHP / Laravel', 'MySQL', 'PostgreSQL', 'Firebase', 'GCP', 'GitHub Actions', 'TypeScript'],
  known: ['Docker', 'Node.js', 'Java', 'Angular', 'Ionic', 'Capacitor'],
}

// Fonte: gas-manager (privado). App: expo-sqlite + lib/sync/outbox.ts; painel: web/ (React + Vite);
// API: backend/cmd/server (Go); banco: pgx/v5 no backend/go.mod; GCP: onde o backend roda (HANDOFF do gas-manager).
const gasDiagram = (l: { app: string; web: string; api: string }): Diagram => ({
  nodes: [
    { id: 'app', label: l.app, x: 17, y: 25 },
    { id: 'web', label: l.web, x: 17, y: 75 },
    { id: 'api', label: l.api, x: 52, y: 50 },
    { id: 'db', label: 'PostgreSQL', x: 85, y: 50 },
  ],
  edges: [
    { from: 'app', to: 'api' },
    { from: 'web', to: 'api' },
    { from: 'api', to: 'db' },
  ],
})

// Fonte: este repo. Conteúdo: src/content.ts; retrato: scripts/github-snapshot.mjs (prebuild);
// PDFs: scripts/cv-pdf.mjs sobre o cv.html do build; publicação: vercel deploy --prebuilt.
const portfolioDiagram = (l: { content: string; github: string; build: string; site: string; cv: string }): Diagram => ({
  nodes: [
    { id: 'content', label: l.content, x: 18, y: 25 },
    { id: 'github', label: l.github, x: 18, y: 75 },
    { id: 'build', label: l.build, x: 50, y: 50 },
    { id: 'site', label: l.site, x: 82, y: 25 },
    { id: 'cv', label: l.cv, x: 82, y: 75 },
  ],
  edges: [
    { from: 'content', to: 'build' },
    { from: 'github', to: 'build' },
    { from: 'build', to: 'site' },
    { from: 'build', to: 'cv' },
  ],
})

// Fonte: README do repo público dashunlock.
const dashUnlockDiagram = (l: { unit: string; app: string; report: string }): Diagram => ({
  nodes: [
    { id: 'unit', label: l.unit, x: 14, y: 50 },
    { id: 'app', label: l.app, x: 50, y: 50 },
    { id: 'report', label: l.report, x: 86, y: 50 },
  ],
  edges: [
    { from: 'unit', to: 'app' },
    { from: 'app', to: 'report' },
  ],
})

// Fonte: PR #36 do repo da La Carne (privado desde 12/2026). As linhas "teste" são do teste com 403 simulado, não de produção.
const incidentLog = (l: { fixTag: string; testTag: string; blocked: string; down: string; watch: string; r1: string; r2: string; reset: string }): LogLine[] => [
  { t: '22:05', level: 'err', text: 'permission-denied | App Check: 403 (appCheck/throttled)' },
  { t: '22:05', level: 'warn', text: l.blocked },
  { t: '22:21', level: 'info', text: l.down },
  { t: l.fixTag, level: 'info', text: l.watch },
  { t: l.testTag, level: 'warn', text: l.r1 },
  { t: l.testTag, level: 'warn', text: l.r2 },
  { t: l.testTag, level: 'ok', text: l.reset },
]

export const content: Record<Lang, Content> = {
  pt: {
    ui: {
      switchLang: 'EN',
      contactNav: 'Contato',
      statusLabel: { ok: 'operacional', testing: 'em testes', paused: 'pausado', ended: 'encerrado', off: 'fora do ar' },
      nav: {
        aria: 'Seções',
        tabs: 'Abas abertas',
        collapse: 'Recolher menu',
        expand: 'Abrir menu',
        services: 'serviços',
        overview: 'Início',
        work: 'Trabalho',
        projects: 'Projetos',
        now: 'Agora',
        method: 'Método',
        incidents: 'Incidentes',
        stack: 'Stack',
        cv: 'Currículo',
        requests: 'Pedidos',
        contact: 'Contato',
      },
      contact: { intro: 'Respondo por WhatsApp, e-mail ou LinkedIn.', copy: 'copiar' },
      boot: {
        skip: 'pular',
        lines: [
          ['GET /pedro/health', '200'],
          ['flutter', 'ok'],
          ['go', 'ok'],
          ['laravel', 'ok'],
          ['disponibilidade', 'remoto · tempo integral'],
        ],
        done: 'todos os sistemas operacionais',
      },
      top: { since: 'em produção desde nov/2024', local: 'Recife', menu: 'menu' },
      cta: { projects: 'Ver projetos', hello: 'Oi, Pedro! Vi seu portfólio.', email: 'E-mail' },
      kpi: {
        operational: 'serviços operacionais',
        commits: 'commits públicos · 90 dias',
        private: 'em repos privados',
        incident: 'incidente resolvido',
        incidents: 'incidentes resolvidos',
        stack: 'tecnologias em produção',
      },
      service: { open: 'detalhes', close: 'fechar', architecture: 'Arquitetura', live: 'Ver no ar', code: 'Ver código', measured: 'medido há {min} min · {pct}% no ar em {days} d', fullArchitecture: 'Arquitetura' },
      incident: {
        symptom: 'Sintoma',
        cause: 'Causa',
        fix: 'Correção',
        replay: 'rodar de novo',
        backoff: 'espera entre recargas (min)',
        resolved: 'resolvido',
      },
      activity: { title: 'commits públicos · 90 dias', snapshot: 'retrato de' },
      palette: {
        hint: 'comandos',
        placeholder: 'Ir para, copiar e-mail, baixar currículo…',
        copyEmail: 'Copiar e-mail',
        copied: 'e-mail copiado',
        download: 'Baixar currículo',
        none: 'Nada encontrado',
      },
      stackProd: 'Em produção',
      stackKnown: 'Também trabalho com',
      clean: { button: 'tela limpa', back: 'voltar' },
      nowPage: {
        title: 'Últimos 90 dias',
        subtitle: 'Gerado do histórico do git a cada build. Nenhum número aqui é escrito à mão.',
        commits: 'commits',
        last: 'último em',
        private: 'repositório privado: só contagem e data',
      },
      stackPage: {
        intro: 'Clique numa tecnologia pra ver onde ela roda.',
        legend: 'em produção',
        query: 'serviços onde stack contém',
        usedIn: 'usado em',
        none: 'Sem projeto em destaque aqui: aparece nos estudos e em repositórios menores do GitHub.',
      },
      education: 'Formação',
      cvWork: 'Experiência',
      cvFreelance: 'Freelas: sites de pedidos com painel da loja (La Carne Burger, Galeteria WJ) e site institucional (Lima Paz Advogados).',
      cvPage: { subtitle: 'Mesmo conteúdo do site, em formato de currículo.', summary: 'Resumo', skills: 'Competências', download: 'Baixar PDF' },
      projects: 'Projetos',
    },
    name: 'Pedro Lucas',
    fullName: 'Pedro Lucas Gomes da Silva',
    role: 'Desenvolvedor Go (Golang) · Back-end · Flutter',
    availability: 'Disponível · remoto · tempo integral',
    location: 'Vitória de Santo Antão, PE, Brasil',
    summary:
      'Backends em Go (Golang) em produção para clientes, com APIs REST, webhooks idempotentes e testes com banco real, e um produto próprio em Go e PostgreSQL. Também desenvolvo apps Flutter e já mantive plataforma Laravel (PHP) em produção.',
    contacts,
    cv: { label: 'Currículo (PDF)', href: '/cv-pt.pdf' },
    work: [
      {
        id: 'invo',
        name: 'Invo Consulting',
        status: 'ended',
        period: 'ago/2024 – dez/2026',
        role: 'Desenvolvedor Backend Go e Mobile Flutter (PJ, remoto)',
        summary:
          'Projetos de clientes: 2 apps Flutter e 2 backends em Go no Google Cloud, do levantamento de requisitos ao suporte. Um app de navegação para transporte de carga, em teste com motorista em campo, e uma plataforma fiscal B2B.',
        highlights: [
          'Backend em Go serverless como proxy dos serviços de mapas, com cache, limite de uso por usuário e troca de fornecedor sem lançar nova versão do app.',
          'Regras novas de servidor lançadas primeiro em "modo sombra": calculam e registram sem alterar a resposta, até serem ativadas por variável de ambiente.',
          'Webhooks idempotentes e reconciliação diária com várias instâncias no ar; operação irreversível só atrás de flag.',
          'Telemetria de campo com fila local, envio em lote e backoff, usada para achar chamada sem timeout e recálculo de rota em loop.',
          'Testes em Go table-driven e de integração com MySQL real; mais de 800 testes automatizados no app Flutter.',
        ],
        stack: ['Go', 'Flutter', 'MySQL', 'GCP', 'GitHub Actions'],
      },
      {
        id: 'pierfans',
        name: 'Pierfans',
        status: 'ended',
        period: 'jun/2026 – out/2026',
        role: 'Desenvolvedor Full Stack (PJ, remoto)',
        summary: 'Plataforma de conteúdo por assinatura. Evolução e manutenção da plataforma web em produção.',
        stack: ['Laravel 11', 'PHP 8.3', 'MySQL'],
      },
      {
        id: 'virtual-vision',
        name: 'Virtual Vision',
        status: 'ended',
        period: 'nov/2024 – jan/2026',
        role: 'Desenvolvedor Full Stack (presencial, Recife)',
        summary:
          'ConectaSUAS, SaaS de gestão pública com servidor central e um servidor por município, atendendo 5 prefeituras. Também acumulei o papel de QA do time.',
        stack: ['Java 11', 'JSP', 'JavaScript', 'PostgreSQL', 'Angular', 'Ionic', 'Capacitor'],
      },
    ],
    projects: [
      {
        id: 'lacarne',
        name: 'La Carne Burger',
        status: 'ok',
        freela: true,
        summary:
          'Freela: site de pedidos de uma hamburgueria, que manda o pedido pronto pro WhatsApp da loja, sem app de delivery no meio, com painel pra loja.',
        stack: ['JavaScript', 'Firebase', 'Firestore', 'App Check'],
        live: 'https://lacarne.com.br',
        shot: '/shots/lacarne.webp',
      },
      {
        id: 'galeteria',
        name: 'Galeteria WJ',
        status: 'ok',
        freela: true,
        summary:
          'Freela: site de pedidos de um restaurante, com painel do balcão e app Android que toca alarme a cada pedido novo, mesmo com a tela apagada, e imprime a comanda na térmica. O WhatsApp abre no aceite e na saída pra entrega.',
        stack: ['React', 'TypeScript', 'Vite', 'Firebase', 'Firestore', 'Kotlin', 'Android'],
        live: 'https://galeteriawj.com.br',
        shot: '/shots/galeteria.webp',
      },
      {
        id: 'limapaz',
        name: 'Lima Paz Advogados',
        status: 'ok',
        freela: true,
        summary:
          'Freela: site institucional de um escritório de advocacia, pensado pro celular e pra anúncio pago: áreas de atuação, contato pelo WhatsApp e mapa, dentro das regras de publicidade da OAB. Meta e Google só carregam depois do aceite de cookies.',
        stack: ['React', 'Vite', 'Tailwind CSS', 'Firebase'],
        live: 'https://limapaz.adv.br',
        shot: '/shots/limapaz.webp',
      },
      {
        id: 'vigia',
        name: 'vigia',
        status: 'ok',
        summary:
          'Monitor de disponibilidade em Go, só com a biblioteca padrão: mede os serviços em paralelo a cada 15 minutos, tenta três vezes antes de dizer que caiu e publica 30 dias de histórico em JSON. É a medição que aparece no card do Portfólio. Código aberto.',
        stack: ['Go', 'GitHub Actions'],
        links: [repo('vigia')],
      },
      {
        id: 'gas',
        name: 'Gestão de revenda de gás',
        status: 'paused',
        summary:
          'Produto próprio, já usado no dia a dia de uma revenda: painel web, app offline-first pro entregador e backend em Go com sincronização que pode repetir sem duplicar nada. Código privado.',
        stack: ['React', 'Vite', 'React Native', 'Go', 'PostgreSQL'],
        diagram: gasDiagram({ app: 'App do entregador (offline, SQLite)', web: 'Painel web', api: 'API Go (GCP)' }),
      },
      {
        id: 'dashunlock',
        name: 'DashUnlock',
        status: 'testing',
        summary:
          'App Android open source, só leitura: mostra o que vem na central multimídia do carro (Android real × anunciado, hardware, apps de fábrica, pacotes de risco conhecidos). Versão com testers.',
        stack: ['Java', 'Android'],
        links: [repo('dashunlock')],
        diagram: dashUnlockDiagram({ unit: 'Central multimídia', app: 'DashUnlock (só leitura)', report: 'Relatório' }),
      },
      {
        id: 'portfolio',
        name: 'Portfólio',
        status: 'ok',
        summary:
          'Portfólio em formato de console de monitoramento: React 19 + TypeScript, abas com #hash, Ctrl+K, CV em PDF gerado do mesmo conteúdo, atividade lida do git e testes. Código aberto.',
        stack: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Vitest', 'GitHub Actions'],
        links: [repo('portfolio')],
        diagram: portfolioDiagram({ content: 'Conteúdo pt/en', github: 'API do GitHub', build: 'Build (retrato do git)', site: 'Site (Vercel)', cv: 'CV em PDF' }),
      },
    ],
    incidents: [
      {
        date: '08/11/2026',
        service: 'La Carne Burger',
        title: 'Painel da loja fora por 16 min',
        symptom: 'Das 22:05 às 22:21 o painel parou com "App Check: 403 (throttled)".',
        cause:
          'Quando a troca do token do App Check volta 403, o SDK trava a aba por 24 h. A trava fica só na memória.',
        fix: 'O painel confere o token a cada minuto e, se travou, avisa e recarrega sozinho com espera crescente pra não piorar a nota do reCAPTCHA.',
        log: incidentLog({
          fixTag: 'correção',
          testTag: 'teste',
          blocked: 'SDK: novas tentativas só daqui a 23h59m59s',
          down: 'painel volta após recarregar a aba (a trava era só em memória)',
          watch: 'watchdog: confere o token a cada 60 s',
          r1: '403 simulado → travado, recarrega em 1 min',
          r2: '403 de novo → recarrega em 2 min',
          reset: 'token bom → contagem zerada · 63/63 testes',
        }),
        backoffMinutes: [1, 2, 4, 8, 15],
      },
      {
        date: '26/06/2026',
        service: 'Gestão de revenda de gás',
        title: 'Vendas sumiram da tela sem nenhuma ter sido apagada',
        symptom: 'Um celular ficou com a sincronização travada e cerca de 16 cancelamentos na fila. Quando destravou, subiram todos de uma vez, e as vendas sumiram do app e do painel.',
        cause: 'Nada foi apagado: as vendas estavam marcadas como canceladas. O app mandava qualquer quantidade de cancelamentos sem perguntar, e cancelar não tinha volta.',
        fix: 'Com 3 ou mais cancelamentos pendentes, o app para e pede confirmação. Cancelar passou a ter volta, e cancelar e restaurar seguem uma sequência única, pra todos os aparelhos chegarem ao mesmo resultado.',
        log: [
          { t: 'fila', level: 'warn', text: 'celular sem sincronizar, ~16 cancelamentos parados' },
          { t: 'sync', level: 'err', text: 'destravou e enviou tudo de uma vez' },
          { t: 'painel', level: 'err', text: 'vendas somem da tela' },
          { t: 'banco', level: 'info', text: 'nada apagado, só marcado como cancelado' },
          { t: 'correção', level: 'info', text: '3 ou mais: para e pede confirmação' },
          { t: 'correção', level: 'info', text: 'cancelar agora tem volta' },
          { t: '27/06', level: 'ok', text: 'as duas correções em produção' },
        ],
      },
    ],
    stack,
    stackGroups: [
      { label: 'Linguagens', items: ['Dart', 'Go', 'PHP', 'JavaScript', 'TypeScript', 'Java'] },
      { label: 'Mobile e front-end', items: ['Flutter', 'React', 'React Native', 'Vite', 'Tailwind CSS', 'Angular', 'Ionic', 'Capacitor', 'Android'] },
      { label: 'Back-end', items: ['Go', 'Laravel', 'Node.js', 'JSP'] },
      { label: 'Dados', items: ['PostgreSQL', 'MySQL', 'Firebase', 'Firestore'] },
      { label: 'Infra e CI', items: ['GCP', 'Docker', 'GitHub Actions'] },
    ],
    education: ['Análise e Desenvolvimento de Sistemas, UNINASSAU (2026 – 2028, em andamento)', 'Português nativo · inglês intermediário-avançado (B2)'],
    about: [
      { title: 'Hoje', text: 'Disponível para uma vaga remota em tempo integral. Até dezembro de 2026 trabalhei como PJ, remoto, nos projetos da Invo, entregando apps Flutter e backends em Go, do levantamento de requisitos ao suporte. Curso ADS na UNINASSAU.' },
      { title: 'Como trabalho', text: 'Antes de codar, escrevo o critério de pronto, incluindo o que não pode acontecer. Causa raiz eu confiro no código e no estado real, não suponho. Teste verde só prova o que exercita: quando depende do aparelho, valido em aparelho real. E em produção sem staging, subo com o rollback pronto.' },
      { title: 'Origem', text: 'Na Virtual Vision, em Recife, a partir de novembro de 2024, trabalhei já em produção crítica: o ConectaSUAS, SaaS de gestão pública usado por 5 prefeituras. Ali aprendi a manter sistema no ar, achar causa raiz lendo log e subir hotfix com rollback planejado. Também acumulei o papel de QA do time.' },
    ],
    business: 'Também faço sites e sistemas para negócios. Três estão no ar, dois deles com pedido pelo WhatsApp e painel da loja.',
    method: [
      { title: 'Critério de pronto antes do código', text: 'Escrevo o que tem que acontecer, e o que não pode acontecer, antes de implementar.' },
      { title: 'Causa raiz, não sintoma', text: 'Hipótese não é fato: confiro no código e no estado real antes de afirmar a causa.' },
      { title: 'Teste prova só o que exercita', text: 'Teste verde não substitui aparelho real quando o critério depende do aparelho.' },
      { title: 'Deploy com volta planejada', text: 'Em produção sem staging, valido antes de subir e deixo o rollback pronto.' },
      { title: 'IA como apoio', text: 'Uso IA como ferramenta, sempre revisando o diff e os testes.' },
      { title: 'Falha também é resultado', text: 'Registro o que foi tentado, por que falhou e o que faria reabrir.' },
    ],
    request: {
      title: 'Abra um pedido',
      intro: 'Projeto pra construir, vaga ou uma ideia ainda crua. Não tem servidor aqui: o site só monta a mensagem, e ela abre pronta no seu WhatsApp ou no seu e-mail.',
      typeLabel: 'Tipo',
      types: ['Projeto', 'Vaga', 'Ideia', 'Outro'],
      nameLabel: 'Seu nome',
      messageLabel: 'O que você precisa, e pra quando?',
      preview: 'prévia do chamado',
      from: 'de',
      empty: 'escreva o pedido pra liberar o envio',
      send: 'Enviar por e-mail',
      sendWhatsapp: 'Enviar no WhatsApp',
      note: 'Nada é guardado: o envio acontece no seu próprio app.',
      signature: 'enviado pelo portfólio',
    },
  },
  en: {
    ui: {
      switchLang: 'PT',
      contactNav: 'Contact',
      statusLabel: { ok: 'operational', testing: 'in testing', paused: 'paused', ended: 'ended', off: 'offline' },
      nav: {
        aria: 'Sections',
        tabs: 'Open tabs',
        collapse: 'Collapse menu',
        expand: 'Expand menu',
        services: 'services',
        overview: 'Home',
        work: 'Work',
        projects: 'Projects',
        now: 'Now',
        method: 'Method',
        incidents: 'Incidents',
        stack: 'Stack',
        cv: 'Resume',
        requests: 'Requests',
        contact: 'Contact',
      },
      contact: { intro: 'I reply on WhatsApp, by email or on LinkedIn.', copy: 'copy' },
      boot: {
        skip: 'skip',
        lines: [
          ['GET /pedro/health', '200'],
          ['flutter', 'ok'],
          ['go', 'ok'],
          ['laravel', 'ok'],
          ['availability', 'remote · full-time'],
        ],
        done: 'all systems operational',
      },
      top: { since: 'in production since Nov 2024', local: 'Recife', menu: 'menu' },
      cta: { projects: 'See projects', hello: 'Hi Pedro! I saw your portfolio.', email: 'Email' },
      kpi: {
        operational: 'operational services',
        commits: 'public commits · 90 days',
        private: 'in private repos',
        incident: 'resolved incident',
        incidents: 'resolved incidents',
        stack: 'technologies in production',
      },
      service: { open: 'details', close: 'close', architecture: 'Architecture', live: 'See it live', code: 'View code', measured: 'checked {min} min ago · {pct}% up in {days} d', fullArchitecture: 'Architecture' },
      incident: {
        symptom: 'Symptom',
        cause: 'Cause',
        fix: 'Fix',
        replay: 'replay',
        backoff: 'wait between reloads (min)',
        resolved: 'resolved',
      },
      activity: { title: 'public commits · 90 days', snapshot: 'snapshot from' },
      palette: {
        hint: 'commands',
        placeholder: 'Go to, copy email, download resume…',
        copyEmail: 'Copy email',
        copied: 'email copied',
        download: 'Download resume',
        none: 'Nothing found',
      },
      stackProd: 'In production',
      stackKnown: 'Also work with',
      clean: { button: 'clean screen', back: 'back' },
      nowPage: {
        title: 'Last 90 days',
        subtitle: 'Generated from git history on every build. No number here is typed by hand.',
        commits: 'commits',
        last: 'last on',
        private: 'private repository: count and date only',
      },
      stackPage: {
        intro: 'Click a technology to see where it runs.',
        legend: 'in production',
        query: 'services where stack contains',
        usedIn: 'used in',
        none: 'No featured project here: it shows up in studies and smaller GitHub repositories.',
      },
      education: 'Education',
      cvWork: 'Experience',
      cvFreelance: 'Freelance: ordering sites with a store dashboard (La Carne Burger, Galeteria WJ) and a law firm website (Lima Paz Advogados).',
      cvPage: { subtitle: 'Same content as the site, in resume format.', summary: 'Summary', skills: 'Skills', download: 'Download PDF' },
      projects: 'Projects',
    },
    name: 'Pedro Lucas',
    fullName: 'Pedro Lucas Gomes da Silva',
    role: 'Go (Golang) Developer · Back-end · Flutter',
    availability: 'Available · remote · full-time',
    location: 'Vitória de Santo Antão, PE, Brazil',
    summary:
      'Go (Golang) backends in production for clients, with REST APIs, idempotent webhooks and tests against a real database, plus a product of my own in Go and PostgreSQL. I also build Flutter apps and have maintained a Laravel (PHP) platform in production.',
    contacts,
    cv: { label: 'Resume (PDF)', href: '/cv-en.pdf' },
    work: [
      {
        id: 'invo',
        name: 'Invo Consulting',
        status: 'ended',
        period: 'Aug 2024 – Dec 2026',
        role: 'Go Backend & Flutter Mobile Developer (contractor, remote)',
        summary:
          'Client projects: 2 Flutter apps and 2 Go backends on Google Cloud, from requirements to post-launch support. A navigation app for freight transport, field-tested by a driver, and a B2B tax platform.',
        highlights: [
          'Serverless Go backend acting as a proxy for map services, with caching, per-user usage limits and provider switching without shipping a new app version.',
          'New server rules shipped first in "shadow mode": they compute and log without changing the response until an environment variable turns them on.',
          'Idempotent webhooks and daily reconciliation across multiple instances; irreversible operations only behind a flag.',
          'Field telemetry with a local queue, batching and backoff, used to find calls without a timeout and a route recalculation loop.',
          'Table-driven Go tests and integration tests against a real MySQL database; more than 800 automated tests in the Flutter app.',
        ],
        stack: ['Go', 'Flutter', 'MySQL', 'GCP', 'GitHub Actions'],
      },
      {
        id: 'pierfans',
        name: 'Pierfans',
        status: 'ended',
        period: 'Jun 2026 – Oct 2026',
        role: 'Full Stack Developer (contractor, remote)',
        summary: 'Subscription content platform. Evolving and maintaining the web platform in production.',
        stack: ['Laravel 11', 'PHP 8.3', 'MySQL'],
      },
      {
        id: 'virtual-vision',
        name: 'Virtual Vision',
        status: 'ended',
        period: 'Nov 2024 – Jan 2026',
        role: 'Full Stack Developer (on-site, Recife)',
        summary:
          'ConectaSUAS, a public-management SaaS with a central server and one server per municipality, serving 5 city governments. I also took on the team’s QA role.',
        stack: ['Java 11', 'JSP', 'JavaScript', 'PostgreSQL', 'Angular', 'Ionic', 'Capacitor'],
      },
    ],
    projects: [
      {
        id: 'lacarne',
        name: 'La Carne Burger',
        status: 'ok',
        freela: true,
        summary:
          'Freelance: ordering site for a burger place that sends the finished order to the restaurant’s WhatsApp, no delivery app in between, plus a store dashboard.',
        stack: ['JavaScript', 'Firebase', 'Firestore', 'App Check'],
        live: 'https://lacarne.com.br',
        shot: '/shots/lacarne.webp',
      },
      {
        id: 'galeteria',
        name: 'Galeteria WJ',
        status: 'ok',
        freela: true,
        summary:
          'Freelance: ordering site for a restaurant, with a counter dashboard and an Android app that rings an alarm on every new order, even with the screen off, and prints the ticket on the thermal printer. WhatsApp opens when an order is accepted and when it leaves for delivery.',
        stack: ['React', 'TypeScript', 'Vite', 'Firebase', 'Firestore', 'Kotlin', 'Android'],
        live: 'https://galeteriawj.com.br',
        shot: '/shots/galeteria.webp',
      },
      {
        id: 'limapaz',
        name: 'Lima Paz Advogados',
        status: 'ok',
        freela: true,
        summary:
          'Freelance: website for a law firm, built for mobile and paid ads: practice areas, WhatsApp contact and map, within the Brazilian Bar’s advertising rules. Meta and Google only load after cookie consent.',
        stack: ['React', 'Vite', 'Tailwind CSS', 'Firebase'],
        live: 'https://limapaz.adv.br',
        shot: '/shots/limapaz.webp',
      },
      {
        id: 'vigia',
        name: 'vigia',
        status: 'ok',
        summary:
          'Uptime checker in Go, standard library only: checks every service in parallel every 15 minutes, tries three times before calling one down, and publishes a 30-day history as JSON. It feeds the measurement shown on the Portfolio card. Open source.',
        stack: ['Go', 'GitHub Actions'],
        links: [repo('vigia')],
      },
      {
        id: 'gas',
        name: 'Gas distributor management',
        status: 'paused',
        summary:
          'My own product, already used in a distributor’s daily operation: web dashboard, offline-first delivery app and a Go backend whose sync can be retried without duplicating anything. Private code.',
        stack: ['React', 'Vite', 'React Native', 'Go', 'PostgreSQL'],
        diagram: gasDiagram({ app: 'Delivery app (offline, SQLite)', web: 'Web dashboard', api: 'Go API (GCP)' }),
      },
      {
        id: 'dashunlock',
        name: 'DashUnlock',
        status: 'testing',
        summary:
          'Open-source, read-only Android app that shows what ships in a car head unit (real vs. advertised Android, hardware, factory apps, known risky packages). Now with testers.',
        stack: ['Java', 'Android'],
        links: [repo('dashunlock')],
        diagram: dashUnlockDiagram({ unit: 'Head unit', app: 'DashUnlock (read-only)', report: 'Report' }),
      },
      {
        id: 'portfolio',
        name: 'Portfolio',
        status: 'ok',
        summary:
          'Portfolio styled as a monitoring console: React 19 + TypeScript, #hash tabs, Ctrl+K, a PDF resume generated from the same content, activity read from git, and tests. Open source.',
        stack: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Vitest', 'GitHub Actions'],
        links: [repo('portfolio')],
        diagram: portfolioDiagram({ content: 'Content pt/en', github: 'GitHub API', build: 'Build (git snapshot)', site: 'Site (Vercel)', cv: 'PDF resume' }),
      },
    ],
    incidents: [
      {
        date: '2026-11-08',
        service: 'La Carne Burger',
        title: 'Store dashboard down for 16 min',
        symptom: 'From 22:05 to 22:21 the dashboard stopped with "App Check: 403 (throttled)".',
        cause: 'When the App Check token exchange returns 403, the SDK locks the tab for 24 h. The lock lives only in memory.',
        fix: 'The dashboard checks the token every minute and, if locked, warns and reloads itself with growing backoff so the reCAPTCHA score doesn’t get worse.',
        log: incidentLog({
          fixTag: 'fix',
          testTag: 'test',
          blocked: 'SDK: next attempt allowed in 23h59m59s',
          down: 'dashboard back after a tab reload (the lock was in memory only)',
          watch: 'watchdog: checks the token every 60 s',
          r1: 'simulated 403 → locked, reload in 1 min',
          r2: '403 again → reload in 2 min',
          reset: 'good token → counter reset · 63/63 tests',
        }),
        backoffMinutes: [1, 2, 4, 8, 15],
      },
      {
        date: '2026-06-26',
        service: 'Gas distributor management',
        title: 'Sales vanished from the screen, yet none had been deleted',
        symptom: 'One phone had its sync stuck with about 16 cancellations queued. When it recovered, they all went up at once and the sales vanished from the app and the dashboard.',
        cause: 'Nothing was deleted: the sales were marked as cancelled. The app would send any number of cancellations without asking, and cancelling could not be undone.',
        fix: 'With 3 or more pending cancellations, the app stops and asks for confirmation. Cancelling can now be undone, and cancel and restore follow a single sequence so every device reaches the same result.',
        log: [
          { t: 'queue', level: 'warn', text: 'phone not syncing, ~16 cancellations waiting' },
          { t: 'sync', level: 'err', text: 'recovered and sent everything at once' },
          { t: 'panel', level: 'err', text: 'sales vanish from the screen' },
          { t: 'db', level: 'info', text: 'nothing deleted, only marked as cancelled' },
          { t: 'fix', level: 'info', text: '3 or more: stops and asks for confirmation' },
          { t: 'fix', level: 'info', text: 'cancelling can now be undone' },
          { t: '06-27', level: 'ok', text: 'both fixes in production' },
        ],
      },
    ],
    stack,
    stackGroups: [
      { label: 'Languages', items: ['Dart', 'Go', 'PHP', 'JavaScript', 'TypeScript', 'Java'] },
      { label: 'Mobile & front-end', items: ['Flutter', 'React', 'React Native', 'Vite', 'Tailwind CSS', 'Angular', 'Ionic', 'Capacitor', 'Android'] },
      { label: 'Back-end', items: ['Go', 'Laravel', 'Node.js', 'JSP'] },
      { label: 'Data', items: ['PostgreSQL', 'MySQL', 'Firebase', 'Firestore'] },
      { label: 'Infra & CI', items: ['GCP', 'Docker', 'GitHub Actions'] },
    ],
    education: ['Systems Analysis and Development, UNINASSAU (2026 – 2028, in progress)', 'Portuguese native · English upper-intermediate (B2)'],
    about: [
      { title: 'Today', text: 'Available for a full-time remote role. Until December 2026 I worked as a remote contractor on Invo projects, delivering Flutter apps and Go backends, from requirements to post-launch support. I study Systems Analysis and Development at UNINASSAU.' },
      { title: 'How I work', text: 'Before coding, I write the definition of done, including what must not happen. I check root causes in the code and the live state instead of assuming. A green test proves only what it exercises: when it depends on the device, I validate on a real device. And in production without staging, I ship with the rollback ready.' },
      { title: 'Origin', text: 'At Virtual Vision, in Recife, from November 2024, I worked straight away on critical production: ConectaSUAS, a public-management SaaS used by 5 city governments. There I learned to keep a system running, find root causes by reading logs and ship hotfixes with a planned rollback. I also took on the team’s QA role.' },
    ],
    business: 'I also build websites and systems for businesses. Three are live, two of them with WhatsApp orders and a store dashboard.',
    method: [
      { title: 'Definition of done before code', text: 'I write down what must happen, and what must not, before implementing.' },
      { title: 'Root cause, not symptom', text: 'A hypothesis isn’t a fact: I check the code and the live state before naming the cause.' },
      { title: 'Tests prove only what they exercise', text: 'A green test doesn’t replace a real device when the criterion depends on the device.' },
      { title: 'Deploys with a way back', text: 'In production without staging, I validate before shipping and keep the rollback ready.' },
      { title: 'AI as support', text: 'I use AI as a tool, always reviewing the diff and the tests.' },
      { title: 'Failure is a result too', text: 'I log what was tried, why it failed and what would reopen it.' },
    ],
    request: {
      title: 'Open a request',
      intro: 'A project to build, a role or a rough idea. There’s no server here: the site only drafts the message, and it opens ready in your WhatsApp or email.',
      typeLabel: 'Type',
      types: ['Project', 'Role', 'Idea', 'Other'],
      nameLabel: 'Your name',
      messageLabel: 'What do you need, and by when?',
      preview: 'ticket preview',
      from: 'from',
      empty: 'write your request to enable sending',
      send: 'Send by email',
      sendWhatsapp: 'Send on WhatsApp',
      note: 'Nothing is stored: sending happens in your own app.',
      signature: 'sent from the portfolio',
    },
  },
}
