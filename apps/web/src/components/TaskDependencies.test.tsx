import { DependencyGraph, PrerequisiteField } from "@/components/TaskDependencies";
import { tasks } from "@/store/modules/tasks";
import { configureStore } from "@reduxjs/toolkit";
import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { Provider } from "react-redux";
import { vi } from "vitest";

const prerequisite = { id: "a", name: "設計", children: [] };
const dependent = { id: "b", name: "実装", children: [], dependsOn: ["a"] };

test("choosing a prerequisite returns its id", async () => {
  const store = configureStore({ reducer: { tasks: tasks.reducer } });
  store.dispatch(tasks.actions.add({ model: prerequisite }));
  store.dispatch(tasks.actions.add({ model: dependent }));
  const onChange = vi.fn<(ids: string[]) => void>();
  const user = userEvent.setup();
  render(
    <Provider store={store}>
      <PrerequisiteField taskId="b" onChange={onChange} />
    </Provider>,
  );
  await user.click(screen.getByRole("combobox", { name: "先行タスク" }));
  expect(screen.queryByRole("option", { name: "実装" })).not.toBeInTheDocument();
  await user.click(screen.getByRole("option", { name: "設計" }));
  expect(onChange).toHaveBeenCalledWith(["a"]);
});

test("the graph shows an edge only when both tasks are visible", () => {
  const { rerender } = render(<DependencyGraph tasks={[prerequisite, dependent]} />);
  expect(screen.getByText("設計")).toBeInTheDocument();
  expect(screen.getByText("実装")).toBeInTheDocument();
  rerender(<DependencyGraph tasks={[dependent]} />);
  expect(screen.queryByText("実装")).not.toBeInTheDocument();
});
