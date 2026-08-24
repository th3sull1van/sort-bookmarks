<div align="center">

# 📑 Organizador de Marcadores — Extensão Chrome (Manifest V3)

**Organize e ordene facilmente seus favoritos e subpastas do Google Chrome com Auto-Sort em tempo real e suporte a 20 idiomas.**

<p align="center">
  <a href="README.md"><b>English</b></a> •
  <a href="README_pt-BR.md"><b>Português (Brasil)</b></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Manifest-V3-6366f1?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Manifest V3">
  <img src="https://img.shields.io/badge/Idiomas-20%20Suportados-06b6d4?style=for-the-badge&logo=translate&logoColor=white" alt="20 Idiomas">
  <img src="https://img.shields.io/badge/Licen%C3%A7a-MIT-10b981?style=for-the-badge" alt="Licença MIT">
  <img src="https://img.shields.io/badge/Vanilla_JS-Zero_Depend%C3%AAncias-f59e0b?style=for-the-badge&logo=javascript&logoColor=white" alt="Zero Dependências">
</p>

<img src="assets/icons/icon128.png" width="96" height="96" alt="Ícone Organizador de Marcadores">

</div>

---

## 🌟 Principais Recursos e Arquitetura de Performance

- **⚡ Auto-Sort em Tempo Real com Trava Cirúrgica**:
  - Reordena automaticamente a pasta assim que um favorito é criado, renomeado ou movido.
  - Trava cirúrgica por pasta (`activeSortingFolders` Set) garantindo que eventos em outras pastas nunca sejam bloqueados.
  - Coordenação cross-context (`BEGIN_MANUAL_SORT` / `END_MANUAL_SORT`) evitando concorrência e loops entre Popup e Service Worker.
  - Debounce inteligente para garantir zero overhead na navegação.

- **🚀 Desempenho Algorítmico e I/O Mínimo (LIS & DSU)**:
  - **Planejamento de Movimento via LIS (Longest Increasing Subsequence)**: Calcula a menor quantidade de operações `chrome.bookmarks.move` necessárias ($N - |\text{LIS}|$). A inserção de 1 favorito em uma pasta de 100 itens exige **apenas 1 movimento** em vez de 100 (**redução de 98% no I/O e escrita em disco**).
  - **DSU (Decorate-Sort-Undecorate) e Regex Pré-Compilada**: Chaves de ordenação e URLs são pré-processadas em $O(N)$, tornando a ordenação **$8,7\times$ mais rápida** e eliminando alocações efêmeras de URLs no V8.

- **🎯 Múltiplos Critérios de Ordenação**:
  - 🔤 **Título / Nome**: Ordenação alfabética natural (A-Z / Z-A) com suporte completo a acentos e números (`Item 2` antes de `Item 10`).
  - 🔗 **URL / Domínio**: Agrupamento rápido por domínio e caminho web com suporte a múltiplos protocolos (`http`, `https`, `ftp`, etc.).
  - 📅 **Data de Adição**: Ordena por data de criação (mais recentes primeiro ou mais antigos primeiro).

- **📁 Gerenciamento de Pastas e Subpastas**:
  - **Posicionamento de Pastas**: Manter pastas no topo, no final ou misturadas com os links.
  - **Ordenação Recursiva**: Aplica a ordenação a todos os níveis de subpastas ou apenas à pasta selecionada.
  - **Memória por Pasta Individual**: Salva e restaura automaticamente regras de ordenação personalizadas para cada pasta.

- **🌐 20 Idiomas Suportados (i18n & RTL)**:
  - Detecta automaticamente o idioma do navegador.
  - Suporte completo a layout Right-to-Left (RTL) para Árabe e Urdu.

- **🔒 Seguro, Não Destrutivo e Zero Telemetria**:
  - 100% client-side, zero requisições externas, zero dependências.
  - Apenas ajusta os índices de posição através de `chrome.bookmarks.move`.
  - Nunca apaga, duplica ou altera o conteúdo dos seus favoritos.

---

## 🌍 Idiomas Suportados

