using Application.Features.Questions.DTOs.Requests;
using Application.Features.Questions.DTOs.Responses;
using Application.Features.Questions.Mapping;
using Domain.Entities;

using Application.Features.Questions.Validators;

namespace Application.Features.Questions.Commands.UpdateQuestion;

public sealed record UpdateQuestionCommand(int Id, UpdateQuestionRequest Body) : IRequest<GenericBaseResponse<QuestionResponse>>;

public sealed class UpdateQuestionCommandHandler(
    IQuestionRepository repository,
    ISubCategoryRepository modules,
    IUnitOfWork unitOfWork) : IRequestHandler<UpdateQuestionCommand, GenericBaseResponse<QuestionResponse>>
{
    public async Task<GenericBaseResponse<QuestionResponse>> Handle(UpdateQuestionCommand request, CancellationToken cancellationToken)
    {
        var entity = await repository.GetByIdForUpdateAsync(request.Id, cancellationToken);
        if (entity == null) return GenericBaseResponse<QuestionResponse>.NotFound(Messages.QuestionNotFound);
        if (Updates.IsStale(request.Body.Version, QuestionMappings.VersionOf(entity)))
            return GenericBaseResponse<QuestionResponse>.Fail(Messages.StaleData, HttpStatusCode.Conflict, code: ErrorCodes.StaleData);

        var categoryId = request.Body.CategoryId ?? entity.CategoryId;
        var moduleId = request.Body.SubCategoryId ?? entity.SubCategoryId;
        if (categoryId != entity.CategoryId || moduleId != entity.SubCategoryId)
        {
            var module = await modules.GetByIdAsync(moduleId, cancellationToken);
            if (module == null)
                return GenericBaseResponse<QuestionResponse>.ValidationFail([new ValidationError("subCategoryId", Messages.ModuleNotFound)]);
            if (module.CategoryId != categoryId)
                return GenericBaseResponse<QuestionResponse>.ValidationFail([new ValidationError("subCategoryId", Messages.ModuleNotInCategory)]);
        }

        if (request.Body.Title != null) entity.Title = request.Body.Title;
        entity.TitleAr = Updates.Optional(entity.TitleAr, request.Body.TitleAr);
        entity.Answer = request.Body.Answer ?? entity.Answer;
        entity.AnswerAr = Updates.Optional(entity.AnswerAr, request.Body.AnswerAr);
        // A position belongs to the category it was given in.
        if (categoryId != entity.CategoryId) entity.DisplayOrder = null;
        entity.CategoryId = categoryId;
        entity.SubCategoryId = moduleId;
        entity.Level = request.Body.Level ?? entity.Level;
        entity.IsActive = request.Body.IsActive ?? entity.IsActive;
        if (request.Body.Examples != null)
        {
            var incoming = request.Body.Examples;
            var incomingIds = incoming.Where(x => x.Id is > 0).Select(x => x.Id!.Value).ToHashSet();
            foreach (var toRemove in entity.Examples.Where(e => !incomingIds.Contains(e.Id)).ToList())
                entity.Examples.Remove(toRemove);

            for (var i = 0; i < incoming.Count; i++)
            {
                var item = incoming[i];
                var order = item.DisplayOrder > 0 ? item.DisplayOrder : i + 1;
                var code = string.IsNullOrWhiteSpace(item.Code) ? null : item.Code;
                var lang = string.IsNullOrWhiteSpace(item.Language) ? null : item.Language.Trim();
                var existing = item.Id is > 0 ? entity.Examples.FirstOrDefault(e => e.Id == item.Id.Value) : null;
                if (existing != null)
                {
                    existing.Title = item.Title.Trim();
                    existing.Explanation = item.Explanation.Trim();
                    existing.Code = code;
                    existing.Language = lang;
                    existing.Type = item.Type;
                    existing.DisplayOrder = order;
                }
                else
                {
                    entity.Examples.Add(new QuestionExample
                    {
                        QuestionId = entity.Id,
                        Title = item.Title.Trim(),
                        Explanation = item.Explanation.Trim(),
                        Code = code,
                        Language = lang,
                        Type = item.Type,
                        DisplayOrder = order,
                    });
                }
            }
        }
        if (request.Body.References != null)
        {
            var incoming = request.Body.References;
            var incomingIds = incoming.Where(x => x.Id is > 0).Select(x => x.Id!.Value).ToHashSet();
            foreach (var toRemove in entity.References.Where(r => !incomingIds.Contains(r.Id)).ToList())
                entity.References.Remove(toRemove);

            for (var i = 0; i < incoming.Count; i++)
            {
                var item = incoming[i];
                var order = item.DisplayOrder > 0 ? item.DisplayOrder : i + 1;
                var existing = item.Id is > 0 ? entity.References.FirstOrDefault(r => r.Id == item.Id.Value) : null;
                if (existing != null)
                {
                    existing.Title = item.Title.Trim();
                    existing.Url = item.Url.Trim();
                    existing.DisplayOrder = order;
                }
                else
                {
                    entity.References.Add(new QuestionReference
                    {
                        QuestionId = entity.Id,
                        Title = item.Title.Trim(),
                        Url = item.Url.Trim(),
                        DisplayOrder = order,
                    });
                }
            }
        }
        await unitOfWork.SaveChangesAsync(cancellationToken);

        var updated = await repository.GetByIdAsync(request.Id, cancellationToken);
        return updated == null
            ? GenericBaseResponse<QuestionResponse>.NotFound(Messages.QuestionNotFound)
            : GenericBaseResponse<QuestionResponse>.Success(QuestionMappings.ToResponse(updated), Messages.QuestionUpdated);
    }
}

public sealed class UpdateQuestionCommandValidator : AbstractValidator<UpdateQuestionCommand>
{
    public UpdateQuestionCommandValidator()
    {
        RuleFor(x => x.Body.Title).MaximumLength(2000).When(x => x.Body.Title != null).WithName(FieldNames.Arabic("Title"));
        RuleFor(x => x.Body.TitleAr).NotEmpty().MaximumLength(2000).When(x => x.Body.TitleAr != null).WithName(FieldNames.Arabic("TitleAr"));
        RuleFor(x => x.Body.Answer).MaximumLength(10000).When(x => x.Body.Answer != null).WithName(FieldNames.Arabic("Answer"));
        RuleFor(x => x.Body.AnswerAr).MaximumLength(10000).When(x => x.Body.AnswerAr != null).WithName(FieldNames.Arabic("AnswerAr"));
        RuleFor(x => x.Body.CategoryId).GreaterThan(0).When(x => x.Body.CategoryId != null).WithName(FieldNames.Arabic("CategoryId"));
        RuleFor(x => x.Body.SubCategoryId).GreaterThan(0).When(x => x.Body.SubCategoryId != null).WithName(FieldNames.Arabic("SubCategoryId"));
        RuleFor(x => x.Body.Level).IsInEnum();
        RuleForEach(x => x.Body.Examples).SetValidator(new QuestionExampleItemValidator()).When(x => x.Body.Examples != null);
        RuleForEach(x => x.Body.References).SetValidator(new QuestionReferenceItemValidator()).When(x => x.Body.References != null);
    }
}
