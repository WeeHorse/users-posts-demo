# Users & Posts — MVC + EF + Razor (Demo)

A tiny teaching-sized ASP.NET Core MVC app that demonstrates:

- User registration
- Login / Logout (cookie auth)
- Create Post (authorized)
- Read Posts (public)

## Prereqs
- .NET 8 SDK

## Run
```bash
cd mvc-ef-razor/src/UsersPosts.Mvc
dotnet restore
dotnet run
```

Open: http://localhost:5180

## Notes
- Uses SQLite `app.db` in the app folder.
- Creates tables automatically at startup (no migrations) for demo simplicity.



---

# Arkitekturöversikt — MVC + EF

Detta projekt demonstrerar en **klassisk lagerindelad ASP.NET Core MVC-arkitektur** med:

* MVC (Model–View–Controller)
* Servicelager
* Repository-lager
* Entity Framework Core (ORM)
* Razor (server-renderad HTML)
* Cookie-baserad autentisering

Målet är att visa en *traditionell .NET enterprise-struktur* och hur ansvar separeras mellan olika lager.



## Övergripande struktur

```
HTTP Request
   ↓
Controller
   ↓
Service
   ↓
Repository
   ↓
Entity Framework
   ↓
Database
```

Varje lager har ett specifikt ansvar.



## Ansvar per lager

### Controller — Webbgränssnittet

Placerad i `/Controllers`

* Tar emot HTTP-förfrågningar
* Binder formulärdata till modeller
* Anropar en service
* Returnerar en View eller Redirect

Exempel:

```csharp
public async Task<IActionResult> Create(PostCreateModel m)
{
    var userId = ...
    await _posts.Create(userId, m.Title, m.Body);
    return RedirectToAction("Index");
}
```

Controllern ska:

* Inte innehålla affärslogik
* Endast koordinera



### Service — Applikationslogik

Placerad i `/Services`

* Innehåller use-case-logik
* Upprätthåller regler
* Koordinerar repositories

Exempel:

```csharp
public async Task Register(string email, string password)
{
    if (await _users.FindByEmail(email) is not null)
        throw new InvalidOperationException("Email already exists.");

    var user = new UserEntity { ... };
    await _users.Add(user);
}
```

Detta lager uttrycker *vad systemet gör*.



### Repository — Dataåtkomstabstraktion

Placerad i `/Repositories`

* Kapslar in Entity Framework
* Döljer databasedetaljer från services
* Inkapslar frågor (queries)

Exempel:

```csharp
public Task<List<PostEntity>> ListLatest(int take = 50) =>
    _db.Posts.Include(p => p.User)
             .OrderByDescending(p => p.CreatedAt)
             .Take(take)
             .ToListAsync();
```

Repositories förhindrar att affärslogik beror direkt på EF.



### Entity Framework — ORM-lagret

#### Vad är en ORM?

En **ORM (Object–Relational Mapper)** är ett verktyg som översätter mellan objekt i ett objektorienterat språk (t.ex. C#-klasser) och tabeller i en relationsdatabas.

Istället för att skriva SQL direkt arbetar du med vanliga objekt. ORM:en:

* Mappar klasser till tabeller
* Mappar egenskaper till kolumner
* Hanterar relationer (t.ex. foreign keys)
* Genererar SQL bakom kulisserna
* Spårar förändringar och sparar dem med `SaveChanges()`

I detta projekt används **Entity Framework Core** som ORM.

En ORM förenklar dataåtkomst, men lägger också till ett abstraherande lager mellan applikation och databas.


Denna ORM:en är placerad i `/Data/AppDbContext.cs`

* Mappar C#-klasser till databastabeller
* Spårar förändringar
* Genererar SQL

Entiteter representerar databasschemat:

```csharp
public class PostEntity
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string Title { get; set; }
}
```

EF hanterar:

* Change tracking
* Relationer
* Migrations (används inte i denna demo)



### Razor Views — Server-side rendering

Placerade i `/Views`

* HTML + inbäddad C#
* Tar emot en modell
* Genererar HTML-svaret

Exempel:

```cshtml
@foreach (var p in Model)
{
  <div>
    <b>@p.Title</b>
    <div>@p.User?.Email</div>
  </div>
}
```

Razor blandar presentationslogik med markup.



# Två viktiga flöden

## Konstruktionsflöde (Dependency Injection)

Konfigureras i `Program.cs`:

```csharp
builder.Services.AddScoped<PostRepository>();
builder.Services.AddScoped<PostService>();
```

Detta definierar hur komponenter kopplas ihop vid uppstart.

Detta är systemets **statiska arkitektur**.



## Exekveringsflöde (Request-flöde)

Exempel: Skapa ett inlägg

```
HTTP POST /Posts/Create
   → PostsController.Create()
      → PostService.Create()
         → PostRepository.Add()
            → EF SaveChanges()
```

Detta är systemets **runtime-beteende**.



# Varför denna arkitektur finns

Denna struktur syftar till att:

* Separera ansvarsområden
* Förbättra testbarhet
* Minska koppling (coupling)
* Göra ansvar explicita
* Följa SOLID-principer

Till exempel:

* Single Responsibility → Varje lager har ett tydligt ansvar
* Dependency Inversion → Services beror på repositories, inte direkt på EF
* Open/Closed → Beteende kan ändras utan att skriva om controllers



# Styrkor

✔ Tydlig separation av ansvar
✔ Välkänd enterprise-struktur
✔ Fungerar bra i större team
✔ Enkelt att lägga till validering, loggning och tvärgående funktionalitet



# Nackdelar / Tradeoffs

✖ Många lager för enkla use cases
✖ Exekveringsflödet “hoppar” mellan filer
✖ Boilerplate kan snabbt växa
✖ Den narrativa läsbarheten fragmenteras

Till exempel kräver skapandet av ett inlägg att man läser:

* Controller
* Service
* Repository
* Entity
* DbContext

Istället för en enda sammanhängande “berättande” fil.

# Jämförelse med Minimal API-projektet

| MVC + EF                   | Minimal API + Dapper         |
| -- | - |
| Många lager                | Få lager                     |
| ORM genererar SQL          | SQL skrivs explicit          |
| Flödet hoppar mellan filer | Flödet är mer linjärt        |
| Enterprise-struktur        | Use-case-centrerad struktur  |
| Tydlig ansvarsfördelning   | Tydlig exekveringsberättelse |


# Syfte

Detta projekt är medvetet strukturerat för att:

* Demonstrera klassisk .NET-arkitektur
* Visa lagerindelad ansvarsfördelning
* Senare jämföras med en tunnare Minimal API-approach
* Kontrastera lagerbaserad enterprise-stil med narrativ use-case-stil

Det representerar en traditionell, strukturerad och service-orienterad arkitektur — användbar, explicit och disciplinerad — men inte nödvändigtvis minimal.
