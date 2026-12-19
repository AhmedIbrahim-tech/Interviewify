using Application.Features.Questions.DTOs.Responses;
using Application.Features.Questions.Mapping;

namespace Application.Features.Questions.Queries.GetQuestionById;

public sealed record GetQuestionByIdQuery(int Id, bool IncludeDrafts) : IRequest<GenericBaseResponse<QuestionResponse>>;

public sealed class GetQuestionByIdQueryHandler(IQuestionRepository repository)
    : IRequestHandler<GetQuestionByIdQuery, GenericBaseResponse<QuestionResponse>>
{
    public async Task<GenericBaseResponse<QuestionResponse>> Handle(GetQuestionByIdQuery request, CancellationToken cancellationToken)
    {
        var e = await repository.GetByIdAsync(request.Id, cancellationToken);
        if (e == null || (!request.IncludeDrafts && (!e.IsActive || e.Category is { IsActive: false })))
            return GenericBaseResponse<QuestionResponse>.NotFound(Messages.QuestionNotFound);

        return GenericBaseResponse<QuestionResponse>.Success(QuestionMappings.ToResponse(e));
    }
}
