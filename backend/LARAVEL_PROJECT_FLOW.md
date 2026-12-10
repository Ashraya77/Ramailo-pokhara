# Laravel Project Flow — Interview Preparation

> This guide describes the code currently in this repository. The backend is in `backend/`; the separate web client is in `frontend/`. The checked-in `.env.example` is a template, so it cannot prove which database or URLs a live deployment currently uses.

## 1. Project overview

Ramailo Pokhara is a news and community-update website. Laravel stores and serves categories and articles through a JSON API, authenticates administrators, accepts article image uploads, and serves RSS, sitemap, and robots metadata. A Next.js frontend renders the public pages and provides the admin dashboard. Public article endpoints deliberately return only articles that are published, whose publish time has arrived, and whose author and category are active.

| Area | What the code shows |
|---|---|
| Backend | Laravel **13** constraint (`laravel/framework: ^13.17`); Sanctum **4** constraint; PHP requirement `^8.2`. Composer's configured platform is PHP 8.3.33. `backend/AGENTS.md` says the runtime is PHP 8.5; the actual server runtime is not discoverable from source alone. |
| Frontend | Next.js 16.2.10, React 19.2.4, TypeScript, Tailwind CSS 4; admin forms use React Hook Form/Zod and article editing uses Tiptap. |
| Database | `.env.example` defaults to SQLite. `backend/README.md` documents production with MySQL. The actual deployment connection is set by its environment. Migrations target Laravel's supported schema API and define string CUID-like IDs. |
| Authentication | Laravel Sanctum personal access tokens; the browser admin client stores the bearer token in localStorage. This implementation is token-based, not a Laravel session login flow. |
| Validation/serialization | Form Requests for article/category writes; `ArticleResource` and `CategoryResource` shape API data. Other endpoints validate inline. |

### Architecture

```text
Browser / Next.js server component
        ↓ fetch (NEXT_PUBLIC_API_URL + /api/...)
Laravel public/index.php → bootstrap/app.php → API route
        ↓ route middleware (auth:sanctum, then admin where configured)
Controller → Form Request / query parameter checks
        ↓
Eloquent model, relationship and scopes → configured SQL database
        ↓
JSON response / API Resource
        ↓
Next.js renders or updates the page
```

Public metadata follows a separate web route path: `/rss.xml`, `/sitemap.xml`, and `/robots.txt` enter `PublicMetadataController`, which queries Eloquent and returns cached XML or text. The root Laravel web route returns `resources/views/welcome.blade.php`; the public site pages themselves are Next.js routes.

## 2. Project structure

| File/Directory | Purpose | Important files |
|---|---|---|
| `backend/routes/` | API and web route declarations | `api.php`, `web.php`, `console.php` |
| `backend/app/Http/Controllers/` | HTTP request handling | `Api/AuthController.php`, `ArticleController.php`, `CategoryController.php`, `UploadController.php`, `Api/Admin/UserController.php`, `PublicMetadataController.php` |
| `backend/app/Models/` | Eloquent entities and relationships | `User.php`, `Article.php`, `Category.php` |
| `backend/app/Http/Middleware/` | Route access checks | `AdminMiddleware.php` |
| `backend/app/Http/Requests/` | Write payload validation | Store/Update Article and Category Requests |
| `backend/app/Http/Resources/` | API field mapping | `ArticleResource.php`, `CategoryResource.php` |
| `backend/app/Enums/`, `Support/` | Domain values and helpers | `ArticleStatus`, `UserRole`, `Slug`, `Cuid` |
| `backend/database/migrations/` | Schema definitions | users, categories, articles, Sanctum tokens |
| `backend/database/seeders/` | Initial admin creation | `DatabaseSeeder.php`, `AdminUserSeeder.php` |
| `backend/config/` | Framework settings | `auth.php`, `database.php`, `cors.php`, `filesystems.php`, `site.php` |
| `backend/bootstrap/`, `public/` | Laravel bootstrapping and HTTP entry | `bootstrap/app.php`, `public/index.php` |
| `backend/resources/` | Laravel's minimal Blade/Vite assets | `views/welcome.blade.php`, `js/app.js`, `css/app.css` |
| `backend/.env.example` | Local configuration template | SQLite default, session/cache/queue settings, frontend site URL |
| `backend/composer.json`, `backend/package.json` | PHP and Laravel asset dependencies/scripts | Laravel 13/Sanctum; Vite/Tailwind |
| `frontend/app/`, `components/` | Next.js public pages, API routes, admin screens and UI | public article/category/news pages; admin login/dashboard/forms |
| `frontend/app/lib/services/laravel-public.ts`, `frontend/lib/apiClient.ts` | Laravel API clients | public server-side fetching; admin bearer-token fetch |
| `backend/tests/` | Existing feature and unit coverage | auth, categories, article visibility, resources/relationships, metadata |

