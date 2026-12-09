import { RESULT_VIEWS, viewOf } from "../../../constants/resultColumns";
import { useResultColumns } from "./useResultColumns";
import Tool from "../../elements/Tooltip";
import { Segmented } from "../../elements/Segmented";
import { ResultLayout } from "../../../types/UserPrefs";

// Genomic | Genomic + protein | Protein column presets; shows "Custom" when the columns match none.
export default function ViewSwitch() {
  const { ids, setIds } = useResultColumns();
  const current = viewOf(ids);

  return (
    <div className="view-switch">
      <Segmented label="Table view" value={current}
                 options={RESULT_VIEWS.map(v => ({ id: v.id, label: v.label, tip: v.tip }))}
                 onChange={id => setIds(RESULT_VIEWS.find(v => v.id === id)!.columns)} />
      {!current && (
        <Tool el="span" className="view-switch-custom" tip="Your own column selection (change it under Columns)">
          Custom
        </Tool>
      )}
    </div>
  );
}

const LAYOUTS: { id: ResultLayout; label: string; tip: string }[] = [
  { id: 'rows', label: 'Rows', tip: 'One continuous table' },
  { id: 'cards', label: 'Cards', tip: 'One card per input line' },
  { id: 'compact', label: 'Compact', tip: 'Cards with tighter spacing' },
];

// Rows | Cards | Compact (cards) result layout.
export function LayoutSwitch({ layout, onChange }: { layout: ResultLayout; onChange: (l: ResultLayout) => void }) {
  return (
    <Segmented label="Result layout" value={layout} onChange={onChange}
               options={LAYOUTS.map(l => ({ id: l.id, label: l.label, tip: l.tip }))} />
  );
}
