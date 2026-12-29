import { useAppSelector } from "@/hooks/toolkit";
import type { Task } from "@/models/Task";
import { dependencyGraph, prerequisiteOptions } from "@/models/TaskDependencies";
import { getTaskTree } from "@/store/modules/tasks";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import Autocomplete from "@mui/material/Autocomplete";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

type Props = {
  taskId?: string;
  value?: string[];
  onChange: (ids: string[]) => void;
};

export function PrerequisiteField({ taskId, value = [], onChange }: Props) {
  const { children } = useAppSelector((state) => getTaskTree(state, false));
  const options = prerequisiteOptions(children, taskId);
  return (
    <Autocomplete
      multiple
      options={options}
      value={options.filter((task) => value.includes(task.id))}
      getOptionLabel={(task) => task.name}
      getOptionKey={(task) => task.id}
      onChange={(_, selected) => onChange(selected.map((task) => task.id))}
      renderInput={(params) => <TextField {...params} label="先行タスク" />}
    />
  );
}

export function DependencyGraph({ tasks }: { tasks: Task[] }) {
  const { nodes, successors } = dependencyGraph(tasks);
  const sources = [...nodes.values()].filter((task) => successors.has(task.id));
  if (!sources.length) return null;

  return (
    <Stack spacing={1} sx={{ mt: 2 }}>
      <Typography variant="h6">依存関係（先行 → 後続）</Typography>
      {sources.map((source) => (
        <Stack key={source.id} direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <Chip label={source.name} color="primary" variant="outlined" />
          <ArrowForwardIcon titleAccess="後続タスク" />
          <Stack direction="row" useFlexGap sx={{ flexWrap: "wrap" }} spacing={1}>
            {Array.from(successors.get(source.id) ?? [], (id) => (
              <Chip key={id} label={nodes.get(id)?.name} />
            ))}
          </Stack>
        </Stack>
      ))}
    </Stack>
  );
}
