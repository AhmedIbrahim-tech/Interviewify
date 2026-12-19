using Application.Features.Questions.DTOs.Responses;
using Application.Features.Questions.Mapping;

namespace Application.Features.Questions.Commands.ToggleQuestionStatus;

public sealed record ToggleQuestionStatusCommand(int Id) : IRequest<GenericBaseResponse<QuestionResponse>>;

public sealed class ToggleQuestionStatusCommandHandler(IQuestionRepository repository, IUnitOfWork unitOfWork)
    : IRequestHandler<ToggleQuestionStatusCommand, GenericBaseResponse<QuestionResponse>>
{
    public async Task<GenericBaseResponse<QuestionResponse>> Handle(ToggleQuestionStatusCommand request, CancellationToken cancellationToken)
    {
        var entity = await repository.GetByIdForUpdateAsync(request.Id, cancellationToken);
        if (entity == null) return GenericBaseResponse<QuestionResponse>.NotFound(Messages.QuestionNotFound);
        entity.IsActive = !entity.IsActive;
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return GenericBaseResponse<QuestionResponse>.Success(
            QuestionMappings.ToResponse(entity),
            entity.IsActive ? Messages.QuestionPublished : Messages.QuestionUnpublished);
    }
}
