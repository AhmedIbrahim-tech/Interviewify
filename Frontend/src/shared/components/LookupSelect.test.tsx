import { render, screen, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { describe, expect, it, vi } from "vitest";
import { LookupSelect } from "@/shared/components/LookupSelect";
import lookupService from "@/shared/services/lookup.service";
import { store } from "@/store";
import { ok } from "@/test/fixtures";

describe("LookupSelect dependent subCategories", () => {
  it("disables Module dropdown with 'اختر التصنيف أولًا' when no category is selected", () => {
    const spy = vi.spyOn(lookupService, "getSubCategories");
    render(
      <Provider store={store}>
        <LookupSelect type="subCategories" label="الموضوع" value="" onChange={vi.fn()} placeholder="اختر الموضوع" />
      </Provider>,
    );
    const trigger = screen.getByRole("combobox", { name: "الموضوع" });
    expect(trigger.hasAttribute("disabled")).toBe(true);
    expect(trigger.textContent).toContain("اختر التصنيف أولًا");
    expect(spy).not.toHaveBeenCalled();
  });

  it("enables Module dropdown with 'اختر الموضوع' and loads category modules when category is selected", async () => {
    const spy = vi.spyOn(lookupService, "getSubCategories").mockResolvedValue(
      ok([{ value: "10", label: "LINQ" }, { value: "11", label: "Async" }]),
    );
    render(
      <Provider store={store}>
        <LookupSelect type="subCategories" label="الموضوع" parentId={1} value="" onChange={vi.fn()} placeholder="اختر الموضوع" />
      </Provider>,
    );
    const trigger = screen.getByRole("combobox", { name: "الموضوع" });
    expect(trigger.hasAttribute("disabled")).toBe(false);
    expect(trigger.textContent).toContain("اختر الموضوع");
    await waitFor(() => expect(spy).toHaveBeenCalledWith(1));
    expect(screen.getByRole("option", { name: "LINQ", hidden: true })).toBeTruthy();
  });
});
