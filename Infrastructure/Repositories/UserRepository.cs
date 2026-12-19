using Application.Abstractions;
using Application.Common;
using Application.Features.Users.DTOs.Responses;
using Application.Features.Users.Queries;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public sealed class UserRepository(ApplicationDbContext context) : IUserRepository
{
    public async Task<IReadOnlyList<User>> GetAllAsync(CancellationToken cancellationToken = default) =>
        await context.Users.OrderBy(u => u.FullName).ThenBy(u => u.Id).ToListAsync(cancellationToken);

    public Task<PagedResult<User>> GetPagedAsync(UserQuery request, CancellationToken cancellationToken = default)
    {
        var query = context.Users.AsNoTracking();
        if (request.Role is { } role) query = query.Where(u => u.Role == role);
        if (request.Status is { } status) query = query.Where(u => u.Status == status);
        foreach (var word in QueryExtensions.SearchWords(request.Search))
        {
            query = query.Where(u =>
                EF.Functions.Collate(u.FullName.Replace("ة", "ه").Replace("ى", "ي").Replace("أ", "ا").Replace("إ", "ا").Replace("آ", "ا"), QueryExtensions.SearchCollation).Contains(word) ||
                EF.Functions.Collate(u.Email, QueryExtensions.SearchCollation).Contains(word));
        }

        var descending = request.SortDescending ?? false;
        var ordered = request.SortBy switch
        {
            UserSort.Email => query.OrderByDirection(u => u.Email, descending),
            UserSort.Role => query.OrderByDirection(u => u.Role, descending),
            UserSort.Status => query.OrderByDirection(u => u.Status, descending),
            _ => query.OrderByDirection(u => u.FullName, descending),
        };
        return ordered.ThenBy(u => u.Id).ToPagedAsync(request, cancellationToken);
    }

    public async Task<UserSummaryResponse> GetSummaryAsync(CancellationToken cancellationToken = default) =>
        new(await context.Users.CountAsync(cancellationToken),
            await context.Users.CountAsync(u => u.Status == UserStatus.Active, cancellationToken),
            await context.Users.CountAsync(u => u.Role == Role.Admin, cancellationToken));

    public async Task<User?> GetByIdAsync(int id, CancellationToken cancellationToken = default) =>
        await context.Users.FindAsync(new object[] { id }, cancellationToken);

    public async Task<User?> GetByEmailAsync(string email, CancellationToken cancellationToken = default) =>
        await context.Users.FirstOrDefaultAsync(u => u.Email == email, cancellationToken);

    public async Task AddAsync(User entity, CancellationToken cancellationToken = default) =>
        await context.Users.AddAsync(entity, cancellationToken);

    public void Update(User entity) => context.Users.Update(entity);

    public void Delete(User entity) => context.Users.Remove(entity);
}
