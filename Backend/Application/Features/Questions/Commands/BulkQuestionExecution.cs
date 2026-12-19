using Application.Features.Questions.DTOs.Responses;

namespace Application.Features.Questions.Commands;

/// <summary>Every bulk command is all or nothing: one transaction, over records that all still exist.</summary>
internal static class BulkQuestionExecution
{
    public static async Task<GenericBaseResponse<BulkOperationResponse>> RunAsync(
        IQuestionRepository repository,
        IUnitOfWork unitOfWork,
        int[] requested,
        Func<int[], Task<int>> change,
        CancellationToken cancellationToken,
        Func<int[], Task<GenericBaseResponse<BulkOperationResponse>?>>? guard = null)
    {
        var ids = requested.Distinct().ToArray();
        GenericBaseResponse<BulkOperationResponse>? response = null;

        await unitOfWork.ExecuteInTransactionAsync(async () =>
        {
            if (await repository.LockAsync(ids, cancellationToken) != ids.Length)
            {
                response = GenericBaseResponse<BulkOperationResponse>.NotFound(Messages.SelectionMissing);
                return;
            }

            response = guard is null ? null : await guard(ids);
            if (response is not null) return;

            var affected = await change(ids);
            response = GenericBaseResponse<BulkOperationResponse>.Success(
                new BulkOperationResponse(affected, ids.Length - affected), Messages.BulkCompleted);
        }, cancellationToken);

        return response!;
    }
}