No application service or repository layer is present. The controllers query Eloquent models directly. `app/Http/Resources` is present; there is no custom API exception handler class, since API exception response rules live in `bootstrap/app.php`.

## 3. Routes

All URLs below are prefixed by `/api` when declared in `routes/api.php`. API routes do not declare route names. Middleware column lists route-declared middleware; Laravel's API/web framework middleware groups also apply.

| Method | URL | Route Name | Controller | Method | Middleware | Purpose |
|---|---|---|---|---|---|---|
| POST | `/api/auth/login` | — | `AuthController` | `login` | none declared | Issue an admin personal access token |
| GET | `/api/auth/me` | — | `AuthController` | `me` | `auth:sanctum` | Return current token user |
| POST | `/api/auth/logout` | — | `AuthController` | `logout` | `auth:sanctum` | Delete current token |
| GET | `/api/categories` | — | `CategoryController` | `index` | public | List/filter categories |
| GET | `/api/categories/{id}` | — | `CategoryController` | `show` | public | Fetch category by ID |
| POST | `/api/categories` | — | `CategoryController` | `store` | `auth:sanctum`, `admin` | Create category |
| PATCH | `/api/categories/{id}` | — | `CategoryController` | `update` | `auth:sanctum`, `admin` | Update category |
| DELETE | `/api/categories/{id}` | — | `CategoryController` | `destroy` | `auth:sanctum`, `admin` | Delete only if unused |
| GET | `/api/articles` | — | `ArticleController` | `index` | no route auth middleware; conditional admin query mode in controller | List, filter, search, sort and paginate |
| GET | `/api/articles/slug/{slug}` | — | `ArticleController` | `showBySlug` | public | Fetch a currently publishable article and increment view count |
| GET | `/api/articles/{id}` | — | `ArticleController` | `show` | `auth:sanctum`, `admin` | Fetch article by ID, including non-public statuses |
| POST | `/api/articles` | — | `ArticleController` | `store` | `auth:sanctum`, `admin` | Create article |
| PATCH | `/api/articles/{id}` | — | `ArticleController` | `update` | `auth:sanctum`, `admin` | Update article |
| DELETE | `/api/articles/{id}` | — | `ArticleController` | `destroy` | `auth:sanctum`, `admin` | Delete article |
| POST | `/api/upload` | — | `UploadController` | `store` | `auth:sanctum`, `admin` | Store an article image on the public disk |
| POST | `/api/admin/users` | — | `Api\Admin\UserController` | `store` | `auth:sanctum`; repeats admin/active check in controller | Create another admin |
| GET | `/rss.xml` | — | `PublicMetadataController` | `rss` | web | Cached RSS XML |
| GET | `/sitemap.xml` | — | `PublicMetadataController` | `sitemap` | web | Cached sitemap XML |
| GET | `/robots.txt` | — | `PublicMetadataController` | `robots` | web | Robots text |
| GET | `/` | — | closure | — | web | Render Laravel welcome view |
| GET | `/up` | — | framework health route | — | framework | Laravel health check |

### Common route execution examples

**Public article list:** `GET /api/articles?category=...&search=...` → `ArticleController@index` validates query shapes → starts `Article::query()` and eager-loads `category` and `author` → public requests add `currentlyPublishable()` → optional filters/order → `paginate()` → each row is mapped by `ArticleResource` → JSON with `data` and pagination `meta`.

**Admin article write:** request with `Authorization: Bearer <token>` → `auth:sanctum` resolves token → `AdminMiddleware` checks active ADMIN → Form Request validates JSON → controller queries related Category and creates/updates/deletes Article → resource/JSON response.

## 4. Controllers

### `AuthController`

- `login(Request)`: validates email and password; lowercases/trims email; fetches `User`; checks `Hash::check`, `isActive()`, and `isAdmin()`. On failure returns 401 `UNAUTHENTICATED`. On success updates `last_login_at`, creates Sanctum token named `api`, and returns `data.user` plus plaintext `data.token`.
- `me(Request)`: `auth:sanctum` supplies `$request->user()`; returns id/name/email/role. No password field is returned.
- `logout(Request)`: deletes `currentAccessToken()` if present and returns a success message.

