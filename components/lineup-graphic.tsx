import type { CSSProperties } from "react";
import { Pitch } from "@/components/pitch-preview";
import type { Formation, Slot } from "@/lib/formations";
import { readableInk, type GraphicStyle } from "@/lib/graphic-style";
import type { MatchDetails } from "@/lib/lineup-draft";
import type { Player, Team } from "@/lib/squad";
import styles from "./lineup-graphic.module.css";

function Mark({ name, badge }: { name: string; badge?: string }) {
  return badge ? (
    // Squad badges are browser-local data URLs.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={badge} alt="" className={styles.mark} />
  ) : (
    <span aria-hidden="true" className={styles.mark}>{name.split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase()}</span>
  );
}

function Roster({ players, label }: { players: Player[]; label: string }) {
  if (!players.length) return null;
  return (
    <section className={styles.roster} aria-label={label}>
      <h3>{label}</h3>
      <ul>
        {players.map((player) => (
          <li key={player.id}>
            <span className="font-mono">{player.number}</span> {player.name}
            {player.role !== "None" && <span className={styles.role}>{player.role === "Captain" ? " C" : " VC"}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function LineupGraphic({
  team, opponentBadge, match, slots, substitutes, formation, style,
}: {
  team: Team;
  opponentBadge?: string;
  match: MatchDetails;
  slots: Slot[];
  substitutes: string[];
  formation: Formation;
  style: GraphicStyle;
}) {
  const primary = style.primary || team.primary;
  const secondary = style.secondary || team.secondary;
  const palette = {
    "--primary": primary,
    "--on-primary": readableInk(primary),
    "--secondary": secondary,
    "--on-secondary": readableInk(secondary),
  } as CSSProperties;
  const playerById = new Map(team.players.map((player) => [player.id, player]));
  const placed = slots.flatMap((slot) => {
    const player = playerById.get(slot.playerId ?? "");
    return player ? [{ slot, player }] : [];
  });
  const bench = substitutes.flatMap((id) => {
    const player = playerById.get(id);
    return player ? [player] : [];
  });
  const opponentName = match.opponent.trim();
  const ownSide = { name: team.name, badge: team.badge };
  const otherSide = { name: opponentName, badge: opponentBadge };
  const home = match.lineupSide === "home" ? ownSide : otherSide;
  const away = match.lineupSide === "away" ? ownSide : otherSide;
  const date = match.date ? new Date(`${match.date}T00:00:00Z`) : undefined;
  const dateLabel = date && Number.isFinite(date.valueOf())
    ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(date)
    : "";
  const schedule = [dateLabel, match.kickoff].filter(Boolean).join(" / ");
  const context = [match.competition.trim(), match.stage.trim()].filter(Boolean).join(" / ");
  const useSplit = style.template === "broadcast" && placed.length > 0;
  const tone = style.pitch === "template"
    ? (style.template === "minimal" ? "light" : style.template === "broadcast" ? "dark" : "green")
    : style.pitch;

  return (
    <article className={styles.graphic} data-template={style.template} data-type={style.type} style={palette} aria-label={`${team.name} lineup graphic`}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <div className={styles.kicker}>
            <span>{context || team.name}</span>
            <span className="font-mono">{formation}</span>
          </div>
          <h2>Starting XI</h2>
        </div>
        <div className={styles.fixture}>
          <div className={styles.side}>
            {style.showBadges && home.name && <Mark {...home} />}
            {home.name && <strong>{home.name}</strong>}
          </div>
          {opponentName && <span className={styles.versus}>vs</span>}
          <div className={styles.side}>
            {style.showBadges && away.name && <Mark {...away} />}
            {away.name && <strong>{away.name}</strong>}
          </div>
        </div>
        {(schedule || match.venue.trim()) && (
          <p className={styles.meta}>
            {schedule && <span className="font-mono">{schedule}</span>}
            {match.venue.trim() && <span>{match.venue}</span>}
          </p>
        )}
      </header>
      <div className={styles.body} data-split={useSplit}>
        <div className={styles.pitch} aria-label="Player positions">
          <Pitch tone={tone} />
          {placed.map(({ slot, player }) => {
            const hasPhoto = style.markers === "portraits" && player.photo;
            return (
              <div
                key={slot.id}
                className={styles.player}
                data-marker={style.markers}
                style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
              >
                <div className={styles.marker} data-photo={Boolean(hasPhoto)}>
                  {hasPhoto && (
                    // Player photos are browser-local data URLs.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={player.photo} alt="" />
                  )}
                  <span className="font-mono">{player.number}</span>
                  {player.role !== "None" && <b className={styles.captain} aria-label={player.role}>{player.role === "Captain" ? "C" : "VC"}</b>}
                </div>
                {!useSplit && <span className={styles.playerName}>{player.name}</span>}
              </div>
            );
          })}
        </div>
        {useSplit && <Roster label="Starting players" players={placed.map(({ player }) => player)} />}
      </div>
      {bench.length > 0 && <footer className={styles.bench}><Roster label="Substitutes" players={bench} /></footer>}
    </article>
  );
}
