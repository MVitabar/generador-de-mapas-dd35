# Sistema Generador de Mapas de D&D - Diseño del Sistema

## Enfoque de Implementación

Desarrollaremos un generador de mapas interactivo para Dungeons & Dragons que permita a los Dungeon Masters crear y gestionar sesiones de juego online colaborativas. El sistema se enfocará en:

### Tareas Principales:
1. **Sistema de Mapas Interactivos** - Editor de mapas con capas, grillas y herramientas de dibujo
2. **Gestión de Tokens y Fichas** - Sistema completo de tokens con propiedades de D&D
3. **Colaboración en Tiempo Real** - WebSockets para sincronización instantánea entre jugadores
4. **Sistema de Campañas** - Gestión de campañas, jugadores y permisos
5. **Herramientas de D&D** - Dados, fog of war, iniciativa, chat integrado
6. **Biblioteca de Assets** - Gestión de imágenes, tokens y recursos compartidos

### Tecnologías Seleccionadas:
- **Frontend**: React + TypeScript + Shadcn-ui + Tailwind CSS
- **Backend**: FastAPI + SQLModel + Python
- **Base de Datos**: PostgreSQL para datos estructurados
- **Cache/Tiempo Real**: Redis + WebSockets
- **Almacenamiento**: AWS S3/MinIO para archivos multimedia
- **Autenticación**: JWT + OAuth providers

## Principales Patrones de Interacción Usuario-UI

### 1. Flujo del Dungeon Master
- **Creación de Campaña**: Dashboard → Crear Campaña → Configurar ajustes → Invitar jugadores
- **Preparación de Mapas**: Editor de Mapas → Subir imagen de fondo → Añadir capas → Colocar tokens → Configurar fog of war
- **Gestión de Sesión**: Iniciar sesión → Controlar visibilidad → Mover NPCs → Gestionar iniciativa → Moderar chat

### 2. Flujo del Jugador
- **Unirse a Campaña**: Código de invitación → Crear personaje → Configurar token
- **Durante la Sesión**: Ver mapa → Mover token de personaje → Tirar dados → Participar en chat
- **Interacciones**: Seleccionar targets → Usar habilidades → Consultar información

### 3. Interacciones Colaborativas
- **Tiempo Real**: Movimientos de tokens sincronizados instantáneamente
- **Chat Integrado**: Mensajes in-character, out-character y privados
- **Sistema de Dados**: Tiradas públicas y privadas con historial
- **Fog of War**: Revelación progresiva controlada por el DM

## Arquitectura del Sistema

```plantuml
package "Frontend (React + TypeScript)" {
    [Map Canvas] as MapCanvas
    [Token Manager] as TokenManager
    [Chat System] as ChatSystem
    [Dice Roller] as DiceRoller
    [Asset Library] as AssetLibrary
    [User Interface] as UI
    [Real-time Client] as RTClient
}

package "Backend (FastAPI + Python)" {
    [WebSocket Handler] as WSHandler
    [Map Service] as MapService
    [Session Manager] as SessionManager
    [Asset Manager] as AssetManager
    [User Auth] as UserAuth
    [Campaign Manager] as CampaignManager
}

package "Database Layer" {
    database "PostgreSQL" as DB
    [Redis] as Redis
}

package "File Storage" {
    cloud "AWS S3 / MinIO" as FileStorage
}

MapCanvas --> RTClient : actualizaciones en tiempo real
TokenManager --> RTClient : movimientos de tokens
UI --> MapService : llamadas API HTTP
WSHandler --> Redis : pub/sub para eventos
MapService --> DB : operaciones CRUD
AssetManager --> FileStorage : gestión de archivos
```

## Flujo de Navegación UI

```plantuml
state "Página Principal" as Home {
    [*] --> Home
}
state "Dashboard" as Dashboard
state "Editor de Mapas" as MapEditor  
state "Sesión de Juego" as GameSession
state "Gestión de Campaña" as CampaignMgmt

Home --> Dashboard : login exitoso
Dashboard --> MapEditor : crear/editar mapa
Dashboard --> CampaignMgmt : gestionar campaña
Dashboard --> GameSession : unirse a sesión activa
MapEditor --> GameSession : iniciar sesión
CampaignMgmt --> GameSession : iniciar sesión
GameSession --> Dashboard : finalizar sesión
MapEditor --> Dashboard : volver al dashboard
CampaignMgmt --> Dashboard : volver al dashboard
```

## Estructuras de Datos e Interfaces

### Entidades Principales:

**Map (Mapa)**
- Propiedades: id, nombre, dimensiones, imagen de fondo, capas, configuración de grilla
- Métodos: añadir/quitar capas, actualizar grilla, exportar/importar

**Token (Ficha)**  
- Propiedades: posición, imagen, tipo, propiedades de D&D (HP, AC, velocidad)
- Métodos: mover, rotar, redimensionar, actualizar propiedades