### `ArticleController`

- `index(Request)`: parses `page` (minimum 1), `limit` (1–50), disallows simultaneous `category` and `categoryId`. Admin visibility is an explicit query feature only when `admin=true` and the user is active ADMIN; route itself is public. Public mode applies `currentlyPublishable()`. Optional `status` is considered only in admin mode. Important: this route does not declare `auth:sanctum`, unlike the ID detail route. The frontend sends a bearer token, but Laravel does not run Sanctum authentication middleware here, so `Request::user()` may not resolve that token; treat admin list access as a likely implementation gap, not guaranteed working behavior. The code only relaxes visibility if `$request->user()` does resolve an active ADMIN. Filters: `featured`, `breaking`, case-insensitive title/excerpt `search` (max 200 chars), category slug or ID. Sort keys map from API names to fixed DB columns; order is asc/desc. It eager-loads category and author, paginates and returns `ArticleResource` data plus page/limit/total/totalPages/next/previous metadata. Invalid query values yield 400.
- `store(StoreArticleRequest)`: takes validated camelCase data; confirms category is active; normalizes explicit slug or title via `Slug::normalize()`; generates a fallback if normalization is empty and avoids collisions with numeric suffixes. Default status is DRAFT. Builds DB attributes, sets the authenticated user as author, creates row, eager-loads relations, returns resource with 201.
- `show(string $id)`: admin route; eager-loads category and author, finds by ID; 404 `ARTICLE_NOT_FOUND` or resource.
- `update(UpdateArticleRequest, string $id)`: finds article or returns 404; validates partial payload; verifies any changed category is active; normalizes a changed slug and returns 400/409 if invalid/conflicting; preserves the original author; computes publication timestamp rules; updates and refreshes relations; returns resource.
- `destroy(string $id)`: loads resource relations; 404 if absent; serializes before deleting and returns deleted representation.
- `showBySlug(string $slug)`: normalizes slug and queries `currentlyPublishable()`; 404 if unavailable; increments `views`, refreshes/eager-loads relations, returns resource.
- Helpers: `activeCategory` queries active category; `availableSlug` loops until slug unique; `attributes` maps API camelCase to DB snake_case and clears `published_at` for DRAFT / sets it to now when PUBLISHED without a time; `error` standardizes errors.

### `CategoryController`

- `index(Request)`: validates `active` is `true|false`, limits search to 100 characters; uses `withCount('articles')`, optional active/search filters and sort order, returns CategoryResource collection.
- `store(StoreCategoryRequest)`: validates, generates normalized slug from slug or name, makes collisions unique with suffix, creates category, catches unique DB conflicts as 409 and unexpected errors as reported 500; returns category count and resource (201).
- `show(string $id)`: loads article count, returns resource or 404.
- `update(UpdateCategoryRequest, string $id)`: finds category and validates partial fields; applies only submitted fields; normalizes/checks a supplied slug and catches DB conflicts; returns refreshed count/resource.
- `destroy(string $id)`: wraps work in `DB::transaction`; locks category row, checks `articles_count`, refuses in-use categories with 409, otherwise serializes and deletes. Database FK also uses restrict-on-delete.
- Helpers: `normalizedSlug`, `availableSlug`, and `error` implement slug generation and the API error envelope.

### Other controllers

- `UploadController@store(Request)`: inline validation requires image, jpg/jpeg/png/webp, max 5120 KB. Stores under `uploads/articles` on the `public` disk; returns generated storage URL and 201 or `UPLOAD_FAILED`/500.
- `Api\Admin\UserController@store(Request)`: authenticated route; explicitly checks current user active/admin (403 otherwise), validates name/email unique/password min 8, hashes password, creates an active ADMIN User, returns safe user fields (201).
- `PublicMetadataController@rss()`: caches generated XML 900 seconds; gets latest 30 publishable articles with category/author; includes escaped title/link/description/date/creator/category and safe image metadata.
- `sitemap()`: same cache period; lists home/news, active categories and publishable article URLs; includes update dates and valid image URLs.
- `robots()`: returns plain text allowing general crawl, disallowing `/admin` and `/api`, and pointing to sitemap.

## 5. Models, enums and relationships

