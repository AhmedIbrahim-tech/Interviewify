# API conventions

Base path `api/`. Routes are declared in `Backend/API/Routing/Router.cs`.

## Envelope

Every response is `{ isSuccess, data, message, errors, code, fieldErrors, traceId }`. `message` is Arabic. `code` is stable and safe to branch on.

| Status | `code` |
|---|---|
| 400 | `validation_failed` (with `fieldErrors`) |
| 401 | `unauthorized` |
| 403 | `forbidden` |
| 404 | `not_found` |
| 405 | `method_not_allowed` |
| 409 | `conflict`, `stale_data` |
| 413 | `payload_too_large` |
| 415 | `unsupported_media_type` |
| 429 | `too_many_requests` |
| 500 | `server_error` |

## Lists

All paged lists accept `page` (from 1), `pageSize` (1–100, default 20), `search` (up to 200 characters), `sortBy` and `sortDescending`, and return `{ items, totalCount, pageIndex, pageSize, totalPages }`.

| Endpoint | Filters | `sortBy` | Access |
|---|---|---|---|
| `GET /api/questions` | `categoryId`, `subCategoryId`, `level`, `isActive`, `ids` (max 100), `includeAnswers` | `CreatedAt`, `Title`, `Level`, `Status` | Public; visitors only ever see published questions |
| `GET /api/categories/paged` | `isActive` | `DisplayOrder`, `Name`, `Id` | Public |
| `GET /api/subcategories/paged` | `categoryId` | `DisplayOrder`, `Name`, `Category` | Public |
| `GET /api/users` | `role`, `status` | `Name`, `Email`, `Role`, `Status` | Admin |

`GET /api/categories` and `GET /api/subcategories` return the full lists. `GET /api/questions/status-counts` and `GET /api/users/summary` (Admin) return counts.

Search ignores Arabic diacritics and treats `أ إ آ` as `ا`, `ة` as `ه` and `ى` as `ي`.

## Updates

`PUT` changes only what is sent. An absent or `null` field is unchanged; `""` clears an optional text field. Send the `version` you read; if the record changed since, the answer is `409 stale_data`. A category with modules, or a module with questions, cannot be deleted (409). Administrators cannot delete, suspend or demote themselves (409).

## Sign-in and uploads

Login is limited per client address (`RateLimiting:LoginPerMinute`, default 10). Uploads accept real images (checked by content) up to 2 MB; only administrators can delete them.

## Development data

`dotnet run --project Backend/API -- --seed-drafts` (Development only) adds sample draft questions once and exits. Drafts are invisible to visitors until an administrator publishes them.
