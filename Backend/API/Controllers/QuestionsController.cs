using API.Controllers.Base;
using API.Routing;
using Application.Features.Questions.Commands.BulkChangeQuestionLevel;
using Application.Features.Questions.Commands.BulkChangeQuestionTopic;
using Application.Features.Questions.Commands.BulkDeleteQuestions;
using Application.Features.Questions.Commands.BulkMoveQuestions;
using Application.Features.Questions.Commands.BulkSetQuestionStatus;
using Application.Features.Questions.Commands.CreateQuestion;
using Application.Features.Questions.Commands.CreateQuestionExample;
using Application.Features.Questions.Commands.DeleteQuestion;
using Application.Features.Questions.Commands.DeleteQuestionExample;
using Application.Features.Questions.Commands.ReorderQuestionExamples;
using Application.Features.Questions.Commands.ToggleQuestionStatus;
using Application.Features.Questions.Commands.UpdateQuestion;
using Application.Features.Questions.Commands.UpdateQuestionExample;
using Application.Features.Questions.DTOs.Requests;
using Application.Features.Questions.Queries;
using Application.Features.Questions.Queries.GetPagedQuestions;
using Application.Features.Questions.Queries.GetQuestionById;
using Application.Features.Questions.Queries.GetQuestionExamples;
using Application.Features.Questions.Queries.GetQuestionSelection;
using Application.Features.Questions.Queries.GetQuestionsByCategory;
using Application.Features.Questions.Queries.GetQuestionsBySubCategory;
using Application.Features.Questions.Queries.GetQuestionStatusCounts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[Route(Router.Questions.Controller)]
public sealed class QuestionsController : ApiControllerBase
{
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll([FromQuery] QuestionQuery query, CancellationToken cancellationToken = default)
    {
        // Drafts are for admins; everyone else sees published questions whatever they ask for.
        if (!User.IsInRole("Admin")) (query.IsActive, query.PublicOnly) = (true, true);
        return ActionResult(await _mediator.Send(new GetPagedQuestionsQuery(query), cancellationToken));
    }

    [HttpGet(Router.Questions.StatusCounts)]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetStatusCounts(CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new GetQuestionStatusCountsQuery(), cancellationToken));

    [HttpGet(Router.Questions.Selection)]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetSelection([FromQuery] QuestionQuery query, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new GetQuestionSelectionQuery(query), cancellationToken));

    [HttpPost(Router.Questions.BulkPublish)]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> BulkPublish([FromBody] BulkQuestionsRequest body, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new BulkSetQuestionStatusCommand(body.Ids, IsActive: true), cancellationToken));

    [HttpPost(Router.Questions.BulkUnpublish)]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> BulkUnpublish([FromBody] BulkQuestionsRequest body, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new BulkSetQuestionStatusCommand(body.Ids, IsActive: false), cancellationToken));

    [HttpPost(Router.Questions.BulkDelete)]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> BulkDelete([FromBody] BulkDeleteQuestionsCommand command, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(command, cancellationToken));

    [HttpPost(Router.Questions.BulkLevel)]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> BulkChangeLevel([FromBody] BulkChangeQuestionLevelCommand command, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(command, cancellationToken));

    [HttpPost(Router.Questions.BulkTopic)]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> BulkChangeTopic([FromBody] BulkChangeQuestionTopicCommand command, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(command, cancellationToken));

    [HttpPost(Router.Questions.BulkMove)]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> BulkMove([FromBody] BulkMoveQuestionsCommand command, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(command, cancellationToken));

    [HttpGet(Router.Questions.ByCategoryId)]
    [AllowAnonymous]
    public async Task<IActionResult> GetByCategoryId(int categoryId, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new GetQuestionsByCategoryQuery(categoryId), cancellationToken));

    [HttpGet(Router.Questions.BySubCategoryId)]
    [AllowAnonymous]
    public async Task<IActionResult> GetBySubCategoryId(int subCategoryId, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new GetQuestionsBySubCategoryQuery(subCategoryId), cancellationToken));

    [HttpGet(Router.Questions.Id)]
    [AllowAnonymous]
    public async Task<IActionResult> GetById(int id, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new GetQuestionByIdQuery(id, User.IsInRole("Admin")), cancellationToken));

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create([FromBody] CreateQuestionCommand command, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(command, cancellationToken));

    [HttpPut(Router.Questions.Id)]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateQuestionRequest body, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new UpdateQuestionCommand(id, body), cancellationToken));

    [HttpPatch(Router.Questions.ToggleStatus)]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> ToggleStatus(int id, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new ToggleQuestionStatusCommand(id), cancellationToken));

    [HttpDelete(Router.Questions.Id)]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new DeleteQuestionCommand(id), cancellationToken));

    [HttpGet(Router.Questions.Examples)]
    [AllowAnonymous]
    public async Task<IActionResult> GetExamples(int questionId, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new GetQuestionExamplesQuery(questionId, User.IsInRole("Admin")), cancellationToken));

    [HttpPost(Router.Questions.Examples)]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateExample(int questionId, [FromBody] QuestionExampleItemRequest body, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new CreateQuestionExampleCommand(questionId, body), cancellationToken));

    [HttpPut(Router.Questions.ExampleById)]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateExample(int questionId, int exampleId, [FromBody] QuestionExampleItemRequest body, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new UpdateQuestionExampleCommand(questionId, exampleId, body), cancellationToken));

    [HttpDelete(Router.Questions.ExampleById)]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteExample(int questionId, int exampleId, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new DeleteQuestionExampleCommand(questionId, exampleId), cancellationToken));

    [HttpPut(Router.Questions.ReorderExamples)]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> ReorderExamples(int questionId, [FromBody] ReorderQuestionExamplesRequest body, CancellationToken cancellationToken) =>
        ActionResult(await _mediator.Send(new ReorderQuestionExamplesCommand(questionId, body.ExampleIds), cancellationToken));
}
