# Social Network — Messenger & Social Platform

---

## Table of Contents / Зміст файлу

- [EN — English Version](#en--english-version)
    - [1. Project Goal](#1-project-goal)
    - [2. Team](#2-team)
    - [3. Modules & Technologies](#3-modules--technologies)
    - [4. How to Run the Project](#4-how-to-run-the-project)
    - [5. Project Structure & Description](#5-project-structure--description)
    - [6. Conclusion](#6-conclusion)
- [UA — Українська версія](#ua--українська-версія)
    - [1. Мета створення проєкту](#1-мета-створення-проєкту)
    - [2. Склад команди](#2-склад-команди)
    - [3. Перелік модулів та технологій](#3-перелік-модулів-та-технологій)
    - [4. Як запустити проєкт](#4-як-запустити-проєкт)
    - [5. Зміст проєкту](#5-зміст-проєкту)
    - [6. Висновок](#6-висновок)

---

## EN — English Version

### 1. Project Goal

This project is a full-stack social network with a real-time messenger, built as a learning exercise covering both backend and mobile frontend development from scratch.

**What a beginner can learn from this project:**

- How to build a REST API with Express 5 and TypeScript using a modular architecture (controller → service → repository)
- How to work with Prisma ORM and PostgreSQL, including schema splitting across multiple files
- How to implement real-time features using Socket.IO (live chat, message read receipts, online status)
- How to build a cross-platform mobile app with React Native (Expo) and navigate with Expo Router
- How to manage server state with Redux Toolkit and RTK Query
- How to handle image uploads and optimization with Multer, Sharp, and Cloudinary
- How to implement JWT-based authentication with email verification
- How to structure a large React Native project following the Feature-Sliced Design methodology

---

### 2. Team

> **Solo project.** There is no team for this repository.  

---

### 3. Modules & Technologies

#### Backend — `SocialNetwork-Backend`

| Category       | Technology                      |
| -------------- | ------------------------------- |
| Runtime        | Node.js + TypeScript            |
| Framework      | Express 5                       |
| ORM            | Prisma 7                        |
| Database       | PostgreSQL                      |
| Real-time      | Socket.IO 4                     |
| Auth           | JWT (`jsonwebtoken`) + bcryptjs |
| Validation     | Yup + custom middlewares        |
| File storage   | Multer + Sharp + Cloudinary     |
| Email          | Nodemailer                      |
| Env validation | envalid                         |
| Dev runner     | tsx                             |

#### Frontend — `SocialNetwork-Frontend`

| Category         | Technology                |
| ---------------- | ------------------------- |
| Platform         | React Native + Expo ~55   |
| Language         | TypeScript                |
| Navigation       | Expo Router               |
| State management | Redux Toolkit + RTK Query |
| Real-time        | Socket.IO Client          |
| Forms            | React Hook Form + Yup     |
| Image picker     | expo-image-picker         |
| Animations       | React Native Reanimated 4 |
| Storage          | AsyncStorage              |

---

### 4. How to Run the Project

#### Prerequisites

- Node.js 22+
- PostgreSQL database (local or remote)
- Cloudinary account (optional — for cloud media storage)
- A Expo Go app on your phone OR Android/iOS emulator

#### Backend

```bash
# 1. Navigate to backend folder
cd SocialNetwork-Backend

# 2. Install dependencies
npm install

# 3. Create .env file based on the example
cp .env.example .env
```

Fill in your `.env`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/social_network"
SECRET_KEY="your_jwt_secret"
HOST="localhost"
PORT=8000
HOST_EMAIL_ADDRESS="your_email@gmail.com"
HOST_EMAIL_PASSWORD="your_email_app_password"

# Optional — Cloudinary (for cloud image storage)
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""
CLOUDINARY_FOLDER="social-network"
```

```bash
# 4. Run Prisma migrations
npm run prisma:migrate

# 5. Start the server
npm run start
```

The server will be available at: `http://localhost:8000`  
Socket server: `ws://localhost:8000`

#### Frontend

```bash
# 1. Navigate to frontend folder
cd SocialNetwork-Frontend

# 2. Install dependencies
npm install

# 3. Configure the API base URL in:
#    src/shared/constants/api.ts  — set your backend host

# 4. Start Expo
npm run start
```

Scan the QR code with Expo Go or press `a` for Android emulator / `i` for iOS.

#### Quick start (both at once from root)

```bash
npm run start:backend   # starts backend
npm run start:frontend  # starts frontend
```

---

### 5. Project Structure & Description

> The diagram below shows the overall architecture of the project.

```
self-work-social-network/
├── SocialNetwork-Backend/       # Node.js REST + WebSocket API
│   ├── prisma/
│   │   └── schema/              # Split Prisma schemas by domain
│   │       ├── user_app/        # User, FriendShip, Avatar
│   │       ├── chat_app/        # Chat, ChatUser, Message, MessageReader
│   │       ├── post_app/        # Post, PostLike, PostHeart, PostView, Tag
│   │       └── profile_app/     # Profile, Album, AlbumImage
│   └── src/
│       ├── modules/             # Feature modules (controller/service/repository)
│       │   ├── user/            # Registration, login, search, online status
│       │   ├── chats/           # Chat list, create/delete chats
│       │   ├── message/         # Send/receive messages, read receipts
│       │   ├── post/            # Create posts, likes, hearts, views, tags
│       │   ├── friends/         # Friend requests, accept/decline
│       │   └── album/           # Photo albums management
│       ├── middlewares/         # Auth, validation, upload, pagination, logs
│       ├── config/              # Env, DB client, Cloudinary, mail, paths
│       └── socket/              # Socket.IO server manager
│
└── SocialNetwork-Frontend/      # React Native mobile app (Expo)
    └── src/
        ├── modules/             # Feature modules (FSD architecture)
        │   ├── auth/            # Login, register, first-entry form
        │   ├── chat/            # Chat list, chat room, messages
        │   ├── posts/           # Feed, post creation, reactions
        │   ├── friends/         # Friend list, requests
        │   ├── settings/        # Profile editing, password, albums
        │   └── layout/          # Tab bar, navigation shell
        └── shared/              # Reusable UI, API setup, constants, hooks
            ├── api/             # RTK Query base + Socket.IO client
            └── ui/              # Button, Input, Icons, UnreadBadge, etc.
```

#### Backend modules

- **user** — handles registration with email OTP verification, login with JWT, user search, and real-time online/offline status via Socket.IO.
- **chats** — manages personal and group chats: creation, listing, deletion, and Socket.IO events for join/leave room.
- **message** — handles sending, receiving, and pagination of messages; real-time delivery via sockets; marks messages as read and broadcasts read receipt events.
- **post** — full CRUD for posts with image attachments, tags, likes, hearts, and view tracking.
- **friends** — friend request system with statuses: pending, accepted, declined.
- **album** — user photo album management with image upload and Cloudinary integration.

#### Frontend modules

- **auth** — login, registration, and first-entry (profile setup) screens with form validation via React Hook Form + Yup.
- **chat** — chat list with real-time unread counters; chat room screen with infinite scroll (oldest messages load on scroll up), image sending, and read receipts.
- **posts** — social feed with post cards, likes/hearts, image galleries, tag filtering.
- **friends** — friend list and incoming request management.
- **settings** — profile editing, avatar upload with canvas signature, password reset, album management.
- **shared/api** — RTK Query base configuration, Socket.IO singleton client, shared TypeScript contracts.

---

### 6. Conclusion

**What this project taught:**

- Designing a layered backend architecture (controller → service → repository) that is easy to extend
- Splitting Prisma schema across multiple files for large databases
- Implementing bidirectional real-time communication with Socket.IO for chat, read receipts, and online presence
- Managing complex async state in React Native using RTK Query with cache invalidation
- Building a scalable mobile UI with Expo Router file-based navigation and Feature-Sliced Design
- Handling image processing pipelines: local upload → Sharp resize → Cloudinary cloud storage

**How this project can be developed further:**

- Add push notifications (Expo Notifications) for new messages
- Implement message search across chats
- Add video/audio calling (WebRTC)
- Add post comments and nested replies
- Deploy backend to a cloud provider (Railway, Render, VPS) with a production PostgreSQL instance
- Add end-to-end encryption for messages

---

---

## UA — Українська версія

### 1. Мета створення проєкту

Цей проєкт — повноцінна соціальна мережа з месенджером у реальному часі, створена як навчальний проєкт, що охоплює розробку бекенду та мобільного фронтенду з нуля.

**Чим буде корисний проєкт початківцю:**

- Як будувати REST API на Express 5 та TypeScript з модульною архітектурою (controller → service → repository)
- Як працювати з Prisma ORM та PostgreSQL, включно з розбивкою схеми на кілька файлів
- Як реалізувати функції реального часу за допомогою Socket.IO (живий чат, підтвердження прочитання, онлайн-статус)
- Як будувати кросплатформений мобільний застосунок на React Native (Expo) з навігацією через Expo Router
- Як керувати серверним станом через Redux Toolkit та RTK Query
- Як обробляти завантаження та оптимізацію зображень через Multer, Sharp та Cloudinary
- Як реалізувати JWT-автентифікацію з підтвердженням email
- Як структурувати великий React Native проєкт за методологією Feature-Sliced Design

---

### 2. Склад команди

> **Індивідуальний проєкт.** Команди немає.  

---

### 3. Перелік модулів та технологій

#### Бекенд — `SocialNetwork-Backend`

| Категорія      | Технологія                      |
| -------------- | ------------------------------- |
| Runtime        | Node.js + TypeScript            |
| Фреймворк      | Express 5                       |
| ORM            | Prisma 7                        |
| База даних     | PostgreSQL                      |
| Реальний час   | Socket.IO 4                     |
| Автентифікація | JWT (`jsonwebtoken`) + bcryptjs |
| Валідація      | Yup + кастомні middleware       |
| Файли          | Multer + Sharp + Cloudinary     |
| Email          | Nodemailer                      |
| Env-валідація  | envalid                         |
| Dev-запуск     | tsx                             |

#### Фронтенд — `SocialNetwork-Frontend`

| Категорія        | Технологія                |
| ---------------- | ------------------------- |
| Платформа        | React Native + Expo ~55   |
| Мова             | TypeScript                |
| Навігація        | Expo Router               |
| Стейт менеджмент | Redux Toolkit + RTK Query |
| Реальний час     | Socket.IO Client          |
| Форми            | React Hook Form + Yup     |
| Вибір фото       | expo-image-picker         |
| Анімації         | React Native Reanimated 4 |
| Локальне сховище | AsyncStorage              |

---

### 4. Як запустити проєкт

#### Вимоги

- Node.js 22+
- База даних PostgreSQL (локальна або хмарна)
- Акаунт Cloudinary (опціонально — для хмарного зберігання медіа)
- Додаток Expo Go на телефоні АБО емулятор Android/iOS

#### Бекенд

```bash
# 1. Перейти до папки бекенду
cd SocialNetwork-Backend

# 2. Встановити залежності
npm install

# 3. Створити .env файл на основі прикладу
cp .env.example .env
```

Заповни `.env`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/social_network"
SECRET_KEY="твій_jwt_секрет"
HOST="localhost"
PORT=8000
HOST_EMAIL_ADDRESS="твій_email@gmail.com"
HOST_EMAIL_PASSWORD="пароль_застосунку_gmail"

# Опціонально — Cloudinary
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""
CLOUDINARY_FOLDER="social-network"
```

```bash
# 4. Виконати міграції Prisma
npm run prisma:migrate

# 5. Запустити сервер
npm run start
```

Сервер буде доступний за адресою: `http://localhost:8000`  
Socket-сервер: `ws://localhost:8000`

#### Фронтенд

```bash
# 1. Перейти до папки фронтенду
cd SocialNetwork-Frontend

# 2. Встановити залежності
npm install

# 3. Вказати базову URL бекенду у файлі:
#    src/shared/constants/api.ts

# 4. Запустити Expo
npm run start
```

Відскануй QR-код через Expo Go або натисни `a` для Android-емулятора / `i` для iOS.

#### Швидкий старт (обидва застосунки з кореня)

```bash
npm run start:backend    # запускає бекенд
npm run start:frontend   # запускає фронтенд
```

---

### 5. Зміст проєкту

> Схема нижче показує загальну архітектуру проєкту.

```
self-work-social-network/
├── SocialNetwork-Backend/       # Node.js REST + WebSocket API
│   ├── prisma/
│   │   └── schema/              # Схеми Prisma розбиті по доменах
│   │       ├── user_app/        # User, FriendShip, Avatar
│   │       ├── chat_app/        # Chat, ChatUser, Message, MessageReader
│   │       ├── post_app/        # Post, PostLike, PostHeart, PostView, Tag
│   │       └── profile_app/     # Profile, Album, AlbumImage
│   └── src/
│       ├── modules/             # Функціональні модулі (controller/service/repository)
│       │   ├── user/            # Реєстрація, вхід, пошук, онлайн-статус
│       │   ├── chats/           # Список чатів, створення/видалення
│       │   ├── message/         # Надсилання/отримання повідомлень, прочитання
│       │   ├── post/            # Пости, лайки, hearts, перегляди, теги
│       │   ├── friends/         # Заявки в друзі, прийняти/відхилити
│       │   └── album/           # Управління фотоальбомами
│       ├── middlewares/         # Auth, валідація, завантаження, пагінація, логи
│       ├── config/              # Env, DB клієнт, Cloudinary, пошта, шляхи
│       └── socket/              # Менеджер Socket.IO сервера
│
└── SocialNetwork-Frontend/      # React Native мобільний застосунок (Expo)
    └── src/
        ├── modules/             # Функціональні модулі (FSD архітектура)
        │   ├── auth/            # Вхід, реєстрація, форма першого входу
        │   ├── chat/            # Список чатів, кімната чату, повідомлення
        │   ├── posts/           # Стрічка, створення постів, реакції
        │   ├── friends/         # Список друзів, заявки
        │   ├── settings/        # Редагування профілю, пароль, альбоми
        │   └── layout/          # Таббар, навігаційна оболонка
        └── shared/              # Перевикористовувані UI, API, константи, хуки
            ├── api/             # RTK Query base + Socket.IO клієнт
            └── ui/              # Button, Input, Icons, UnreadBadge тощо
```

#### Модулі бекенду

- **user** — реєстрація з OTP-підтвердженням email, вхід через JWT, пошук користувачів, трансляція онлайн/офлайн статусу через Socket.IO.
- **chats** — управління особистими та груповими чатами: створення, список, видалення, Socket.IO події для входу/виходу з кімнати.
- **message** — надсилання, отримання та пагінація повідомлень; доставка в реальному часі через сокети; позначення як прочитаних із трансляцією події прочитання.
- **post** — повний CRUD для постів із вкладеними зображеннями, тегами, лайками, hearts та підрахунком переглядів.
- **friends** — система заявок у друзі зі статусами: очікується, прийнято, відхилено.
- **album** — управління фотоальбомами користувача із завантаженням зображень та інтеграцією Cloudinary.

#### Модулі фронтенду

- **auth** — екрани входу, реєстрації та першого входу (налаштування профілю) з валідацією форм через React Hook Form + Yup.
- **chat** — список чатів із лічильниками непрочитаних у реальному часі; екран чату з нескінченним скролом (старіші повідомлення підвантажуються при прокрутці вгору), відправка зображень та підтвердження прочитання.
- **posts** — соціальна стрічка з картками постів, лайками/hearts, галереями зображень, фільтрацією по тегах.
- **friends** — список друзів та управління вхідними заявками.
- **settings** — редагування профілю, завантаження аватара із canvas-підписом, скидання пароля, управління альбомами.
- **shared/api** — базова конфігурація RTK Query, singleton-клієнт Socket.IO, спільні TypeScript-контракти.

---

### 6. Висновок

**Чим був корисний проєкт та чому навчились:**

- Проектування шаруватої архітектури бекенду (controller → service → repository), яку легко розширювати
- Розбивка Prisma-схеми на кілька файлів для великих баз даних
- Реалізація двосторонньої комунікації в реальному часі через Socket.IO для чату, підтверджень прочитання та онлайн-присутності
- Управління складним асинхронним станом у React Native через RTK Query з інвалідацією кешу
- Побудова масштабованого мобільного UI з файловою навігацією Expo Router та Feature-Sliced Design
- Обробка ланцюжка зображень: локальне завантаження → ресайз через Sharp → хмарне сховище Cloudinary

**Як далі можна розвивати проєкт:**

- Додати push-сповіщення (Expo Notifications) для нових повідомлень
- Реалізувати пошук по повідомленнях у чатах
- Додати відео/аудіодзвінки (WebRTC)
- Додати коментарі до постів та вкладені відповіді
- Задеплоїти бекенд на хмарний провайдер (Railway, Render, VPS) з продакшн PostgreSQL
- Додати наскрізне шифрування повідомлень
