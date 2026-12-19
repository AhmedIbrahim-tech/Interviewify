# EF Core Migrations & Rollback Procedure

## Overview
`DbSeeder.SeedAsync` uses EF Core `MigrateAsync()` (replacing `EnsureCreatedAsync()`).
- **Development / Test:** Pending migrations in `Backend/Infrastructure/Data/Migrations/` are applied automatically at startup.
- **Production:** Automatic migration on startup is blocked; if pending migrations exist, startup throws `InvalidOperationException` so schema changes are applied explicitly after a verified backup.

## Adding & Applying Migrations
```powershell
# Add a new migration
dotnet ef migrations add <MigrationName> --project Backend/Infrastructure --startup-project Backend/API

# Apply pending migrations
dotnet ef database update --project Backend/Infrastructure --startup-project Backend/API
```

## Baselining an Existing `EnsureCreated` Database
If an existing database was created earlier with `EnsureCreated()` (lacking `__EFMigrationsHistory`), first back it up and verify schema compatibility, then insert the 4 baseline migration rows (`20260211044338_InitCreate`, `20260308025224_ProfilePicture`, `20260310034222_Add_new_features_Props`, `20260310225721_Add_DisplayOrder`) into `[__EFMigrationsHistory]`.

## Rollback Procedure
```powershell
# Roll back to a specific migration
dotnet ef database update <TargetMigrationId> --project Backend/Infrastructure --startup-project Backend/API

# Or restore from verified SQL Server backup (example: pre-migrations backup)
sqlcmd -S "(localdb)\MSSQLLocalDB" -E -Q "ALTER DATABASE [Interviewify] SET SINGLE_USER WITH ROLLBACK IMMEDIATE; RESTORE DATABASE [Interviewify] FROM DISK = N'D:\Projects\Interviewify-backups\Interviewify-pre-migrations-20261219.bak' WITH REPLACE; ALTER DATABASE [Interviewify] SET MULTI_USER;"
```
