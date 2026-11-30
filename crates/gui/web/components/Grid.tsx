import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { ArrowUp, Bot, Cloud, Maximize2, Network, Square, SquareTerminal } from 'lucide-react';
import type { Event, Session } from '../api';
import { agentCalls, toBlocks, toItems } from '../messages';
import { BlockView, LiveStatus, stashDraft } from './Conversation';
import { sessionTitle, statusLabel } from './Sidebar';
import { TerminalView } from './TerminalView';

interface Props {
  sessions: Session[];
  logs: Record<string, Event[]>;
  /// The tile with the keyboard.
  activeId: string | null;
  /// The session given the big tile by hand, over whichever runs agents.
  mainId: string | null;
  onMain: (id: string | null) => void;
  onFocus: (id: string) => void;
  /// Leave the grid for this session alone.
  onOpen: (id: string) => void;
  onSend: (id: string, text: string) => void;
  /// One message to every session that takes one.
  onSendAll: (text: string) => void;
  onStop: (id: string) => void;
  onAllow: (id: string, rule: string) => void;
  allBox: RefObject<HTMLTextAreaElement | null>;
}

/// Whether a session shows a terminal rather than a conversation.
const isTerm = (s: Session) => s.shell || s.cloud || s.view === 'terminal';

/// Whether a message written to all reaches it: Claude, not a shell.
export const takesAll = (s: Session) => !s.shell && (isTerm(s) ? s.alive : true);

/// Every session at once, a tile each. The one running agents, or the one
/// picked, gets the big tile.
export function Grid(p: Props) {
  const agents = useMemo(
    // Only a conversation's events say so; a terminal keeps its own.
    () => new Map(p.sessions.map((s) => [s.id, agentCalls(isTerm(s) ? [] : (p.logs[s.id] ?? []))])),
    [p.sessions, p.logs],
  );
  const main =
    p.sessions.find((s) => s.id === p.mainId) ?? p.sessions.find((s) => (agents.get(s.id)?.total ?? 0) > 0) ?? null;
  const rest = p.sessions.filter((s) => s !== main);
  const n = rest.length;
  const cols = main ? (n <= 2 ? 1 : n <= 6 ? 2 : 3) : n <= 1 ? 1 : n <= 4 ? 2 : n <= 9 ? 3 : 4;
  const [all, setAll] = useState('');
  const takers = p.sessions.filter(takesAll).length;

  const tile = (s: Session, isMain: boolean) => (
    <Tile
      key={s.id}
      s={s}
      index={p.sessions.indexOf(s)}
      events={p.logs[s.id] ?? []}
      agents={agents.get(s.id)?.running ?? 0}
      main={isMain}
      focused={s.id === p.activeId}
      onMain={() => p.onMain(isMain ? null : s.id)}
      onFocus={() => p.onFocus(s.id)}
      onOpen={() => p.onOpen(s.id)}
      onSend={(t) => p.onSend(s.id, t)}
      onStop={() => p.onStop(s.id)}
      onAllow={(r) => p.onAllow(s.id, r)}
    />
  );

  const sendAll = () => {
    const text = all.trim();
    if (!text || !takers) return;
    p.onSendAll(text);
    setAll('');
  };

  return (
    <div className="grid-view">
      <div className={`grid-area ${main && n ? (n === 1 ? 'with-main one' : 'with-main') : ''}`}>
        {main && tile(main, true)}
        {n > 0 && (
          <div className="grid-tiles" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {rest.map((s) => tile(s, false))}
          </div>
        )}
      </div>
      <div className="grid-all">
        <textarea
          ref={p.allBox}
          rows={1}
          aria-label="Write to all"
          placeholder="Write to all"
          value={all}
          onChange={(e) => setAll(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              sendAll();
            }
          }}
        />
        <span className="small faint">{takers}</span>
        <kbd>Alt 0</kbd>
        <button type="button" className="send-btn" aria-label="Send to all" disabled={!all.trim() || !takers} onClick={sendAll}>
          <ArrowUp size={16} strokeWidth={2.25} aria-hidden />
        </button>
      </div>
    </div>
  );
}

