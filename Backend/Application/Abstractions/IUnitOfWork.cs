namespace Application.Abstractions;

public interface IUnitOfWork : IAsyncDisposable, IDisposable
{
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
    bool HasActiveTransaction { get; }
    Task BeginTransactionAsync(CancellationToken cancellationToken = default);
    Task CommitAsync(CancellationToken cancellationToken = default);
    Task RollbackAsync(CancellationToken cancellationToken = default);
    Task<int> ExecuteInTransactionAsync(Func<Task> action, CancellationToken cancellationToken = default);
    void RegisterPostCommitAction(Func<Task> action);
}
