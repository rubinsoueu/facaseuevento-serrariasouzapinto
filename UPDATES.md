# Updates & Registro de Desenvolvimento - Serraria Souza Pinto

## [2026-09-14] - Otimização Responsiva Mobile & Tablet (Solução 01 + Opção B)
- **Header Mobile & Tablet**: Ocultado o botão secundário "Mídia Kit" no cabeçalho em telas `<= 992px`. Padronizado o botão principal "Fazer Meu Evento" em uma única linha sólida, com padding e tipografia calibrados, eliminando quebras de linha e sobreposição com o logo.
- **Mídia Kit na Hero (Opção B)**: Ações do Hero organizadas verticalmente no mobile, com botão secundário de alta legibilidade, ícone de download e rolagem suave para a seção de ficha técnica e download do PDF comercial oficial.
- **Prevenção de Corte no Safari iOS**: Espaçamentos verticais e margens da Hero calibrados para garantir que ambos os botões fiquem acima da dobra e livres da barra de navegação inferior do iPhone/Safari.
- **Desktop 100% Intacto**: Todas as regras aplicadas estritamente em `@media` queries mobile/tablet.

## [2026-08-07] - Inicialização da Landing Page B2B
- **Estrutura Base**: Criada a página HTML5 semântica isolada com 5 seções principais de alta conversão.
- **Design System**: Implementada a paleta oficial de cores sólidas da Serraria Souza Pinto (Concreto Verde `#425148`, Sálvia `#778D79`, Argila Real `#C07361`, Mousse de Pêssego `#EDBB96`, Lua do Norte `#F7F7DE`) sem uso de degradês.
- **Ficha Técnica & Métricas**: Cadastradas as métricas oficiais (Até 5.200 pessoas em shows, 2.500 pessoas em mesas/corporativo, +5.000m² internos, 3.120m² externos, pé-direito de 8 metros com tratamento acústico e laudos aprovados).
- **Mídia Kit**: Configurado o download direto da Apresentação Comercial em PDF (`assets/Apresentação Comercial Serraria0.pdf`).
- **Formulário B2B & Salesforce**: Criada validação JS com modal de confirmação, gancho `sendToSalesforce()` preparado para integração por Webhook/API + disparo direto via WhatsApp Comercial / telefone (`(31) 2342-3300`).
- **Otimização**: Carregamento ultra-rápido sem dependências externas pesadas (HTML/CSS/JS Vanilla puro).

## [2026-08-10] - Blindagem de Segurança, Anti-Abuso & Refatoração
- **Security Headers (`vercel.json`)**: Configurados cabeçalhos de segurança HTTP (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Content-Security-Policy`, `Referrer-Policy`) contra ataques de Clickjacking, XSS e MIME sniffing.
- **Serverless Proxy Endpoint (`/api/submit-lead.js`)**: Criada rota segura backend na Vercel para receber leads do formulário, ocultando chaves de API/Webhooks do Salesforce e CRM em variáveis de ambiente.
- **Módulo Encapsulado (IIFE)**: Encapsulado o `script.js` em uma IIFE fechada para evitar a contaminação ou sobrescrita do escopo global `window` por scripts maliciosos de extensões.
- **Proteção Anti-Abuso Tripla**:
  1. *Honeypot Multicamada*: Posicionamento fora da viewport (`left: -9999px`).
  2. *Time-Trap*: Bloqueio de submissões em menos de 2.5s do carregamento.
  3. *Rate Limiting Local*: Máximo de 3 tentativas por minuto por dispositivo.
- **Sanitização de WhatsApp**: Filtro contra injeção de Markdown e caracteres de controle no link final do WhatsApp.
- **Otimização UX**: Adicionados atributos de autofill padrão (`autocomplete="name"`, `organization`, `email`, `tel`).

## [2026-08-11] - Rastreamento de Tráfego Pago & Telefone Oficial
- **Telefone Comercial Oficial**: Atualizado o número oficial do comercial da Serraria Souza Pinto para `+55 31 97100-4956` (`(31) 97100-4956` / Ludmilla - SERRARIA CORP) no script de integração do WhatsApp e no rodapé da página.
- **Instalação do GTM (`GTM-5KH8PGVR`)**: Adicionado o script oficial do Google Tag Manager no `<head>` e o `<noscript>` no `<body>` do `index.html`.
- **Ajuste de CSP (`vercel.json`)**: Liberada a comunicação com `googletagmanager.com`, `google-analytics.com` e `doubleclick.net` na Content-Security-Policy para garantir métricas sem bloqueios do navegador.
- **Instrumentação `dataLayer` (`script.js`)**:
  - Evento `lead_form_submitted` disparado no envio do formulário B2B.
  - Evento `whatsapp_click` disparado na abertura do WhatsApp Comercial.

## [2026-08-17] - Refinamento da Ficha Técnica & Mobilidade
- **Ícone de Detalhamento Técnico**: Substituído o ícone de pulso médico por um ícone profissional de Prancheta/Checklist de Especificações Técnicas (Opção A).
- **Detalhamento de Transporte Público**: Atualizada a especificação para `Metrô Linha 1 (Laranja - Est. Central), Ônibus (Av. das Andradas, 615) & Apps`.
- **Integração Oficial com Salesforce Marketing Cloud (DEManager Stack 12)**: Implementado formulário oculto direcionado a `<iframe>` invisível gravando os leads diretamente na Data Extension `Leads_Serraria_Souza_Pinto` (MID `534016476` / Stack 12 WebCollect).
- **Ajuste de CSP (`vercel.json`)**: Liberada a comunicação com o endpoint `https://cl.s12.exct.net` no CSP do servidor Vercel.
