using Application.Abstractions;
using Application.Common;
using Application.Features.Questions.DTOs.Requests;
using Application.Features.Questions.DTOs.Responses;
using Application.Features.Questions.Mapping;
using Application.Features.Questions.Queries;
using Application.Features.Users.Mapping;
using Domain.Entities;

namespace Application.Features.Questions.Services;

public sealed class QuestionService(IQuestionRepository repository, ISubCategoryRepository modules, IUnitOfWork unitOfWork) : IQuestionService
{
    private static ApiResult<QuestionResponse> Missing() => ApiResult<QuestionResponse>.NotFound(Messages.QuestionNotFound);

    public async Task<ApiResult<QuestionStatusCountsResponse>> GetStatusCountsAsync(CancellationToken cancellationToken = default) =>
        ApiResult<QuestionStatusCountsResponse>.Success(await repository.GetStatusCountsAsync(cancellationToken));

    public async Task<ApiResult<IReadOnlyList<QuestionResponse>>> GetByCategoryIdAsync(int categoryId, CancellationToken cancellationToken = default) =>
        ApiResult<IReadOnlyList<QuestionResponse>>.Success((await repository.GetByCategoryIdAsync(categoryId, cancellationToken)).Select(QuestionMappings.ToResponse).ToList());

    public async Task<ApiResult<IReadOnlyList<QuestionResponse>>> GetBySubCategoryIdAsync(int subCategoryId, CancellationToken cancellationToken = default) =>
        ApiResult<IReadOnlyList<QuestionResponse>>.Success((await repository.GetBySubCategoryIdAsync(subCategoryId, cancellationToken)).Select(QuestionMappings.ToResponse).ToList());

    public async Task<ApiResult<PagedResult<QuestionListItemResponse>>> GetPagedAsync(QuestionQuery query, CancellationToken cancellationToken = default)
    {
        var page = await repository.GetPagedAsync(query, cancellationToken);
        var list = page.Items.Select(e => QuestionMappings.ToListItem(e, query.IncludeAnswers)).ToList();
        return ApiResult<PagedResult<QuestionListItemResponse>>.Success(new PagedResult<QuestionListItemResponse>(list, page.TotalCount, page.PageIndex, page.PageSize));
    }

    public async Task<ApiResult<QuestionResponse>> GetByIdAsync(int id, bool includeDrafts, CancellationToken cancellationToken = default)
    {
        var e = await repository.GetByIdAsync(id, cancellationToken);
        // A draft answers exactly like a missing question, so readers cannot probe for it.
        if (e == null || (!e.IsActive && !includeDrafts)) return Missing();
        return ApiResult<QuestionResponse>.Success(QuestionMappings.ToResponse(e));
    }

    public async Task<ApiResult<QuestionResponse>> CreateAsync(CreateQuestionRequest dto, CancellationToken cancellationToken = default)
    {
        if (await ModuleErrorAsync(dto.CategoryId, dto.SubCategoryId, cancellationToken) is { } error) return error;

        var entity = new Question
        {
            Title = dto.Title,
            TitleAr = dto.TitleAr,
            Answer = dto.Answer ?? string.Empty,
            AnswerAr = dto.AnswerAr,
            CategoryId = dto.CategoryId,
            SubCategoryId = dto.SubCategoryId,
            Level = dto.Level,
            IsActive = dto.IsActive
        };
        await repository.AddAsync(entity, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        var saved = await repository.GetByIdAsync(entity.Id, cancellationToken);
        return ApiResult<QuestionResponse>.Success(QuestionMappings.ToResponse(saved ?? entity), Messages.QuestionCreated);
    }

    public async Task<ApiResult<QuestionResponse>> UpdateAsync(int id, UpdateQuestionRequest dto, CancellationToken cancellationToken = default)
    {
        var entity = await repository.GetByIdForUpdateAsync(id, cancellationToken);
        if (entity == null) return Missing();
        if (Updates.IsStale(dto.Version, QuestionMappings.VersionOf(entity)))
            return ApiResult<QuestionResponse>.Failure(Messages.StaleData, ErrorCodes.StaleData);

        var categoryId = dto.CategoryId ?? entity.CategoryId;
        var moduleId = dto.SubCategoryId ?? entity.SubCategoryId;
        if ((categoryId != entity.CategoryId || moduleId != entity.SubCategoryId) &&
            await ModuleErrorAsync(categoryId, moduleId, cancellationToken) is { } error)
            return error;

        entity.Title = dto.Title;
        entity.TitleAr = Updates.Optional(entity.TitleAr, dto.TitleAr);
        entity.Answer = dto.Answer ?? entity.Answer;
        entity.AnswerAr = Updates.Optional(entity.AnswerAr, dto.AnswerAr);
        entity.CategoryId = categoryId;
        entity.SubCategoryId = moduleId;
        entity.Level = dto.Level ?? entity.Level;
        entity.IsActive = dto.IsActive ?? entity.IsActive;
        await unitOfWork.SaveChangesAsync(cancellationToken);

        var updated = await repository.GetByIdAsync(id, cancellationToken);
        return updated == null ? Missing() : ApiResult<QuestionResponse>.Success(QuestionMappings.ToResponse(updated), Messages.QuestionUpdated);
    }

    public async Task<ApiResult<QuestionResponse>> ToggleStatusAsync(int id, CancellationToken cancellationToken = default)
    {
        var entity = await repository.GetByIdForUpdateAsync(id, cancellationToken);
        if (entity == null) return Missing();
        entity.IsActive = !entity.IsActive;
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return ApiResult<QuestionResponse>.Success(QuestionMappings.ToResponse(entity), entity.IsActive ? Messages.QuestionPublished : Messages.QuestionUnpublished);
    }

    public async Task<ApiResult<bool>> DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var entity = await repository.GetByIdForUpdateAsync(id, cancellationToken);
        if (entity == null) return ApiResult<bool>.NotFound(Messages.QuestionNotFound);
        repository.Delete(entity);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return ApiResult<bool>.Success(true, Messages.QuestionDeleted);
    }

    /// <summary>A question's module must exist and belong to its category.</summary>
    private async Task<ApiResult<QuestionResponse>?> ModuleErrorAsync(int categoryId, int moduleId, CancellationToken cancellationToken)
    {
        var module = await modules.GetByIdAsync(moduleId, cancellationToken);
        if (module == null) return ApiResult<QuestionResponse>.InvalidField("subCategoryId", Messages.ModuleNotFound);
        return module.CategoryId == categoryId ? null : ApiResult<QuestionResponse>.InvalidField("subCategoryId", Messages.ModuleNotInCategory);
    }
}