| Model | Table/key | Fillable and casts | Relationships / logic |
|---|---|---|---|
| `User` | `users`; string, non-incrementing `id` | fillable name/email/password_hash/role/is_active/last_login_at/id; hides password_hash. Casts role to `UserRole`, active bool, login/timestamps datetime. | `articles(): HasMany` via `author_id`; Sanctum `HasApiTokens`; `isAdmin()`, `isActive()`, `getAuthPassword()`; creating hook supplies `Cuid::generate()`. |
| `Category` | `categories`; string, non-incrementing `id` | fillable id/name/slug/description/color/is_active/sort_order; casts active bool, sort integer, timestamps datetime. | `articles(): HasMany` via `category_id`; creating hook supplies CUID. |
| `Article` | `articles`; string, non-incrementing `id` | fillable content/status/media/publishing/category/author/metadata fields; casts status enum, flags bool, published_at datetime, views integer and timestamps datetime. | `category(): BelongsTo`; `author(): BelongsTo`; `scopeCurrentlyPublishable()`; creating hook supplies CUID. |

```text
users 1 ──────── many articles many ──────── 1 categories
       articles.author_id → users.id
       articles.category_id → categories.id
users 1 ──────── many personal_access_tokens (Sanctum polymorphic tokenable)
```

The migration creates foreign keys from articles to users/categories and uses `restrictOnDelete()`, so referenced authors/categories cannot be deleted while articles point to them. `currentlyPublishable()` means status PUBLISHED, non-null `published_at <= now()`, active author and active category. It is reused by public article and metadata queries.

`ArticleStatus` has DRAFT, PUBLISHED, ARCHIVED. `UserRole` currently contains only ADMIN. `Slug::normalize()` optionally transliterates Devanagari with PHP `Transliterator`, then uses Laravel `Str::slug`. `Cuid::generate()` returns `c` plus 24 random lowercase characters.

## 6. Database and migrations

| Table | Important columns and constraints |
|---|---|
| `users` | string(32) primary `id`; name; unique email; password_hash; enum role (ADMIN default); is_active true by default; nullable millisecond `last_login_at`; millisecond timestamps. |
| `categories` | string(32) PK id; unique name and slug; nullable description/color; active true; sort_order unsigned integer default 0; timestamps; index (is_active, sort_order). |
| `articles` | string(32) PK id; title; unique slug; nullable excerpt/image/image-alt/YouTube URL; longText content; status enum DRAFT/PUBLISHED/ARCHIVED default DRAFT; featured/breaking false; nullable millisecond published_at; views unsigned integer default 0; nullable SEO fields; required category_id and author_id; timestamps. Restrict-delete FKs to category/user; indexes on status+published_at, category+status+published_at, author, featured+status, breaking+status. |
| `personal_access_tokens` | standard Sanctum shape: numeric PK, polymorphic tokenable type/id, name, unique 64-character token, nullable abilities/last_used_at/expires_at and timestamps; index tokenable type/id. |

Migrations are `2026_08_31_080110_create_users_table.php`, `080111_create_categories_table.php`, `080112_create_articles_table.php`, and `080301_create_personal_access_tokens_table.php`. IDs are assigned in model creating hooks rather than DB auto-increment. `AdminUserSeeder` requires `ADMIN_PASSWORD` (at least 12 chars), normalizes configured email, hashes password, and update-or-creates the admin. `DatabaseSeeder` calls it. No category/article seed data is included in these Laravel seeders.

## 7. Complete feature flows

### Read public news

```text
Next.js page/server data helper
  → GET /api/articles (optional category/search/sort/page)
  → ArticleController@index
  → currentlyPublishable + filters + eager-load category/author + paginate
  → ArticleResource + pagination meta
  → Next.js maps ISO date strings to Date and renders
```

The server helper is `frontend/app/lib/services/laravel-public.ts`. It sets Next fetch revalidation to 60 seconds. Category listing calls `GET /api/categories?active=true`; category page resolution then finds a category by slug from that active list. Public article detail calls `GET /api/articles/slug/{slug}`; Laravel increments views before responding. Related/latest lists are derived by fetching a category or latest page and filtering out the current article in the helper.

### Create/update/delete article