**Campaign (Campaña)**
- Propiedades: nombre, DM, jugadores, mapas, configuraciones
- Métodos: añadir jugadores, cambiar mapa actual, gestionar permisos

**GameSession (Sesión de Juego)**
- Propiedades: participantes, mapa actual, estado de actividad
- Métodos: broadcast de eventos, gestión de participantes

### Interfaces de Servicios:

```typescript
interface IMapService {
  createMap(data: CreateMapRequest): Promise<Map>
  updateMap(id: string, data: UpdateMapRequest): Promise<Map>
  getMapsForCampaign(campaignId: string): Promise<Map[]>
}

interface ITokenService {
  addToken(mapId: string, token: Token): Promise<Token>
  moveToken(tokenId: string, x: number, y: number): Promise<void>
  updateToken(tokenId: string, updates: Partial<Token>): Promise<Token>
}

interface ISessionService {
  createSession(campaignId: string): Promise<GameSession>
  joinSession(sessionId: string, userId: string): Promise<void>
  broadcastEvent(sessionId: string, event: GameEvent): Promise<void>
}
```

## Flujo de Llamadas del Programa

### Secuencia de Creación de Mapa:
1. **Usuario** → Map Canvas: Crear nuevo mapa
2. **Map Canvas** → API: POST /maps con datos del mapa
3. **API** → Map Service: createMap()
4. **Map Service** → Database: INSERT map y capas
5. **Database** → Map Service: Retorna datos del mapa
6. **Map Service** → API: Mapa creado
7. **API** → Map Canvas: Confirmación de creación

### Secuencia de Movimiento de Token:
1. **Jugador** → Map Canvas: Arrastra token
2. **Map Canvas** → WebSocket Client: Emite evento token_moved
3. **WebSocket Client** → API: Evento via WebSocket
4. **API** → Session Service: Valida y procesa movimiento
5. **Session Service** → Redis: Publica evento a todos los participantes
6. **Redis** → API: Broadcast a todos los clientes
7. **API** → WebSocket Clients: Actualiza posición en todos los clientes
8. **WebSocket Clients** → Map Canvas: Anima movimiento del token

### Secuencia de Tirada de Dados:
1. **Jugador** → Dice Roller: Introduce expresión (ej: 1d20+5)
2. **Dice Roller** → API: POST /dice/roll
3. **API** → Session Service: Calcula resultado
4. **Session Service** → Database: Guarda tirada en historial
5. **Session Service** → Redis: Publica resultado
6. **Redis** → API: Broadcast a participantes apropiados
7. **API** → WebSocket Clients: Muestra resultado de dados

## Diagrama ER de Base de Datos

### Entidades Principales:
- **users**: Información de usuarios y autenticación
- **campaigns**: Campañas de D&D con configuraciones
- **maps**: Mapas con dimensiones y configuraciones de grilla
- **layers**: Capas de mapas (fondo, terreno, tokens, fog of war)
- **tokens**: Fichas con posiciones y propiedades de D&D
- **game_sessions**: Sesiones activas de juego
- **assets**: Biblioteca de recursos multimedia

### Relaciones Clave:
- Un usuario puede ser DM de múltiples campañas
- Una campaña tiene múltiples mapas y jugadores
- Un mapa tiene múltiples capas organizadas por z-index
- Una capa contiene múltiples tokens
- Una sesión de juego conecta usuarios con una campaña específica

## Aspectos No Claros o Asunciones

### Asunciones Técnicas:
1. **Escalabilidad**: Asumimos máximo 8 jugadores por sesión (estándar D&D)
2. **Latencia**: WebSockets para actualizaciones <100ms en tiempo real
3. **Almacenamiento**: Límites de 100MB por mapa, 1GB por usuario
4. **Compatibilidad**: Navegadores modernos con soporte WebSocket y Canvas

### Aspectos Que Requieren Clarificación:
1. **Integración con APIs de D&D**: ¿Usar D&D 5e API oficial o datos propios?
2. **Monetización**: ¿Modelo freemium, suscripción, o compra única?
3. **Colaboración Offline**: ¿Soporte para edición offline y sincronización posterior?
4. **Móviles**: ¿Versión móvil completa o solo visualización?
5. **Integración de Audio/Video**: ¿Chat de voz integrado o integración con Discord/Zoom?

### Consideraciones de Rendimiento:
- Optimización de Canvas para mapas grandes (>4K píxeles)
- Compresión de eventos WebSocket para reducir ancho de banda
- Cache inteligente de assets para mejorar tiempos de carga
- Paginación de historial de chat y dados

### Seguridad y Privacidad:
- Validación de permisos en tiempo real para todas las acciones
- Encriptación de datos sensibles de campañas privadas
- Rate limiting para prevenir spam en chat y acciones
- Backup automático de campañas y mapas críticos