interface TileProps {
  s: Session;
  index: number;
  events: Event[];
  /// Agents it has running right now.
  agents: number;
  main: boolean;
  focused: boolean;
  onMain: () => void;
  onFocus: () => void;
  onOpen: () => void;
  onSend: (text: string) => void;
  onStop: () => void;
  onAllow: (rule: string) => void;
}

function Tile(p: TileProps) {
  const s = p.s;
  return (
    <section
      className={`tile ${p.main ? 'main' : ''} ${p.focused ? 'focused' : ''}`}
      aria-label={sessionTitle(s)}
      onMouseDownCapture={p.onFocus}
      onFocusCapture={p.onFocus}
    >
      <header className="tile-head">
        <span className={`dot ${s.status}`} aria-hidden />
        {p.index < 9 && <kbd>F{p.index + 1}</kbd>}
        {s.cloud && <Cloud size={13} aria-label="cloud" className="cloud-mark" />}
        {s.shell && <SquareTerminal size={13} aria-label="terminal" className="shell-mark" />}
        <span className="ellipsis tile-name" title={sessionTitle(s)}>{sessionTitle(s)}</span>
        <span className={`small status-text ${s.status} ellipsis`}>{statusLabel(s)}</span>
        {p.agents > 0 && (
          <span className="tile-agents small">
            <Bot size={12} aria-hidden /> {p.agents}
          </span>
        )}
        <div style={{ flex: 1 }} />
        {s.status === 'working' && !isTerm(s) && (
          <button type="button" className="icon-btn sm" aria-label="Stop" title="Stop" onClick={p.onStop}>
            <Square size={12} aria-hidden />
          </button>
        )}
        <button type="button" className="icon-btn sm" aria-label="Main tile" title="Main tile" aria-pressed={p.main} onClick={p.onMain}>
          <Network size={13} aria-hidden />
        </button>
        <button type="button" className="icon-btn sm" aria-label="Open" title="Open" onClick={p.onOpen}>
          <Maximize2 size={13} aria-hidden />
        </button>
      </header>
      {!isTerm(s) ? (
        <TileChat {...p} />
      ) : s.alive ? (
        <div className="tile-term">
          <TerminalView id={s.id} focus={p.focused} />
        </div>
      ) : (
        <div className="tile-empty small mist">{statusLabel(s)}</div>
      )}
    </section>
  );
}

/// How much of a conversation a tile draws: its end is what says what the
/// session is doing.
const TAIL = 40;

function TileChat(p: TileProps) {
  const s = p.s;
  const items = useMemo(() => toItems(p.events), [p.events]);
  const blocks = useMemo(() => toBlocks(items).slice(-TAIL), [items]);
  const scroller = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const pinned = useRef(true);
  const [draft, setDraft] = useState('');
  const working = s.status === 'working';
  const last = blocks[blocks.length - 1];

  useLayoutEffect(() => {
    const el = scroller.current;
    if (el && pinned.current) el.scrollTop = el.scrollHeight;
  }, [items.length, s.status]);
  useEffect(() => {
    if (p.focused && !document.activeElement?.closest('.tile.focused')) box.current?.focus();
  }, [p.focused]);

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    // A slash command has more to it than a tile's box: the session's own
    // message box takes it from here.
    if (text.startsWith('/')) {
      stashDraft(s.id, text);
      p.onOpen();
      return;
    }
    p.onSend(text);
    pinned.current = true;
  };

  return (
    <>
      <div
        className="tile-thread"
        ref={scroller}
        onScroll={(e) => {
          const el = e.currentTarget;
          pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
        }}
      >
        {blocks.map((b) => (
          <BlockView
            key={b.key}
            block={b}
            live={working && b === last}
            cwd={s.cwd}
            onAllow={p.onAllow}
            onTerminal={p.onOpen}
            onImage={p.onOpen}
            onReuse={setDraft}
          />
        ))}
        {working && <LiveStatus items={items} />}
      </div>
      <div className="tile-input">
        <textarea
          ref={box}
          rows={1}
          aria-label={`Message ${sessionTitle(s)}`}
          placeholder="Reply"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              send();
            } else if (e.key === 'Escape' && working) {
              p.onStop();
            }
          }}
        />
        <button type="button" className="send-btn sm" aria-label="Send" disabled={!draft.trim()} onClick={send}>
          <ArrowUp size={14} strokeWidth={2.25} aria-hidden />
        </button>
      </div>
    </>
  );
}