Admin article form in `frontend/components/admin/article-form.tsx` submits `POST /api/articles` for creation. For update it sends POST with `X-HTTP-Method-Override: PATCH`, which Laravel interprets as the PATCH route; category updates use the same approach. The request has a bearer token from `frontend/lib/apiClient.ts`. Sanctum then AdminMiddleware protect writes. `StoreArticleRequest`/ `UpdateArticleRequest` validate exact allowed fields, human-readable length limits, visible content, image location and YouTube URL. ArticleController verifies the category, slug, maps camelCase fields to database names, stores author/status/publication values and returns ArticleResource JSON. Admin tables retrieve `/api/articles?admin=true` and delete with DELETE. Admin detail by ID is protected.

### Create/manage categories

`CategoryForm` POSTs creation or sends POST with `X-HTTP-Method-Override: PATCH` for updates; category table GETs list and DELETEs. Laravel validates with Store/UpdateCategoryRequest, converts name/slug to a normalized slug, checks uniqueness, and writes via Category Eloquent. Delete opens a transaction, locks the row and rejects any category with related articles; otherwise it deletes.

### Upload article image

`ImageUpload` sends multipart FormData key `file` to `POST /api/upload`; `apiClient` leaves browser-generated multipart Content-Type boundary intact and adds bearer Authorization. Laravel validates image type and size, saves on public disk, and responds `{success:true,data:{url}}`. The form uses that URL/path as the article's `featuredImage`. Public-disk URLs use APP_URL + `/storage`; README says production needs `php artisan storage:link`.

### RSS, sitemap and robots

Crawler requests Laravel web routes. RSS and sitemap use Cache::remember for 900 seconds; their content is generated from publishable articles and active categories. XML fields are escaped with `htmlspecialchars(...ENT_XML1...)`. Robots text references `config('site.url')`.

## 8. Authentication and authorization

There is no public registration endpoint. Initial admin provisioning is through `AdminUserSeeder`; authenticated admins can create additional ADMIN users through `POST /api/admin/users`.

```text
POST /api/auth/login {email,password}
 → validate and normalize email
 → lookup User; Hash::check + active/admin checks
 → update last_login_at; create Sanctum token named api
 → return plaintext token once
 → frontend saves token in localStorage key laravel_access_token
 → API client sends Authorization: Bearer <token>
 → auth:sanctum resolves current User; admin middleware verifies role/status
```

Logout calls `POST /api/auth/logout` and deletes the current token; frontend clears localStorage in `finally`. `GET /api/auth/me` is used by `AdminAuthGuard` to check identity. Sanctum token rows live in `personal_access_tokens`. The login route rejects inactive/non-admin users even though no admin middleware is on that route.

`AdminMiddleware` is registered as alias `admin` in `bootstrap/app.php`. It returns 401 if no user and 403 if inactive or not ADMIN. Article/category CRUD and upload use both `auth:sanctum` and `admin`. User creation uses only `auth:sanctum` at route level and repeats the role/active check in `UserController`.

## 9. Validation and API responses

- Article/category writes use Form Requests, reject unknown payload keys, check grapheme lengths (using `grapheme_strlen` when available, otherwise `mb_strlen`), and return custom JSON validation errors with HTTP 400.
- Article fields include required title/content/categoryId on create; enum status; booleans; dates; optional media/SEO strings. Content must have visible text after tags/entities/whitespace are removed. Featured image must be HTTP(S) or a safe absolute local path. YouTube URL host/path must match accepted YouTube forms.
- Category create requires unique name, 2–80 character name, optional slug/description/color; color must be a six-digit hex value. Update requires at least one allowed field. Slug uniqueness is also checked in controller/database.
- Upload and admin-user creation use inline `$request->validate()`. Framework validation responses may have framework-standard structure; unlike Form Requests, those controllers do not override failed validation formatting.
- Article list query validation is manual and returns 400; missing records use 404; duplicate conflicts 409; auth 401; forbidden 403; unexpected category create/update failures 500.
- Most controller errors use `{success:false,error:{code,message,details}}`; successes commonly use `{success:true,data:...}`. Article list adds `meta`. Login returns user and token. Article/category Resources translate snake_case DB names to camelCase JSON fields. No API Resource is used for User responses.
- `bootstrap/app.php` asks Laravel to render JSON for `api/*` or requests expecting JSON, maps API auth errors to a fixed 401 envelope, and malformed JSON exceptions to 400 `MALFORMED_JSON`. Form Requests independently detect malformed JSON in `prepareForValidation()`.

## 10. Queries, request lifecycle and frontend connection

### Queries and efficiency

