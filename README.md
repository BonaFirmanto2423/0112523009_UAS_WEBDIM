# Sistem Akademik
UAS Web Dinamis

---

# Cara Instalasi

## 1. Clone Repository

```bash
git clone <repository-url>
```

Masuk ke folder project.

---

## 2. Import Database

File database sudah disediakan di dalam project hasil clone.

```
sistem_akademik.sql
```

Langkah import:

1. Buka phpMyAdmin / MySQL.
2. Buat database dengan nama:

```
sistem_akademik
```

3. Import file:

```
sistem_akademik.sql
```

Tidak perlu membuat tabel secara manual karena seluruh struktur dan data awal sudah tersedia pada file tersebut.

---

# Backend

Masuk ke folder backend

```bash
cd backend
```

Install dependency

```bash
npm install
```

Buat file **.env**

```env
PORT=3000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=sistem_akademik

JWT_SECRET=akademik_secret
```

Jalankan backend

```bash
npm run dev
```

Backend berjalan di

```
http://localhost:3000
```

---

# Frontend

Masuk ke folder frontend

```bash
cd frontend
```

Install dependency

```bash
npm install
```

Buat file **.env.local**

```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
NEXT_PUBLIC_BACKEND_URL=http://localhost:3000
```

Jalankan frontend

```bash
npm run dev
```

Frontend berjalan di

```
http://localhost:3001
```

---

# Struktur Project

```
project
│
├── backend/
│
├── frontend/
│
└── sistem_akademik.sql
```

---

# Akun Uji Coba

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@kampus.ac.id | password |
| Operator | operator@kampus.ac.id | password |
| Viewer | viewer@kampus.ac.id | password |

---

# Daftar Endpoint

## Authentication

| Method | Endpoint |
|---------|----------|
| POST | /api/auth/login |

---

## Mahasiswa

| Method | Endpoint |
|---------|----------|
| GET | /api/mahasiswa |
| GET | /api/mahasiswa/:id |
| POST | /api/mahasiswa |
| PUT | /api/mahasiswa/:id |
| DELETE | /api/mahasiswa/:id |

---

## Program Studi

| Method | Endpoint |
|---------|----------|
| GET | /api/prodi |
| POST | /api/prodi |
| PUT | /api/prodi/:id |
| DELETE | /api/prodi/:id |

---

## User

| Method | Endpoint |
|---------|----------|
| GET | /api/users |
| POST | /api/users |
| PUT | /api/users/:id |
| DELETE | /api/users/:id |
| POST | /api/users/:id/reset-password |