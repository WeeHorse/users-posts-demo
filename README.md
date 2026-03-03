# users-posts-demo

**Kortfattade, tydliga “Users & Posts”** som visar exakt samma funktioner men med helt olika arkitekturer.

---

# Version 1 — Klassisk .NET MVC + EF + Razor (Controller/Service/Repository/Entity)

## Mappstruktur (idé)

* `Controllers/AccountController.cs`
* `Controllers/PostsController.cs`
* `Services/AuthService.cs`, `Services/PostService.cs`
* `Repositories/UserRepository.cs`, `Repositories/PostRepository.cs`
* `Data/AppDbContext.cs`
* `Entities/UserEntity.cs`, `Entities/PostEntity.cs`
* `Models/RegisterModel.cs`, `Models/LoginModel.cs`, `Models/PostCreateModel.cs`
* `Views/Account/Register.cshtml`, `Views/Account/Login.cshtml`
* `Views/Posts/Index.cshtml`, `Views/Posts/Create.cshtml`

## Flöde (läsbart som “bok” per request)

### User registration

1. Razor form POST → `AccountController.Register(RegisterModel)`
2. Controller → `AuthService.Register(...)`
3. Service → `UserRepository.Add(UserEntity)` → `AppDbContext.SaveChanges()`

### Login / Logout

* Login: Razor POST → `AccountController.Login(LoginModel)` → `AuthService.SignIn(...)` → cookie/session
* Logout: `AccountController.Logout()` → `AuthService.SignOut()`

### Create Post

* Razor POST → `PostsController.Create(PostCreateModel)`
* Controller → `PostService.CreatePost(userId, ...)`
* Service → `PostRepository.Add(PostEntity)` → EF SaveChanges

### Read Posts

* `PostsController.Index()` → `PostService.List()` → `PostRepository.Query()` → ViewModel → Razor list

## Minimal “kontraktsnivå” (signaturer)

**Controllers**

* `POST /Account/Register` → `Register(RegisterModel)`
* `POST /Account/Login` → `Login(LoginModel)`
* `POST /Account/Logout` → `Logout()`
* `GET /Posts` → `Index()`
* `GET /Posts/Create` → `Create()`
* `POST /Posts/Create` → `Create(PostCreateModel)`

**Entities (EF)**

* `UserEntity { Id, Email, PasswordHash, CreatedAt }`
* `PostEntity { Id, UserId, Title, Body, CreatedAt }`

**Services**

* `AuthService.Register(email, password)`
* `AuthService.SignIn(email, password)`
* `AuthService.SignOut()`
* `PostService.CreatePost(userId, title, body)`
* `PostService.List()`

**Repositories**

* `UserRepository.GetByEmail(email)`
* `UserRepository.Add(user)`
* `PostRepository.Add(post)`
* `PostRepository.ListLatest()`

> **Lagerseparation + mycket “plumbing”**. Lätt att känna igen i .NET-världen. Testbarhet ofta via mocking av service/repo, men narrativet blir lätt “hoppigt” mellan lager.

---

# Version 2 — Tunn imperativ Clean Architecture-ish Minimal API (utan EF) + React (MVVM-ish)

Här gör vi backend extremt “tunn” och **imperativ per use case**, och vi kör **ren SQL (Dapper eller ADO.NET)**. Frontend är React med “ViewModel” som state + actions (MVVM-ish i praktiken).

## Backend: Minimal API (idé)

* `Program.cs` (endpoints)
* `Domain/` (enkla records: `User`, `Post`)
* `UseCases/` (imperativa flöden: `RegisterUser`, `LoginUser`, `CreatePost`, `ReadPosts`)
* `Infra/` (`Db`, `UserStore`, `PostStore`, `PasswordHasher`, `TokenService`)

### Endpoints (exakta behovet)

* `POST /api/register`
* `POST /api/login`
* `POST /api/logout` *(om du kör cookie/session; vid JWT kan logout vara “client-only” eller token blacklist)*
* `POST /api/posts`
* `GET /api/posts`

## Flöde (tunn, narrativ kod)

### Register

`POST /api/register` → `RegisterUser.Handle(cmd)`:

1. validera input
2. kolla om user finns
3. hash lösen
4. insert user
5. return `201`

### Login / Logout

`POST /api/login` → `LoginUser.Handle(cmd)`:

1. hämta user via email
2. verify hash
3. skapa token/cookie
4. return `200 {token}`

Logout:

* JWT: frontend slänger token (ev refresh-token revoke om du har)
* Cookie: `POST /api/logout` → server clear cookie

### Create Post

`POST /api/posts` (auth krävs) → `CreatePost.Handle(cmd, userId)`:

1. validera
2. insert post
3. return `201`

### Read Posts

`GET /api/posts` → `ReadPosts.Handle()` → `SELECT ... ORDER BY CreatedAt DESC LIMIT ...` → return list

## Frontend: React MVVM-ish (idé)

* `views/PostsPage.tsx` (View)
* `viewmodels/usePostsVm.ts` (ViewModel hook)
* `api/client.ts` (gateway)
* `views/LoginPage.tsx`, `viewmodels/useAuthVm.ts`

**ViewModel-tänk**

* View = rendering + events (klick/submit)
* VM = state + actions (loadPosts, createPost, login, logout)
* API client = ren IO, inga beslut

> **“Narrative thinness”** — du kan läsa varje use case som en sammanhängande berättelse utan lager-hopp. Du får tydligt *konstruktionsflöde* i `Program.cs` (wire-up) och *exekveringsflöde* i `UseCases/*`.

---

## Snabb jämförelse

* **MVC+EF+Razor**: “standard .NET enterprise”-känsla, tydliga lager, mycket boilerplate, serverrenderad UI.
* **Minimal API + SQL + React (MVVM-ish)**: tunn backend, use-case-filer som är läsbara, mindre abstraktion, frontend separerar state/actions från vy.