The code uses Eloquent exclusively for domain queries. Article list uses eager loading for category and author before resource serialization; metadata queries do the same. Categories use `withCount('articles')` instead of loading every article. Filtering uses `whereHas` for category slug and the publishability scope; search uses parameterized `LOWER(...) LIKE ?`; pagination caps limit at 50. Category deletion uses a DB transaction and row lock. Article create/update/delete have no explicit transaction. Slug availability is checked in a loop, followed by a DB unique constraint; concurrent requests can still race, with a unique constraint as final protection. Search uses leading/trailing wildcard and lower() which may limit normal index usage; there is no full-text search shown. No obvious list-resource N+1 because relations are eager-loaded. Metadata RSS and sitemap cache output for 15 minutes.

### Request lifecycle in this app

```text
HTTP request → backend/public/index.php captures Request
 → Composer autoload → bootstrap/app.php configures web/api/console + /up
 → Laravel middleware and router match route
 → route middleware authenticates/checks role (for protected APIs)
 → controller / Form Request
 → Eloquent SQL read/write
 → JSON Resource or XML/text response
```

The React public site usually makes server-side Laravel fetches in `laravel-public.ts` with 60-second Next revalidation. Browser-driven list/admin actions use `frontend/lib/apiClient.ts`. That client uses `NEXT_PUBLIC_API_URL`, always sets Accept JSON, adds JSON Content-Type for JSON bodies, and attaches the localStorage bearer token if present. It parses error message/details into `LaravelApiError`. A second client `frontend/lib/api-client.ts` exists with a similar response wrapper, but it does not add auth automatically; some code uses it for public requests. Do not confuse these two.

The frontend's expected API host is not hardcoded in source; configure `NEXT_PUBLIC_API_URL`. Backend CORS allows configured production site origins and localhost:3000; `supports_credentials=false`, consistent with bearer-token rather than cross-site cookie authentication.

## 11. Important code patterns and architecture rationale

- Controllers directly coordinate validation, Eloquent and response creation. There is no service/repository abstraction in the application code.
- Form Requests centralize validation and custom error formatting for the more complex article/category JSON contracts.
- Eloquent relationships express article ownership/category assignment and allow eager loading/counting.
- Resources establish stable camelCase API output despite snake_case database columns.
- Middleware centralizes admin access for most write routes; user creation repeats authorization because its route only declares Sanctum authentication.
- Enum casts make status/role values explicit in PHP and schema.
- Transactions/row locking appear in category deletion to protect its check-then-delete process.
- Sanctum is used because the admin client is a separate frontend sending bearer tokens; token revocation is implemented at logout.
- There is no general registration, password reset flow, policy, gate, queue job, or repository/service layer visible in the scanned application code.

## 12. Interview questions based on this code

### Easy

1. **What does `ArticleController@index` do?** Tests feature understanding. **Answer:** “It builds an article query, hides anything not currently publishable for a public request, applies filters and sorting, paginates it, and returns resource-shaped JSON with page metadata.” **Code:** `ArticleController@index`.
2. **How are categories related to articles?** Tests Eloquent. **Answer:** “Category has many articles through category_id, while each Article belongs to one Category.” **Code:** `Category::articles`, `Article::category`.
3. **Where does the first admin come from?** Tests setup knowledge. **Answer:** “The AdminUserSeeder reads ADMIN_EMAIL and ADMIN_PASSWORD, hashes the password and update-or-creates the admin.” **Code:** `AdminUserSeeder`.
4. **What happens when an article slug is opened?** Tests public flow. **Answer:** “The slug route normalizes the slug, checks the publishability scope, increments views and returns the article resource.” **Code:** `showBySlug`.

### Medium

1. **How does Sanctum authentication persist across API calls?** Tests token auth. **Answer:** “Login creates a personal access token. The frontend saves its plaintext value locally and sends it as a Bearer token; auth:sanctum resolves it to a user.” **Code:** `AuthController`, `apiClient.ts`, tokens migration.
2. **Why use API Resources?** Tests response boundaries. **Answer:** “They map database fields to the camelCase shape expected by the Next.js client and include relations only when they were loaded.” **Code:** `ArticleResource`, `CategoryResource`.
3. **How is publication controlled?** Tests business rules. **Answer:** “A single Eloquent scope requires PUBLISHED status, a publish time that has arrived, and active author and category.” **Code:** `Article::scopeCurrentlyPublishable`.
4. **How does category deletion avoid breaking article references?** Tests constraints and transaction. **Answer:** “It locks/checks inside a transaction, refuses categories with articles, then deletes; the foreign key also restricts deletion.” **Code:** `CategoryController@destroy`, migration.

