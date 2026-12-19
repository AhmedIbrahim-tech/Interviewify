using Application.Features.Questions.DTOs.Responses;
using Application.Features.Questions.Mapping;

namespace Application.Features.Questions.Queries.GetQuestionsByCategory;

public sealed record GetQuestionsByCategoryQuery(int CategoryId) : IRequest<GenericBaseResponse<IReadOnlyList<QuestionResponse>>>;

public sealed class GetQuestionsByCategoryQueryHandler(IQuestionRepository repository)
    : IRequestHandler<GetQuestionsByCategoryQuery, GenericBaseResponse<IReadOnlyList<QuestionResponse>>>
{
    public async Task<GenericBaseResponse<IReadOnlyList<QuestionResponse>>> Handle(GetQuestionsByCategoryQuery request, CancellationToken cancellationToken)
    {
        var list = (await repository.GetByCategoryIdAsync(request.CategoryId, cancellationToken)).Select(QuestionMappings.ToResponse).ToList();
        return GenericBaseResponse<IReadOnlyList<QuestionResponse>>.Success(list);
    }
}
