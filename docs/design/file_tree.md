# Estructura de Archivos del Proyecto - Generador de Mapas D&D

```
dnd-map-generator/
├── README.md
├── package.json
├── tsconfig.json
├── tailwind.config.js
├── vite.config.ts
├── .env.example
├── .gitignore
│
├── docs/
│   ├── design/
│   │   ├── prd.md
│   │   ├── system_design.md
│   │   ├── architect.plantuml
│   │   ├── class_diagram.plantuml
│   │   ├── sequence_diagram.plantuml
│   │   ├── er_diagram.plantuml
│   │   └── ui_navigation.plantuml
│   ├── api/
│   │   └── api_documentation.md
│   └── deployment/
│       └── deployment_guide.md
│
├── frontend/
│   ├── public/
│   │   ├── index.html
│   │   ├── favicon.ico
│   │   └── assets/
│   │       ├── icons/
│   │       ├── images/
│   │       └── sounds/
│   │
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/                    # Shadcn-ui components
│   │   │   │   ├── button.tsx
│   │   │   │   ├── input.tsx
│   │   │   │   ├── dialog.tsx
│   │   │   │   ├── dropdown-menu.tsx
│   │   │   │   ├── tabs.tsx
│   │   │   │   ├── slider.tsx
│   │   │   │   ├── toast.tsx
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── layout/
│   │   │   │   ├── Header.tsx
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   ├── Footer.tsx
│   │   │   │   └── Layout.tsx
│   │   │   │
│   │   │   ├── map/
│   │   │   │   ├── MapCanvas.tsx      # Canvas principal del mapa
│   │   │   │   ├── MapToolbar.tsx     # Herramientas de mapa
│   │   │   │   ├── LayerPanel.tsx     # Panel de capas
│   │   │   │   ├── GridOverlay.tsx    # Overlay de grilla
│   │   │   │   ├── FogOfWar.tsx       # Sistema fog of war
│   │   │   │   └── MapControls.tsx    # Controles zoom/pan
│   │   │   │
│   │   │   ├── tokens/
│   │   │   │   ├── TokenManager.tsx   # Gestor de tokens
│   │   │   │   ├── TokenLibrary.tsx   # Biblioteca de tokens
│   │   │   │   ├── TokenProperties.tsx # Propiedades de token
│   │   │   │   ├── TokenSelector.tsx  # Selector de tokens
│   │   │   │   └── DraggableToken.tsx # Token arrastrable
│   │   │   │
│   │   │   ├── campaign/
│   │   │   │   ├── CampaignList.tsx   # Lista de campañas
│   │   │   │   ├── CampaignCard.tsx   # Tarjeta de campaña
│   │   │   │   ├── CreateCampaign.tsx # Crear campaña
│   │   │   │   ├── CampaignSettings.tsx # Configuraciones
│   │   │   │   └── PlayerManagement.tsx # Gestión jugadores
│   │   │   │
│   │   │   ├── session/
│   │   │   │   ├── GameSession.tsx    # Sesión de juego principal
│   │   │   │   ├── ParticipantsList.tsx # Lista participantes
│   │   │   │   ├── InitiativeTracker.tsx # Tracker iniciativa
│   │   │   │   └── SessionControls.tsx # Controles de sesión
│   │   │   │
│   │   │   ├── chat/
│   │   │   │   ├── ChatPanel.tsx      # Panel de chat
│   │   │   │   ├── ChatMessage.tsx    # Mensaje individual
│   │   │   │   ├── ChatInput.tsx      # Input de mensaje
│   │   │   │   └── ChatHistory.tsx    # Historial de chat
│   │   │   │
│   │   │   ├── dice/
│   │   │   │   ├── DiceRoller.tsx     # Sistema de dados
│   │   │   │   ├── DiceExpression.tsx # Input expresión
│   │   │   │   ├── DiceResult.tsx     # Resultado visual
│   │   │   │   └── DiceHistory.tsx    # Historial tiradas
│   │   │   │
│   │   │   ├── assets/
│   │   │   │   ├── AssetLibrary.tsx   # Biblioteca assets
│   │   │   │   ├── AssetUploader.tsx  # Subida de assets
│   │   │   │   ├── AssetBrowser.tsx   # Navegador assets
│   │   │   │   └── AssetPreview.tsx   # Vista previa
│   │   │   │
│   │   │   └── auth/
│   │   │       ├── LoginForm.tsx      # Formulario login
│   │   │       ├── RegisterForm.tsx   # Formulario registro
│   │   │       ├── AuthProvider.tsx   # Proveedor auth
│   │   │       └── ProtectedRoute.tsx # Ruta protegida
│   │   │
│   │   ├── pages/
│   │   │   ├── HomePage.tsx           # Página principal
│   │   │   ├── DashboardPage.tsx      # Dashboard usuario
│   │   │   ├── CampaignPage.tsx       # Página campaña
│   │   │   ├── MapEditorPage.tsx      # Editor de mapas
│   │   │   ├── GameSessionPage.tsx    # Página sesión juego
│   │   │   ├── AssetLibraryPage.tsx   # Página biblioteca
│   │   │   └── ProfilePage.tsx        # Página perfil
│   │   │
│   │   ├── hooks/
│   │   │   ├── useWebSocket.ts        # Hook WebSocket
│   │   │   ├── useMapCanvas.ts        # Hook canvas mapa
│   │   │   ├── useTokenDrag.ts        # Hook drag tokens
│   │   │   ├── useGameSession.ts      # Hook sesión juego
│   │   │   ├── useDiceRoller.ts       # Hook dados
│   │   │   ├── useAuth.ts             # Hook autenticación
│   │   │   └── useAssets.ts           # Hook assets
│   │   │
│   │   ├── services/
│   │   │   ├── api.ts                 # Cliente API base
│   │   │   ├── websocket.ts           # Cliente WebSocket
│   │   │   ├── mapService.ts          # Servicio mapas
│   │   │   ├── tokenService.ts        # Servicio tokens
│   │   │   ├── campaignService.ts     # Servicio campañas
│   │   │   ├── sessionService.ts      # Servicio sesiones
│   │   │   ├── assetService.ts        # Servicio assets
│   │   │   └── authService.ts         # Servicio auth
│   │   │
│   │   ├── store/
│   │   │   ├── index.ts               # Store principal
│   │   │   ├── authSlice.ts           # Slice autenticación
│   │   │   ├── mapSlice.ts            # Slice mapas
│   │   │   ├── tokenSlice.ts          # Slice tokens
│   │   │   ├── campaignSlice.ts       # Slice campañas
│   │   │   ├── sessionSlice.ts        # Slice sesiones
│   │   │   └── uiSlice.ts             # Slice UI
│   │   │
│   │   ├── types/
│   │   │   ├── index.ts               # Tipos principales
│   │   │   ├── map.ts                 # Tipos mapas
│   │   │   ├── token.ts               # Tipos tokens
│   │   │   ├── campaign.ts            # Tipos campañas
│   │   │   ├── session.ts             # Tipos sesiones
│   │   │   ├── user.ts                # Tipos usuario
│   │   │   └── api.ts                 # Tipos API
│   │   │
│   │   ├── utils/
│   │   │   ├── constants.ts           # Constantes
│   │   │   ├── helpers.ts             # Funciones helper
│   │   │   ├── canvas.ts              # Utilidades canvas
│   │   │   ├── dice.ts                # Utilidades dados
│   │   │   ├── validation.ts          # Validaciones
│   │   │   └── formatting.ts          # Formateo
│   │   │
│   │   ├── styles/
│   │   │   ├── globals.css            # Estilos globales
│   │   │   ├── components.css         # Estilos componentes
│   │   │   └── animations.css         # Animaciones
│   │   │
│   │   ├── App.tsx                    # Componente principal
│   │   ├── main.tsx                   # Punto entrada
│   │   └── vite-env.d.ts             # Tipos Vite
│   │
│   └── tests/
│       ├── components/
│       ├── hooks/
│       ├── services/
│       ├── utils/
│       └── setup.ts
│
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                    # Aplicación FastAPI
│   │   ├── config.py                  # Configuración
│   │   ├── database.py                # Conexión DB
│   │   │
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── user.py                # Modelo usuario
│   │   │   ├── campaign.py            # Modelo campaña
│   │   │   ├── map.py                 # Modelo mapa
│   │   │   ├── token.py               # Modelo token
│   │   │   ├── session.py             # Modelo sesión
│   │   │   ├── asset.py               # Modelo asset
│   │   │   └── dice.py                # Modelo dados
│   │   │
│   │   ├── schemas/
│   │   │   ├── __init__.py
│   │   │   ├── user.py                # Schemas usuario
│   │   │   ├── campaign.py            # Schemas campaña
│   │   │   ├── map.py                 # Schemas mapa
│   │   │   ├── token.py               # Schemas token
│   │   │   ├── session.py             # Schemas sesión
│   │   │   ├── asset.py               # Schemas asset
│   │   │   └── websocket.py           # Schemas WebSocket
│   │   │
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── deps.py                # Dependencias
│   │   │   ├── auth.py                # Endpoints auth
│   │   │   ├── campaigns.py           # Endpoints campañas
│   │   │   ├── maps.py                # Endpoints mapas
│   │   │   ├── tokens.py              # Endpoints tokens
│   │   │   ├── sessions.py            # Endpoints sesiones
│   │   │   ├── assets.py              # Endpoints assets
│   │   │   ├── dice.py                # Endpoints dados
│   │   │   └── websocket.py           # WebSocket endpoints
│   │   │
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── auth_service.py        # Servicio auth
│   │   │   ├── campaign_service.py    # Servicio campañas
│   │   │   ├── map_service.py         # Servicio mapas
│   │   │   ├── token_service.py       # Servicio tokens
│   │   │   ├── session_service.py     # Servicio sesiones
│   │   │   ├── asset_service.py       # Servicio assets
│   │   │   ├── dice_service.py        # Servicio dados
│   │   │   └── websocket_service.py   # Servicio WebSocket
│   │   │
│   │   ├── core/
│   │   │   ├── __init__.py
│   │   │   ├── security.py            # Seguridad JWT
│   │   │   ├── permissions.py         # Sistema permisos
│   │   │   ├── websocket_manager.py   # Gestor WebSocket
│   │   │   └── redis_client.py        # Cliente Redis
│   │   │
│   │   └── utils/
│   │       ├── __init__.py
│   │       ├── dice_parser.py         # Parser dados
│   │       ├── image_processor.py     # Procesador imágenes
│   │       ├── validators.py          # Validadores
│   │       └── helpers.py             # Funciones helper
│   │
│   ├── migrations/
│   │   └── versions/
│   │
│   ├── tests/
│   │   ├── __init__.py
│   │   ├── conftest.py
│   │   ├── test_auth.py
│   │   ├── test_campaigns.py
│   │   ├── test_maps.py
│   │   ├── test_tokens.py
│   │   ├── test_sessions.py
│   │   └── test_websocket.py
│   │
│   ├── requirements.txt
│   ├── requirements-dev.txt
│   └── Dockerfile
│
├── database/
│   ├── init.sql
│   ├── seed_data.sql
│   └── docker-compose.yml
│
├── deployment/
│   ├── docker-compose.prod.yml
│   ├── nginx.conf
│   ├── Dockerfile.frontend
│   ├── Dockerfile.backend
│   └── kubernetes/
│       ├── namespace.yaml
│       ├── configmap.yaml
│       ├── deployment.yaml
│       └── service.yaml
│
└── scripts/
    ├── setup.sh
    ├── build.sh
    ├── deploy.sh
    └── backup.sh
```

## Descripción de Directorios Principales

### Frontend (`/frontend`)
- **components/**: Componentes React organizados por funcionalidad
- **pages/**: Páginas principales de la aplicación
- **hooks/**: Custom hooks para lógica reutilizable
- **services/**: Clientes para APIs y WebSocket
- **store/**: Estado global con Redux Toolkit
- **types/**: Definiciones TypeScript
- **utils/**: Utilidades y helpers

### Backend (`/backend`)
- **models/**: Modelos SQLModel para base de datos
- **schemas/**: Schemas Pydantic para validación
- **api/**: Endpoints organizados por recurso
- **services/**: Lógica de negocio
- **core/**: Funcionalidades centrales (auth, WebSocket)
- **utils/**: Utilidades del backend

### Base de Datos (`/database`)
- Scripts de inicialización y datos de prueba
- Configuración Docker para desarrollo

### Deployment (`/deployment`)
- Configuraciones para producción
- Docker Compose y Kubernetes manifests
- Configuración Nginx

Esta estructura sigue las mejores prácticas de:
- **Separación de responsabilidades** por capas
- **Organización por funcionalidad** en lugar de tipo de archivo
- **Escalabilidad** para equipos de desarrollo
- **Mantenibilidad** con estructura clara y predecible