### Hard

1. **Can two simultaneous requests create the same slug?** Tests race awareness. **Answer:** “The app checks for an available slug first, but that check can race. The unique DB index is the final safeguard; a duplicate can still become a conflict unless retried/handled.” **Code:** `availableSlug`, migrations.
2. **What security tradeoff comes from localStorage tokens?** Tests browser security. **Answer:** “It avoids cookie/CSRF setup for this bearer API, but script injection could read the token. A stronger deployment could evaluate an HttpOnly cookie/BFF pattern and tighten token expiry/revocation.” **Code:** `frontend/lib/apiClient.ts`, Sanctum config.
3. **Does `admin=true` expose drafts to anonymous users?** Tests authorization detail. **Answer:** “No. The flag enables admin query behavior only if the request has an active admin user; otherwise it remains in public publishable mode. The list route itself is public.” **Code:** `ArticleController@index`.
4. **What could be improved in article search?** Tests query performance. **Answer:** “It uses lowercased wildcard LIKE clauses, which are simple but can scan many rows. At scale I would measure it and consider database-appropriate full-text or search indexing.” **Code:** `ArticleController@index`.
5. **Why might there be duplicated API clients?** Tests integration judgment. **Answer:** “There are two wrappers with different responsibilities/auth behavior. I would trace imports before consolidation, because the server public client and browser admin client have different runtime needs.” **Code:** `frontend/lib/apiClient.ts`, `frontend/lib/api-client.ts`.

## 13. Rapid-fire questions

| Question | Short answer |
|---|---|
| Which route logs an admin in? | POST `/api/auth/login`. |
| Where is the login password checked? | `Hash::check` in `AuthController@login`. |
| Where is it stored? | In `password_hash`, after hashing. |
| What token package is used? | Laravel Sanctum. |
| Where is the token stored by the browser? | localStorage key `laravel_access_token`. |
| How does the client send it? | `Authorization: Bearer ...`. |
| What protects admin article writes? | `auth:sanctum` and `admin`. |
| Where is admin middleware registered? | Alias in `bootstrap/app.php`. |
| What roles exist in the enum? | ADMIN only. |
| What are article statuses? | DRAFT, PUBLISHED, ARCHIVED. |
| What hides drafts publicly? | `currentlyPublishable()`. |
| What does the public slug endpoint do to views? | Increments views. |
| How are article IDs generated? | `Cuid::generate()` in model creating hooks. |
| What does Article belong to? | Category and author (User). |
| What does Category have? | Many articles. |
| How are category counts queried? | `withCount('articles')`. |
| Which route uploads images? | POST `/api/upload`. |
| What upload formats are accepted? | JPEG/JPG, PNG, WebP; up to 5120 KB. |
| Where are files stored? | Public disk under uploads/articles. |
| How do public pages retrieve API data? | `laravel-public.ts` server helpers. |
| What is the public fetch cache revalidation? | 60 seconds in Next fetch options. |
| How long are RSS/sitemap cached? | 900 seconds. |
| Can an in-use category be deleted? | No; returns 409. |
| What is the configured default DB? | SQLite in .env.example. |
| What DB does README document for production? | MySQL. |
| Where does Laravel serve root page from? | `welcome.blade.php`. |
| What does robots.txt block? | `/admin` and `/api`. |
| Is there public registration? | No route is defined. |
| Does article creation use a DB transaction? | No explicit transaction in that controller. |
| What format do Resources expose? | camelCase JSON keys. |

## 14. Code explanation cheat sheet

- **Auth:** `POST /api/auth/login` → `AuthController@login` → Sanctum token; bearer token → `auth:sanctum`; logout revokes current token.
- **Public reads:** `GET /api/articles`, `GET /api/articles/slug/{slug}`, `GET /api/categories`.
- **Admin writes:** category/article CRUD and upload require `auth:sanctum + admin`; admin user creation authenticates then checks role in controller.
- **Main controllers:** `AuthController`, `ArticleController`, `CategoryController`, `UploadController`, `Api\Admin\UserController`, `PublicMetadataController`.
- **Models:** User, Article, Category. Article belongs to User and Category; each has many articles.
- **Publication:** PUBLISHED + date reached + active author/category.
- **Tables:** users, categories, articles, personal_access_tokens.
- **Frontend:** Next.js; server public data helpers and browser admin bearer-token client; Laravel base URL from `NEXT_PUBLIC_API_URL`.

