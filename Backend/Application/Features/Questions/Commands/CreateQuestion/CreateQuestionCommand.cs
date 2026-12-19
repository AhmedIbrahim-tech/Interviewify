using Application.Features.Questions.DTOs.Requests;
using Application.Features.Questions.DTOs.Responses;
using Application.Features.Questions.Mapping;
using Application.Features.Questions.Validators;
using Domain.Entities;
using Domain.Enums;

namespace Application.Features.Questions.Commands.CreateQuestion;

public sealed record CreateQuestionCommand(
    string? Title,
    string? TitleAr,
    string? Answer,
    string? AnswerAr,
    int CategoryId,
    int SubCategoryId,
    QuestionLevel Level = QuestionLevel.Junior,
    bool IsActive = true,
    IReadOnlyList<QuestionExampleItemRequest>? Examples = null,
    IReadOnlyList<QuestionReferenceItemRequest>? References = null) : IRequest<GenericBaseResponse<QuestionResponse>>;

public sealed class CreateQuestionCommandHandler(
    IQuestionRepository repository,
    ISubCategoryRepository modules,
    IUnitOfWork unitOfWork) : IRequestHandler<CreateQuestionCommand, GenericBaseResponse<QuestionResponse>>
{
    public async Task<GenericBaseResponse<QuestionResponse>> Handle(CreateQuestionCommand request, CancellationToken cancellationToken)
    {
        var module = await modules.GetByIdAsync(request.SubCategoryId, cancellationToken);
        if (module == null)
            return GenericBaseResponse<QuestionResponse>.ValidationFail([new ValidationError("subCategoryId", Messages.ModuleNotFound)]);
        if (module.CategoryId != request.CategoryId)
            return GenericBaseResponse<QuestionResponse>.ValidationFail([new ValidationError("subCategoryId", Messages.ModuleNotInCategory)]);

        var entity = new Question
        {
            Title = request.Title ?? string.Empty,
            TitleAr = request.TitleAr,
            Answer = request.Answer ?? string.Empty,
            AnswerAr = request.AnswerAr,
            CategoryId = request.CategoryId,
            SubCategoryId = request.SubCategoryId,
            Level = request.Level,
            IsActive = request.IsActive,
            Examples = request.Examples?
                .Select((ex, index) => new QuestionExample
                {
                    Title = ex.Title.Trim(),
                    Explanation = ex.Explanation.Trim(),
                    Code = string.IsNullOrWhiteSpace(ex.Code) ? null : ex.Code,
                    Language = string.IsNullOrWhiteSpace(ex.Language) ? null : ex.Language.Trim(),
                    Type = ex.Type,
                    DisplayOrder = ex.DisplayOrder > 0 ? ex.DisplayOrder : index + 1,
                })
                .ToList() ?? [],
            References = request.References?
                .Select((r, index) => new QuestionReference
                {
                    Title = r.Title.Trim(),
                    Url = r.Url.Trim(),
                    DisplayOrder = r.DisplayOrder > 0 ? r.DisplayOrder : index + 1,
                })
                .ToList() ?? [],
        };
        await repository.AddAsync(entity, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        var saved = await repository.GetByIdAsync(entity.Id, cancellationToken);
        return GenericBaseResponse<QuestionResponse>.Created(QuestionMappings.ToResponse(saved ?? entity), Messages.QuestionCreated);
    }
}

public sealed class CreateQuestionCommandValidator : AbstractValidator<CreateQuestionCommand>
{
    public CreateQuestionCommandValidator()
    {
        RuleFor(x => x.Title).MaximumLength(2000).When(x => x.Title != null);
        RuleFor(x => x.TitleAr).NotEmpty().MaximumLength(2000);
        RuleFor(x => x.Answer).MaximumLength(10000).When(x => x.Answer != null);
        RuleFor(x => x.AnswerAr).MaximumLength(10000).When(x => x.AnswerAr != null);
        RuleFor(x => x.CategoryId).GreaterThan(0);
        RuleFor(x => x.SubCategoryId).GreaterThan(0);
        RuleFor(x => x.Level).IsInEnum();
        RuleForEach(x => x.Examples).SetValidator(new QuestionExampleItemValidator()).When(x => x.Examples != null);
        RuleForEach(x => x.References).SetValidator(new QuestionReferenceItemValidator()).When(x => x.References != null);
    }
}
