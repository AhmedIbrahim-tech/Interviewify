using Application.Common;
using Application.Features.Users.DTOs.Responses;
using Application.Features.Users.Queries;
using Domain.Entities;

namespace Application.Abstractions;

public interface IUserRepository
{
    Task<IReadOnlyList<User>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<PagedResult<User>> GetPagedAsync(UserQuery request, CancellationToken cancellationToken = default);
    Task<UserSummaryResponse> GetSummaryAsync(CancellationToken cancellationToken = default);
    Task<User?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<User?> GetByEmailAsync(string email, CancellationToken cancellationToken = default);
    Task AddAsync(User entity, CancellationToken cancellationToken = default);
    void Update(User entity);
    void Delete(User entity);
}