## 15. Potential weak points to discuss honestly

These are review observations, not claims of confirmed production incidents.

### Critical

- **Article list route has no `auth:sanctum` middleware but attempts to enable admin results based on `$request->user()`.** The admin frontend sends a bearer token, but without Sanctum middleware the token may not be resolved; requests can stay in public visibility mode, making drafts unavailable in the admin listing. **Interview explanation:** “The controller has an admin condition, but I found the route does not authenticate the bearer token. I would protect a separate admin listing route and test both public and admin results.” **Improve:** split public/admin list routes or apply explicit Sanctum and admin middleware to the admin route.
- **Admin bearer token is stored in localStorage.** XSS could expose it. **Interview explanation:** “That is the current SPA token approach; it trades cookie complexity for exposure to script access.” **Improve:** assess HttpOnly secure cookie/BFF architecture, CSP and token lifetime/revocation strategy.
- **No rate limiting is explicitly declared on login.** Password guessing can hit login repeatedly subject to infrastructure controls not shown here. **Improve:** add application-level throttling and monitoring.

### Worth improving

- **Article/category slug generation has a check-then-insert race.** Unique indexes prevent duplicate rows, but collision exceptions are not consistently retried. **Improve:** catch the unique violation and retry or return a stable conflict.
- **Article write has no transaction.** Current creation is one row, but future related writes could partially succeed. **Improve:** use a transaction if the flow becomes multi-write.
- **Search uses wildcard LIKE.** It may become slow on large content tables. **Improve:** profile realistic data and choose indexes/full-text search based on DB.
- **Upload validation checks MIME/type/size but no application-level image re-encoding is visible.** **Improve:** consider re-encoding/metadata stripping, storage limits, and cleanup for uploaded-but-unused files.
- **Two frontend API wrappers have overlapping responsibilities and different error/auth behavior.** **Improve:** document or consolidate after tracing all callers and server/client runtime differences.
- **User creation route only declares authentication, then checks authorization in controller.** The check is present, but middleware consistency is better for audit. **Improve:** apply `admin` middleware to this route too.
- **Laravel inline validation error envelopes may differ from custom Form Request/API envelopes.** **Improve:** normalize validation failures centrally if clients need one predictable contract.

### Minor / context dependent

- **No service/repository layer.** Direct Eloquent controller code is understandable at this scale, but controllers may grow. **Improve:** extract only when repeated domain workflows justify it.
- **ID helper is named CUID but uses random Laravel string generation (`c` + 24 chars), not an imported CUID library.** **Improve:** document the project's chosen ID shape and ensure all systems accept it.
- **SQLite is the sample default but README production setup is MySQL.** **Improve:** keep CI/dev/prod database differences visible, especially around enum and collation behavior.

## 16. 30-Second Project Explanation

“Ramailo Pokhara is a news website with a Next.js frontend and a Laravel 13 API. The backend manages articles, categories, admin authentication, and image uploads. Admins sign in through Laravel Sanctum and send a bearer token for protected content-management routes. Public article queries only show published articles whose scheduled time has arrived and whose author and category are active. Laravel uses Eloquent relationships and API Resources, while the frontend renders public news pages and an admin dashboard.”

## 17. 2-Minute Project Explanation

“The project is split into a Next.js web application and a Laravel API. The public Next.js pages fetch categories and articles from Laravel, then render the homepage, category pages, search/news pages and article details. The Laravel API owns the content rules and database access. It has User, Category and Article models; each article belongs to a category and an author, and the public visibility scope checks that the article is published, its publication time has arrived, and both related records are active.

For administration, there is no open registration. An initial admin is created with the seeder, and login checks the password hash, active flag and ADMIN role. Laravel Sanctum returns a personal access token. The frontend stores it in localStorage and sends it as a bearer token; protected routes use Sanctum authentication and admin middleware. Admins can manage articles and categories and upload images. Form Requests validate article/category payloads, and API Resources map database fields into the JSON shape the frontend expects. The API also supports RSS, sitemap and robots endpoints, with the RSS and sitemap cached for 15 minutes.

One issue I found while tracing the flows is that the article list route has no `auth:sanctum` middleware even though the controller checks for an admin user to enable drafts. The frontend sends a bearer token, but the route may not resolve it, so I would separate and protect the admin listing route, then verify public and admin visibility. Other improvements I would consider as the project grows are login rate limiting, safer token storage, and measuring the current wildcard search performance.”
