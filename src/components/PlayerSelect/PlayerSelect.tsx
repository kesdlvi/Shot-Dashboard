import { useFiltersStore } from "../../store/filtersStore";
import "./PlayerSelect.css";

type Props = {
  players: { name: string; count: number }[];
};

export function PlayerSelect({ players }: Props) {
  const player = useFiltersStore((s) => s.player);
  const setPlayer = useFiltersStore((s) => s.setPlayer);

  return (
    <label className="player-select">
      <select
        value={player}
        onChange={(e) => setPlayer(e.target.value)}
        aria-label="Player"
      >
        <option value="ALL">All Players</option>
        {players.map((p) => (
          <option key={p.name} value={p.name}>
            {p.name}
          </option>
        ))}
      </select>
    </label>
  );
}
