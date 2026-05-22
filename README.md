# TaskFlow

Gestor de projetos minimalista que vive no system tray. Sem janela tradicional — toda interação acontece num popup compacto ancorado ao ícone do tray. Armazenamento local em SQLite, notificações nativas pra prazos críticos.

![Stack](https://img.shields.io/badge/Tauri-2-orange) ![React](https://img.shields.io/badge/React-18-61dafb) ![License](https://img.shields.io/badge/license-MIT-blue)

## Features

- **Tray-first** — clique no ícone ou `Ctrl+Shift+T` abre o popup ancorado
- **Hierarquia Projeto → Etapas → Tarefas** com progresso calculado automaticamente
- **Quick-add** — adicione tarefa direto na próxima etapa sem sair do contexto
- **Drag livre** — arraste o popup pra qualquer canto da tela e ele lembra a posição
- **Notificações nativas** quando falta menos de 24h pro prazo
- **Atalho global** `Ctrl+Shift+T` (funciona de qualquer app)
- **100% local** — SQLite em `%APPDATA%/taskflow`, zero dependência de rede
- **Auto-start opcional** com o Windows

## Stack

| Camada | Tecnologia |
|---|---|
| Core | Tauri 2 (Rust) |
| Frontend | React 18 + TypeScript + Vite |
| UI | shadcn-style components + Tailwind v3 + lucide-react |
| DB | SQLite via `tauri-plugin-sql` |
| State | Zustand |
| Tipografia | Geist Sans + Geist Mono |

## Instalação

Baixe a versão mais recente em [Releases](https://github.com/ruanjkz/taskflow/releases):

- **`TaskFlow_x.y.z_x64-setup.exe`** — instalador NSIS (recomendado)
- **`TaskFlow_x.y.z_x64_en-US.msi`** — instalador MSI corporativo
- **`taskflow.exe`** — binário portátil, roda sem instalar

## Build do código

Pré-requisitos:
- Node.js 22+
- Rust 1.77+ (`rustup install stable`)
- Windows: Visual Studio Build Tools 2022 + Windows 10/11 SDK

```bash
git clone https://github.com/ruanjkz/taskflow.git
cd taskflow
npm install
npm run tauri dev       # roda em modo dev com HMR
npm run tauri build     # gera .exe e instaladores em src-tauri/target/release/
```

## Estrutura

```
src/                    React + TypeScript (UI)
├── components/         TrayPopup, ProjectHeader, StagesAndTasks, ...
├── stores/             Zustand (projects, focus, settings)
└── lib/db.ts           Acesso SQL via plugin-sql

src-tauri/              Rust core
├── src/
│   ├── lib.rs          Entry, plugin registration
│   ├── tray.rs         System tray + menu
│   ├── window.rs       Posicionamento, drag persistente
│   └── notifications.rs Scheduler de prazos
└── migrations/         SQL schema
```

## Atalhos

| Atalho | Ação |
|---|---|
| `Ctrl+Shift+T` | Abrir/fechar popup (global) |
| `Ctrl+N` | Novo projeto |
| `Ctrl+1..9` | Trocar projeto em foco |
| `Esc` | Fechar diálogos |

## Licença

[MIT](LICENSE)
