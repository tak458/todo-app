import type { Task } from "@/models/Task";

export function dependencyGraph(tasks: Task[]) {
  const nodes = new Map<string, Task>();
  const successors = new Map<string, Set<string>>();
  function visit(task: Task) {
    nodes.set(task.id, task);
    for (const id of task.dependsOn ?? []) {
      if (!successors.has(id)) successors.set(id, new Set());
      successors.get(id)?.add(task.id);
    }
    task.children.forEach(visit);
  }
  tasks.forEach(visit);
  return { nodes, successors };
}

// 自分自身と直接・間接の後続タスクを先行タスクにすると循環する。
export function prerequisiteOptions(tasks: Task[], taskId?: string) {
  const { nodes, successors } = dependencyGraph(tasks);
  const excluded = new Set<string>();
  const pending = taskId ? [taskId] : [];
  while (pending.length) {
    const id = pending.pop();
    if (!id || excluded.has(id)) continue;
    excluded.add(id);
    pending.push(...(successors.get(id) ?? []));
  }
  return [...nodes.values()].filter((task) => !excluded.has(task.id));
}
