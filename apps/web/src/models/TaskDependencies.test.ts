import { Task } from "@/models/Task";
import { dependencyGraph, prerequisiteOptions } from "@/models/TaskDependencies";
import { convertFromTask, convertToTask, taskFormSchema } from "@/models/TaskForm";
import { tasks } from "@/store/modules/tasks";

const a: Task = { id: "a", name: "A", children: [] };
const b: Task = { id: "b", name: "B", dependsOn: ["a"], children: [] };
const c: Task = { id: "c", name: "C", dependsOn: ["b"], children: [] };
const d: Task = { id: "d", name: "D", children: [c] };

test("dependency edges are independent of the task hierarchy", () => {
  const tree = [a, b, d];
  expect(dependencyGraph(tree).successors.get("b")).toEqual(new Set(["c"]));
  expect(prerequisiteOptions(tree, "a")).toEqual([d]);
  expect(prerequisiteOptions(tree, "b")).toEqual([a, d]);
  expect(prerequisiteOptions(tree)).toEqual([a, b, d, c]);
});

test("an imported cycle cannot trap the prerequisite picker", () => {
  expect(prerequisiteOptions([{ ...a, dependsOn: ["b"] }, b, c], "b")).toEqual([]);
});

test("the form preserves dependencies and supports older tasks", () => {
  for (const task of [a, b]) {
    const form = taskFormSchema.parse(convertFromTask(task));
    expect(convertToTask(form).dependsOn).toEqual(task.dependsOn);
  }
});

test("removing a subtree removes its incoming edges and preserves unrelated prerequisites", () => {
  let state = tasks.getInitialState();
  for (const model of [a, d, { ...b, dependsOn: ["a", "d", "c"] }]) {
    state = tasks.reducer(state, tasks.actions.add({ model }));
  }
  state = tasks.reducer(state, tasks.actions.remove({ ...d, children: [] }));
  expect(state.entities.b.dependsOn).toEqual(["a"]);
  expect(state.entities.c).toBeUndefined();
});
