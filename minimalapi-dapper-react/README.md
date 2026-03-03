# Users & Posts — Minimal API (Dapper + SQLite) + React (MVVM-ish) (Demo)

Backend: thin imperative Minimal API (use cases) + Dapper + SQLite  
Frontend: React where View = components, ViewModel = hooks (state + actions)

## Prereqs
- .NET 8 SDK
- Node.js 18+ (or 20+)

## Run
### Backend
```bash
cd minimalapi-dapper-react/backend/UsersPosts.Api
dotnet restore
dotnet run
```
Backend: http://localhost:5080

### Frontend
```bash
cd minimalapi-dapper-react/frontend
npm install
npm run dev
```
Frontend: http://localhost:5173

## Auth (demo)
- Login returns token: `User <guid>`
- Client sends it back as header: `Authorization: User <guid>`

---

# Arkitekturöversikt — Minimal API + Dapper + React

Detta projekt demonstrerar en **tunn, imperativ arkitektur** med:

* ASP.NET Core Minimal API
* Tydliga use-case-klasser
* Dapper (mikro-ORM)
* Direkt SQL
* React-frontend med MVVM-liknande struktur (View + ViewModel hooks)
* Enkel header-baserad demoautentisering

Målet är att visa en mer **narrativ och use-case-centrerad arkitektur**, där exekveringsflödet är lätt att följa och varje use case kan läsas som en sammanhängande berättelse.



## Övergripande struktur

```
HTTP Request
   ↓
Minimal API endpoint (Program.cs)
   ↓
Use Case (imperativ klass)
   ↓
Store (Dapper + SQL)
   ↓
Database
```

Frontend:

```
React View
   ↓
ViewModel (hook)
   ↓
API Client
   ↓
Backend
```



## Ansvar per del

### Minimal API — Webbgränssnitt

Definieras i `Program.cs`

* Mappar endpoints (GET, POST)
* Tar emot request-data
* Anropar rätt use case
* Returnerar resultat

Exempel:

```csharp
app.MapPost("/api/posts", async (HttpContext ctx, CreatePostCmd cmd, CreatePost uc) =>
{
    var userId = GetUserId(ctx);
    if (userId is null) return Results.Unauthorized();

    await uc.Handle(userId.Value, cmd);
    return Results.Created("/api/posts", null);
});
```

Minimal API fungerar här som en **tunn routing- och gränsyta**.



### Use Case — Applikationslogik

Placerad i `/UseCases`

* Innehåller den faktiska logiken
* Uttrycker ett tydligt användarfall
* Är imperativ och sammanhängande

Exempel:

```csharp
public async Task Handle(Guid userId, CreatePostCmd cmd)
{
    if (string.IsNullOrWhiteSpace(cmd.Title))
        throw new InvalidOperationException("Title is required.");

    await _posts.Insert(userId, cmd.Title.Trim(), cmd.Body ?? "");
}
```

Här kan man läsa hela “berättelsen” för use caset i en enda fil.

Detta är medvetet gjort för att uppnå **narrativ tydlighet**.



### Store — Dataåtkomst

Placerad i `/Infra`

* Använder Dapper
* Skriver SQL explicit
* Har inget affärsansvar
* Gör endast databasoperationer

Exempel:

```csharp
await cn.ExecuteAsync(
    "insert into Posts (Id, UserId, Title, Body, CreatedAt) values (@Id,@UserId,@Title,@Body,@At)",
    new { ... });
```

Här är SQL synligt och explicit — inget genereras automatiskt.



### Dapper — Mikro-ORM

Dapper är en mycket tunn ORM.

Den:

* Mappar SQL-resultat till objekt
* Utför parameteriserade queries
* Gör ingen change tracking
* Genererar inte SQL

Den lägger nästan ingen abstraktion ovanpå databasen.



### React — View + ViewModel

Frontend är uppdelad i:

* **View** (React-komponenter) → rendering
* **ViewModel** (custom hooks) → state + actions
* **API client** → kommunikation med backend

Exempel:

```ts
export function usePostsVm(token: string | null) {
  const [posts, setPosts] = useState<PostDto[]>([]);

  async function load() {
    const r = await api<PostDto[]>("/api/posts");
    setPosts(r);
  }

  return { posts, load };
}
```

Detta liknar ett MVVM-mönster:

* View = dum rendering
* ViewModel = logik och tillstånd



# Två viktiga flöden

## Konstruktionsflöde (Dependency Injection)

Definieras i `Program.cs`:

```csharp
builder.Services.AddScoped<CreatePost>();
builder.Services.AddScoped<PostStore>();
```

Här kopplas systemets komponenter ihop.

Detta är den **statiska arkitekturen**.



## Exekveringsflöde (Request-flöde)

Exempel: Skapa ett inlägg

```
HTTP POST /api/posts
   → Minimal API endpoint
      → CreatePost.Handle()
         → PostStore.Insert()
            → SQL
```

Här kan hela flödet följas nästan linjärt.

Detta är systemets **runtime-beteende**.



# Varför denna arkitektur finns

Denna struktur syftar till att:

* Göra use cases tydliga och läsbara
* Minimera lagerhopp
* Undvika överabstraktion
* Göra exekveringsflödet lätt att förstå
* Hålla implementationen tunn

Här prioriteras:

* Narrativ tydlighet
* Direkthet
* Enkelhet



# Styrkor

✔ Mycket tydligt exekveringsflöde
✔ Mindre boilerplate
✔ SQL är explicit
✔ Lätt att förstå varje use case isolerat
✔ Hög narrativ läsbarhet



# Nackdelar / Tradeoffs

✖ Mindre abstraktion över databasen
✖ Mindre “enterprise-struktur”
✖ Mindre inbyggt stöd för komplexa relationer
✖ Risk för duplicerad SQL om man inte är disciplinerad



# Jämförelse med MVC-projektet

| MVC + EF                   | Minimal API + Dapper         |
| -- | - |
| Många lager                | Få lager                     |
| ORM genererar SQL          | SQL skrivs explicit          |
| Flödet hoppar mellan filer | Flödet är mer linjärt        |
| Enterprise-struktur        | Use-case-centrerad struktur  |
| Tydlig ansvarsfördelning   | Tydlig exekveringsberättelse |



# Syfte

Detta projekt är medvetet strukturerat för att:

* Visa en tunn, modern backend-arkitektur
* Demonstrera use-case-centrerat tänkande
* Jämföras med lagerbaserad MVC-arkitektur
* Illustrera skillnaden mellan strukturell separation och narrativ tydlighet

Det representerar en mer minimalistisk och direkt arkitektur — fokuserad på läsbarhet, flöde och tydliga användarfall — snarare än maximal lagerindelning.

