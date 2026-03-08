# NoxOS-UI

[![Vulnerabilities](https://sonarcloud.io/api/project_badges/measure?project=Nox-OS_NoxOS-UI&metric=vulnerabilities)](https://sonarcloud.io/summary/new_code?id=Nox-OS_NoxOS-UI)
[![Bugs](https://sonarcloud.io/api/project_badges/measure?project=Nox-OS_NoxOS-UI&metric=bugs)](https://sonarcloud.io/summary/new_code?id=Nox-OS_NoxOS-UI)
[![Code Smells](https://sonarcloud.io/api/project_badges/measure?project=Nox-OS_NoxOS-UI&metric=code_smells)](https://sonarcloud.io/summary/new_code?id=Nox-OS_NoxOS-UI)
[![Lines of Code](https://sonarcloud.io/api/project_badges/measure?project=Nox-OS_NoxOS-UI&metric=ncloc)](https://sonarcloud.io/summary/new_code?id=Nox-OS_NoxOS-UI)
[![Duplicated Lines (%)](https://sonarcloud.io/api/project_badges/measure?project=Nox-OS_NoxOS-UI&metric=duplicated_lines_density)](https://sonarcloud.io/summary/new_code?id=Nox-OS_NoxOS-UI)

The web interface for NoxOS — a clean, intuitive dashboard for managing your personal cloud.

## Overview

NoxOS-UI is the front-end for the NoxOS platform. It provides:

- App installation and management via the NoxOS AppStore
- File and storage management
- System resource monitoring
- User and settings management

Built with Vue.js and communicates with NoxOS services through the NoxOS-Gateway API.

## Development

### Prerequisites

- Node 18+ ([nvm install guide](https://github.com/nvm-sh/nvm?tab=readme-ov-file#usage))
- pnpm 9.0.6+ ([pnpm install guide](https://pnpm.io/installation))

### Environment Setup

To connect the dev UI to a local NoxOS server:

1. Copy `.env.dev` to `.env.dev.local` (git-ignored)
2. Set `VUE_APP_DEV_IP` to the IP address of your NoxOS server

### Run Dev Server

```shell
pnpm install
pnpm dev
```

## Build

```shell
pnpm install
pnpm build
```

## Test

```shell
pnpm test
```

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

- [NoxOS GitHub](https://github.com/Nox-OS)
- [Open an issue](https://github.com/Nox-OS/NoxOS-UI/issues)

## License

[Apache 2.0](LICENSE)
