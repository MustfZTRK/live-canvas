# Live-Canvas API Documentation

## Base URL
```
http://localhost:4000
```

## Authentication

Tüm korumalı endpoint'ler için JWT token gereklidir.

**Header Format:**
```
Authorization: Bearer <token>
```

---

## Endpoints

### Authentication

#### POST /auth/register
Yeni kullanıcı kaydı

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

#### POST /auth/login
Kullanıcı girişi

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

#### GET /auth/me
Mevcut kullanıcı bilgisi (Requires Auth)

**Response:**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "John Doe"
}
```

---

### Projects

#### GET /projects
Kullanıcının projelerini listele (Requires Auth)

**Response:**
```json
[
  {
    "id": "project-uuid",
    "ownerId": "user-uuid",
    "name": "My Project",
    "description": "Project description",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "members": [
      {
        "userId": "user-uuid",
        "role": "owner"
      }
    ]
  }
]
```

#### GET /projects/:projectId
Belirli bir projeyi getir (Requires Auth)

**Response:**
```json
{
  "id": "project-uuid",
  "ownerId": "user-uuid",
  "name": "My Project",
  "description": "Project description",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "members": [
    {
      "userId": "user-uuid",
      "role": "owner"
    }
  ]
}
```

#### POST /projects
Yeni proje oluştur (Requires Auth)

**Request Body:**
```json
{
  "name": "New Project",
  "description": "Optional description"
}
```

**Response:**
```json
{
  "id": "project-uuid",
  "ownerId": "user-uuid",
  "name": "New Project",
  "description": "Optional description",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "members": [
    {
      "userId": "user-uuid",
      "role": "owner"
    }
  ]
}
```

#### POST /projects/:projectId/members
Projeye üye ekle (Requires Auth - Owner Only)

**Request Body:**
```json
{
  "email": "member@example.com",
  "role": "editor"
}
```

**Roles:** `owner`, `editor`, `viewer`

**Response:**
```json
{
  "message": "Üye eklendi",
  "member": {
    "userId": "member-uuid",
    "role": "editor"
  }
}
```

#### DELETE /projects/:projectId
Projeyi sil (Requires Auth - Owner Only)

**Response:**
```json
{
  "message": "Proje silindi"
}
```

---

### Canvases

#### GET /projects/:projectId/canvases
Projenin canvas'larını listele (Requires Auth)

**Response:**
```json
[
  {
    "id": "canvas-uuid",
    "projectId": "project-uuid",
    "name": "Canvas 1",
    "description": "Optional description",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "data": {
      "items": [],
      "drawing": ""
    },
    "publicToken": "optional-public-token"
  }
]
```

#### GET /projects/:projectId/canvases/:canvasId
Belirli bir canvas'ı getir (Requires Auth)

**Response:**
```json
{
  "id": "canvas-uuid",
  "projectId": "project-uuid",
  "name": "Canvas 1",
  "description": "Optional description",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "data": {
    "items": [
      {
        "id": "item-uuid",
        "x": 100,
        "y": 100,
        "text": "Note text",
        "type": "note",
        "color": "#fef08a",
        "size": "medium",
        "tags": ["tag1"],
        "locked": false
      }
    ],
    "drawing": "base64-image-data"
  },
  "publicToken": "optional-public-token"
}
```

#### POST /projects/:projectId/canvases
Yeni canvas oluştur (Requires Auth - Editor/Owner)

**Request Body:**
```json
{
  "name": "New Canvas",
  "description": "Optional description"
}
```

**Response:**
```json
{
  "id": "canvas-uuid",
  "projectId": "project-uuid",
  "name": "New Canvas",
  "description": "Optional description",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "data": {
    "items": []
  }
}
```

#### PUT /projects/:projectId/canvases/:canvasId
Canvas'ı güncelle (Requires Auth - Editor/Owner)

**Request Body:**
```json
{
  "name": "Updated name",
  "description": "Updated description",
  "data": {
    "items": [
      {
        "id": "item-uuid",
        "x": 100,
        "y": 100,
        "text": "Note text",
        "type": "note",
        "color": "#fef08a"
      }
    ],
    "drawing": "base64-image-data"
  }
}
```

**Response:**
```json
{
  "id": "canvas-uuid",
  "projectId": "project-uuid",
  "name": "Updated name",
  "description": "Updated description",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "data": {
    "items": [...],
    "drawing": "base64-image-data"
  }
}
```

#### POST /projects/:projectId/canvases/:canvasId/publish
Canvas paylaşımını aç/kapat (Requires Auth - Owner Only)

**Request Body:**
```json
{
  "active": true
}
```

**Response:**
```json
{
  "id": "canvas-uuid",
  "projectId": "project-uuid",
  "name": "Canvas name",
  "publicToken": "generated-token-if-active",
  ...
}
```

#### GET /public/canvases/:token
Paylaşılan canvas'ı getir (No Auth Required)

**Response:**
```json
{
  "id": "canvas-uuid",
  "projectId": "project-uuid",
  "name": "Canvas name",
  "data": {
    "items": [...],
    "drawing": "base64-image-data"
  }
}
```

---

## WebSocket

### Connection
```
ws://localhost:4000/ws?canvasId=<canvas-uuid>
```

### Message Types

#### Client → Server

**Presence Update:**
```json
{
  "type": "presence",
  "userId": "user-uuid",
  "userName": "John Doe",
  "x": 100,
  "y": 200,
  "view": {
    "panX": 0,
    "panY": 0,
    "scale": 1
  }
}
```

**Canvas Data Update:**
```json
{
  "type": "canvasData",
  "items": [...],
  "drawing": "base64-image-data"
}
```

#### Server → Client

**Canvas Data Broadcast:**
```json
{
  "type": "canvasData",
  "items": [...],
  "drawing": "base64-image-data"
}
```

**Presence Broadcast:**
```json
{
  "type": "presence",
  "userId": "user-uuid",
  "userName": "John Doe",
  "x": 100,
  "y": 200,
  "view": {
    "panX": 0,
    "panY": 0,
    "scale": 1
  }
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "message": "Zorunlu alanlar eksik"
}
```

### 401 Unauthorized
```json
{
  "message": "Yetkilendirme gerekli"
}
```

### 403 Forbidden
```json
{
  "message": "Bu işlem için yetkiniz yok"
}
```

### 404 Not Found
```json
{
  "message": "Kaynak bulunamadı"
}
```

### 409 Conflict
```json
{
  "message": "Bu e-posta ile kullanıcı var"
}
```

### 429 Too Many Requests
```json
{
  "message": "Çok fazla istek. Lütfen daha sonra tekrar deneyin."
}
```

---

## Rate Limiting

- **Limit:** 200 requests per minute per IP
- **Window:** 60 seconds
- **Response:** 429 Too Many Requests

---

## Data Models

### User
```typescript
{
  id: string;
  email: string;
  name: string;
  passwordHash: string;
}
```

### Project
```typescript
{
  id: string;
  ownerId: string;
  name: string;
  description?: string;
  createdAt: string;
  members: ProjectMember[];
}
```

### ProjectMember
```typescript
{
  userId: string;
  role: "owner" | "editor" | "viewer";
}
```

### Canvas
```typescript
{
  id: string;
  projectId: string;
  name: string;
  description?: string;
  createdAt: string;
  data?: CanvasData;
  publicToken?: string;
}
```

### CanvasData
```typescript
{
  items: CanvasItem[];
  drawing?: string;
}
```

### CanvasItem
```typescript
{
  id: string;
  x: number;
  y: number;
  text: string;
  type?: "note" | "embed" | "link" | "image";
  url?: string;
  color?: string;
  size?: "small" | "medium" | "large";
  tags?: string[];
  locked?: boolean;
  metadata?: any;
}
```

---

## Best Practices

1. **Authentication**: Her istekte geçerli JWT token gönderin
2. **Rate Limiting**: İstekleri batch'leyin ve throttle edin
3. **WebSocket**: Bağlantı koptuğunda yeniden bağlanma mantığı ekleyin
4. **Error Handling**: Tüm hata durumlarını yakalayın ve kullanıcıya bildirin
5. **Data Validation**: Client-side validation yapın
6. **Optimistic Updates**: UI'ı hemen güncelleyin, sonra server'a gönderin

---

## Examples

### JavaScript/TypeScript Client Example

```typescript
// Login
const response = await fetch('http://localhost:4000/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123'
  })
});

const { token, user } = await response.json();
localStorage.setItem('token', token);

// Create Project
const projectResponse = await fetch('http://localhost:4000/projects', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    name: 'My Project',
    description: 'Project description'
  })
});

const project = await projectResponse.json();

// WebSocket Connection
const ws = new WebSocket(`ws://localhost:4000/ws?canvasId=${canvasId}`);

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Received:', data);
};

ws.send(JSON.stringify({
  type: 'presence',
  userId: user.id,
  userName: user.name,
  x: 100,
  y: 200
}));
```
