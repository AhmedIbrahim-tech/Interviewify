using Application.Features.Questions.DTOs.Responses;
using Application.Features.Questions.Mapping;

namespace Application.Features.Questions.Queries.GetQuestionsBySubCategory;

public sealed record GetQuestionsBySubCategoryQuery(int SubCategoryId) : IRequest<GenericBaseResponse<IReadOnlyList<QuestionResponse>>>;

public sealed class GetQuestionsBySubCategoryQueryHandler(IQuestionRepository repository)
    : IRequestHandler<GetQuestionsBySubCategoryQuery, GenericBaseResponse<IReadOnlyList<QuestionResponse>>>
{
    public async Task<GenericBaseResponse<IReadOnlyList<QuestionResponse>>> Handle(GetQuestionsBySubCategoryQuery request, CancellationToken cancellationToken)
    {
        var list = (await repository.GetBySubCategoryIdAsync(request.SubCategoryId, cancellationToken)).Select(QuestionMappings.ToResponse).ToList();
        return GenericBaseResponse<IReadOnlyList<QuestionResponse>>.Success(list);
    }
}