| # | Idioma | Código | # | Idioma | Código |
|---|---|---|---|---|---|
| 1 | **Inglês** | `en` | 11 | **Indonésio** (Bahasa Indonesia) | `id` |
| 2 | **Mandarim** (中文 简体) | `zh_CN` | 12 | **Alemão** (Deutsch) | `de` |
| 3 | **Hindi** (हिन्दी) | `hi` | 13 | **Japonês** (日本語) | `ja` |
| 4 | **Espanhol** (Español) | `es` | 14 | **Marata** (मराठी) | `mr` |
| 5 | **Francês** (Français) | `fr` | 15 | **Telugu** (తెలుగు) | `te` |
| 6 | **Árabe** (العربية - RTL) | `ar` | 16 | **Turco** (Türkçe) | `tr` |
| 7 | **Bengali** (বাংলা) | `bn` | 17 | **Tâmil** (தமிழ்) | `ta` |
| 8 | **Português** (Português - Brasil) | `pt_BR` | 18 | **Vietnamita** (Tiếng Việt) | `vi` |
| 9 | **Russo** (Русский) | `ru` | 19 | **Coreano** (한국어) | `ko` |
| 10 | **Urdu** (اردو - RTL) | `ur` | 20 | **Italiano** (Italiano) | `it` |

---

## 🚀 Como Instalar no Google Chrome

1. Clone ou baixe este repositório:
   ```bash
   git clone https://github.com/th3sull1van/sort-bookmarks.git
   ```
2. Abra o Google Chrome e acesse `chrome://extensions`.
3. Ative o **Modo do desenvolvedor** no canto superior direito.
4. Clique no botão **Carregar sem compactação** (*Load unpacked*) no canto superior esquerdo.
5. Selecione a pasta do projeto:
   ```
   sort-bookmarks/
   ```
6. O ícone do **Organizador de Marcadores** aparecerá na sua barra de ferramentas de extensões do Chrome!

---

## 📖 Como Usar

1. Clique no ícone da extensão na barra de ferramentas.
2. Escolha **Onde organizar** (Todos os Marcadores, Barra de favoritos, Outros favoritos ou uma pasta específica).
3. Selecione o **Critério de ordenação** (*Título*, *URL* ou *Data de Adição*).
4. Escolha a **Direção** (*Crescente* / *Decrescente*) e a **Posição das Pastas** (*Pastas no topo*).
5. Ative a **⚡ Ordenação Automática** se desejar que novos favoritos sejam organizados sozinhos.
6. Clique em **Organizar Marcadores Agora** para ordenar imediatamente o escopo selecionado.

---

## 📂 Estrutura do Projeto

```
sort-bookmarks/
├── _locales/                  # Dicionários dos 20 idiomas
│   ├── en/messages.json
│   ├── pt_BR/messages.json
│   └── ...
├── docs/                      # Especificações técnicas e documentação
│   └── SPECIFICATION.md       # Especificação técnica do sistema e contratos
├── src/                       # Código-fonte da extensão, uma pasta por contexto
│   ├── background/
│   │   └── background.js      # Service Worker (Auto-Sort em tempo real)
│   ├── lib/
│   │   ├── i18n.js            # Helper de internacionalização e detecção RTL
│   │   └── sorter.js          # Motor de algoritmos e Chrome API
│   └── popup/
│       ├── popup.html         # Interface moderna do popup
│       ├── popup.css          # Estilos responsivos e suporte a RTL
│       └── popup.js           # Lógica de interface e salvamento por pasta
├── scripts/                   # Ferramentas de build (Node.js, fora do pacote)
│   ├── build-locales.js       # Script construtor dos idiomas
│   └── generate-png-icons.js  # Gerador dos ícones PNG sem dependências
├── assets/icons/              # Ícones em 16x16, 48x48, 128x128 e SVG
├── test/
│   ├── test-sorter.js         # Testes unitários do motor de ordenação (LIS, DSU)
│   └── test-i18n.js           # Testes de validação dos 20 idiomas
├── manifest.json              # Configuração Manifest V3
├── package.json               # Metadados NPM (scripts de teste e build)
├── .gitignore
├── AGENTS.md                  # Diretrizes de governança e arquitetura
├── LICENSE                    # Licença MIT
├── README.md                  # Documentação em Inglês (Principal)
└── README_pt-BR.md            # Documentação em Português
```

---

## 🧪 Testes Automatizados

Para rodar todos os testes automatizados:

```bash
npm test
```

Ou execute individualmente:
```bash
node test/test-sorter.js
node test/test-i18n.js
```

---

## 🛡️ Permissões Utilizadas

- `bookmarks`: Necessária para ler a estrutura de favoritos e reorganizá-los com `chrome.bookmarks.move`.
- `storage`: Necessária para persistir as preferências do usuário, regras individuais por pasta e o estado do Auto-Sort em `chrome.storage.local`.

---

## 📄 Licença

Este projeto está sob a licença [MIT](LICENSE).
