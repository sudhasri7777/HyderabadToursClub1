import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  GitFork,
  ListTree,
  UserPlus,
} from 'lucide-react';
import {
  AgentDirectoryEntry,
  AgentProfile,
  COMMISSION_RATES,
  calculateRootPartnerCommission,
  formatReadableDate,
} from '../services/partnerService';

interface NetworkHierarchyTreeProps {
  rootAgent: AgentProfile;
  level1Team: AgentDirectoryEntry[];
  level2Team: AgentDirectoryEntry[];
  level3Team: AgentDirectoryEntry[];
  allDirectory: AgentDirectoryEntry[];
  isAdmin: boolean;
  rootTotalCommission?: number;
}

interface TreeNodeData {
  id: string;
  displayName: string;
  city: string;
  referralCode: string;
  tier: string;
  level: number;
  joinedLabel?: string;
  isRoot?: boolean;
  commissionAmount?: number;
  children: TreeNodeData[];
}

function buildSubtree(
  parentId: string,
  byParentId: Map<string, AgentDirectoryEntry[]>,
  level: number,
  maxDepth: number,
  visited: Set<string>
): TreeNodeData[] {
  if (level > maxDepth) return [];
  const children = byParentId.get(parentId) ?? [];
  return children
    .filter((child) => !visited.has(child.agentId))
    .map((child) => {
      visited.add(child.agentId);
      return {
        id: child.agentId,
        displayName: child.displayName,
        city: child.city,
        referralCode: child.referralCode,
        tier: child.tier,
        level,
        joinedLabel: formatReadableDate(child.createdAt),
        children: buildSubtree(child.agentId, byParentId, level + 1, maxDepth, visited),
      };
    });
}

function countDescendants(node: TreeNodeData): number {
  return node.children.reduce((sum, child) => sum + 1 + countDescendants(child), 0);
}

function collectAllExpandableIds(nodes: TreeNodeData[], acc: string[] = []): string[] {
  for (const node of nodes) {
    if (node.children.length > 0) {
      acc.push(node.id);
      collectAllExpandableIds(node.children, acc);
    }
  }
  return acc;
}

function getMaxLevel(node: TreeNodeData): number {
  let max = node.level;
  for (const child of node.children) {
    const childMax = getMaxLevel(child);
    if (childMax > max) max = childMax;
  }
  return max;
}

function levelBadge(level: number): string {
  if (level === 0) return `You · L1 (${COMMISSION_RATES.level1}%)`;
  if (level === 1) return `L2 · ${COMMISSION_RATES.level2}%`;
  return `L${level + 1} · ${COMMISSION_RATES.level3}%`;
}

function nodeSurfaceClass(level: number, isRoot?: boolean): string {
  if (isRoot) {
    return 'bg-[#1D4ED8] border-amber-300/80 shadow-[0_10px_28px_rgba(2,12,38,0.55)]';
  }
  if (level === 1) {
    return 'bg-[#052FAE] border-white/35';
  }
  if (level === 2) {
    return 'bg-[#0329A0] border-white/25';
  }
  if (level % 2 === 1) {
    return 'bg-[#001B73] border-sky-300/30';
  }
  return 'bg-[#00155A] border-white/20';
}

interface ChartNodeProps {
  node: TreeNodeData;
  isFirst: boolean;
  isLast: boolean;
  isOnly: boolean;
  collapsedIds: Set<string>;
  onToggle: (id: string) => void;
  showEmptySlotOnRoot?: boolean;
  rootCode?: string;
}

function ChartNode({
  node,
  isFirst,
  isLast,
  isOnly,
  collapsedIds,
  onToggle,
  showEmptySlotOnRoot,
  rootCode,
}: ChartNodeProps) {
  const hasChildren = node.children.length > 0;
  const isCollapsed = collapsedIds.has(node.id);
  const descendants = countDescendants(node);
  const showBranchChildren = (hasChildren && !isCollapsed) || (showEmptySlotOnRoot && node.isRoot && !hasChildren);

  return (
    <li className="relative flex flex-col items-center px-2.5 sm:px-3.5 pt-6">
      {/* Top horizontal + vertical connector into this node (hidden for root) */}
      {!node.isRoot && (
        <>
          {!isOnly && (
            <span
              aria-hidden="true"
              className={`absolute top-0 h-[2px] bg-amber-300/60 ${
                isFirst
                  ? 'left-1/2 right-0'
                  : isLast
                    ? 'left-0 right-1/2'
                    : 'inset-x-0'
              }`}
            />
          )}
          <span
            aria-hidden="true"
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[2px] h-6 bg-amber-300/60"
          />
        </>
      )}

      {/* Node Card */}
      <div
        className={`relative w-[198px] sm:w-[214px] rounded-2xl border-2 px-4 py-3.5 text-left transition-colors ${nodeSurfaceClass(
          node.level,
          node.isRoot
        )}`}
      >
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[11px] font-mono font-semibold uppercase tracking-wide text-amber-200 tabular-nums">
            {levelBadge(node.level)}
          </span>
          <span className="text-[11px] font-medium text-blue-100 truncate">
            {node.tier}
          </span>
        </div>

        <h3 className="text-[15px] font-semibold text-white leading-snug truncate">
          {node.displayName}
        </h3>
        <p className="text-[12.5px] text-blue-100 truncate">{node.city}</p>

        {node.isRoot && typeof node.commissionAmount === 'number' && (
          <div className="mt-2 px-2.5 py-1.5 rounded-lg bg-[#001B73]/75 border border-amber-300/40 flex items-center justify-between gap-2 text-[11.5px]">
            <span className="text-amber-200 font-medium">L1 Total</span>
            <span className="font-mono font-semibold text-white tabular-nums">
              Rs. {node.commissionAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </span>
          </div>
        )}

        <div className="mt-2.5 pt-2 border-t border-white/15 flex items-center justify-between gap-2 text-[11.5px] font-mono text-blue-200">
          <span className="truncate">{node.referralCode}</span>
          {node.joinedLabel ? (
            <span className="shrink-0 text-blue-200/85">{node.joinedLabel}</span>
          ) : (
            <span className="shrink-0 text-blue-100 tabular-nums">
              {descendants} downline
            </span>
          )}
        </div>

        {/* Expand / Collapse toggle knob on nodes with children */}
        {hasChildren && (
          <button
            type="button"
            onClick={() => onToggle(node.id)}
            aria-label={isCollapsed ? `Expand ${node.displayName}'s team` : `Collapse ${node.displayName}'s team`}
            className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 h-7 px-2 rounded-full bg-[#001B73] hover:bg-[#1D4ED8] border border-amber-300/70 text-white text-[11px] font-mono font-semibold inline-flex items-center gap-1 cursor-pointer shadow-md z-10 whitespace-nowrap"
          >
            {isCollapsed ? (
              <ChevronRight className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
            <span className="tabular-nums">{node.children.length}</span>
          </button>
        )}
      </div>

      {/* Descending connector + child row */}
      {showBranchChildren && (
        <>
          <span
            aria-hidden="true"
            className="w-[2px] h-7 bg-amber-300/60 mt-0.5"
          />

          {hasChildren ? (
            <ul className="flex items-start justify-center">
              {node.children.map((child, idx) => (
                <ChartNode
                  key={child.id}
                  node={child}
                  isFirst={idx === 0}
                  isLast={idx === node.children.length - 1}
                  isOnly={node.children.length === 1}
                  collapsedIds={collapsedIds}
                  onToggle={onToggle}
                />
              ))}
            </ul>
          ) : (
            /* Empty starter slot when root has no sponsored partners yet */
            <div className="relative w-[240px] rounded-2xl border-2 border-dashed border-white/30 bg-[#001B73]/70 px-4 py-4 text-center">
              <UserPlus className="w-5 h-5 text-amber-200 mx-auto mb-1.5" />
              <p className="text-[13px] font-semibold text-white">
                Open Level 2 Slot
              </p>
              <p className="text-[12px] text-blue-200 mt-1">
                Share <span className="font-mono text-white">{rootCode}</span> to place partners under you.
              </p>
            </div>
          )}
        </>
      )}
    </li>
  );
}

interface OutlineNodeProps {
  node: TreeNodeData;
  collapsedIds: Set<string>;
  onToggle: (id: string) => void;
}

function OutlineNode({ node, collapsedIds, onToggle }: OutlineNodeProps) {
  const hasChildren = node.children.length > 0;
  const isCollapsed = collapsedIds.has(node.id);
  const descendants = countDescendants(node);

  return (
    <li className="relative">
      <div
        className={`rounded-xl border px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${nodeSurfaceClass(
          node.level,
          node.isRoot
        )}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {hasChildren ? (
            <button
              type="button"
              onClick={() => onToggle(node.id)}
              aria-label={isCollapsed ? `Expand ${node.displayName}` : `Collapse ${node.displayName}`}
              className="w-7 h-7 rounded-lg bg-[#001B73] hover:bg-[#1D4ED8] border border-white/25 inline-flex items-center justify-center text-white shrink-0 cursor-pointer"
            >
              {isCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          ) : (
            <span
              aria-hidden="true"
              className="w-7 h-7 rounded-lg border border-white/15 bg-white/5 inline-flex items-center justify-center text-blue-200 text-[11px] font-mono shrink-0"
            >
              L{node.level + 1}
            </span>
          )}

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono font-semibold text-amber-200 uppercase">
                {levelBadge(node.level)}
              </span>
              <span className="text-[15px] font-semibold text-white truncate">
                {node.displayName}
              </span>
              <span className="text-[12.5px] text-blue-200">· {node.city}</span>
            </div>
            <p className="text-[12px] font-mono text-blue-200/90 mt-0.5">
              {node.referralCode} · {node.tier}
              {node.joinedLabel ? ` · Joined ${node.joinedLabel}` : ''}
            </p>
          </div>
        </div>

        <span className="text-[12px] font-mono text-blue-100 tabular-nums shrink-0 pl-9 sm:pl-0">
          {descendants} {descendants === 1 ? 'member' : 'members'} below
        </span>
      </div>

      {hasChildren && !isCollapsed && (
        <ul className="mt-2.5 ml-4 sm:ml-7 pl-4 sm:pl-5 border-l-2 border-amber-300/45 space-y-2.5">
          {node.children.map((child) => (
            <OutlineNode
              key={child.id}
              node={child}
              collapsedIds={collapsedIds}
              onToggle={onToggle}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export function NetworkHierarchyTree({
  rootAgent,
  level1Team,
  level2Team,
  level3Team,
  allDirectory,
  isAdmin,
  rootTotalCommission,
}: NetworkHierarchyTreeProps) {
  const [viewMode, setViewMode] = useState<'chart' | 'outline'>('chart');
  const [scope, setScope] = useState<'mine' | 'all'>('mine');
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set());

  const { myTreeRoot, orgRoots } = useMemo(() => {
    const mergedMap = new Map<string, AgentDirectoryEntry>();
    for (const entry of [...level1Team, ...level2Team, ...level3Team, ...allDirectory]) {
      mergedMap.set(entry.agentId, entry);
    }

    const byParentId = new Map<string, AgentDirectoryEntry[]>();
    for (const entry of mergedMap.values()) {
      const parentKey = entry.level1ParentId || '';
      const bucket = byParentId.get(parentKey) ?? [];
      bucket.push(entry);
      byParentId.set(parentKey, bucket);
    }

    // Sort siblings alphabetically for deterministic tree display
    for (const bucket of byParentId.values()) {
      bucket.sort((a, b) => a.displayName.localeCompare(b.displayName));
    }

    const myVisited = new Set<string>([rootAgent.ownerId]);
    const myRoot: TreeNodeData = {
      id: rootAgent.ownerId,
      displayName: rootAgent.displayName,
      city: rootAgent.city,
      referralCode: rootAgent.referralCode,
      tier: rootAgent.tier,
      level: 0,
      isRoot: true,
      commissionAmount:
        typeof rootTotalCommission === 'number'
          ? rootTotalCommission
          : calculateRootPartnerCommission(rootAgent.amount),
      children: buildSubtree(rootAgent.ownerId, byParentId, 1, Infinity, myVisited),
    };

    const topLevelEntries = byParentId.get('') ?? [];
    const orgVisited = new Set<string>();
    const roots: TreeNodeData[] = topLevelEntries.map((entry) => {
      orgVisited.add(entry.agentId);
      return {
        id: entry.agentId,
        displayName: entry.displayName,
        city: entry.city,
        referralCode: entry.referralCode,
        tier: entry.tier,
        level: 0,
        isRoot: true,
        joinedLabel: formatReadableDate(entry.createdAt),
        children: buildSubtree(entry.agentId, byParentId, 1, Infinity, orgVisited),
      };
    });

    return { myTreeRoot: myRoot, orgRoots: roots };
  }, [rootAgent, level1Team, level2Team, level3Team, allDirectory, rootTotalCommission]);

  const activeRoots = scope === 'all' && isAdmin && orgRoots.length > 0 ? orgRoots : [myTreeRoot];
  const expandableIds = useMemo(() => collectAllExpandableIds(activeRoots), [activeRoots]);
  const maxDisplayLevel = useMemo(
    () => activeRoots.reduce((max, r) => Math.max(max, getMaxLevel(r) + 1), 1),
    [activeRoots]
  );
  const hasAnyCollapsed = collapsedIds.size > 0;

  const toggleNode = (id: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <div className="bg-[#052FAE] border border-white/15 rounded-2xl p-5 sm:p-6">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-white/15">
        <div>
          <h2 className="font-display text-[24px] font-medium text-white">
            Referral Hierarchy Tree
          </h2>
          <p className="text-[13px] text-blue-200 mt-0.5">
            Unlimited sponsor-to-partner levels (L1, L2, L3, L4, ...) below your account · Current depth: L1–L{maxDisplayLevel}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAdmin && orgRoots.length > 0 && (
            <div className="inline-flex p-1 bg-[#001B73] border border-white/15 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setScope('mine');
                  setCollapsedIds(new Set());
                }}
                className={`px-3 py-1.5 text-[12.5px] font-medium rounded-md cursor-pointer transition-colors ${
                  scope === 'mine' ? 'bg-[#1D4ED8] text-white' : 'text-blue-100 hover:text-white'
                }`}
              >
                My Tree
              </button>
              <button
                type="button"
                onClick={() => {
                  setScope('all');
                  setCollapsedIds(new Set());
                }}
                className={`px-3 py-1.5 text-[12.5px] font-medium rounded-md cursor-pointer transition-colors ${
                  scope === 'all' ? 'bg-[#1D4ED8] text-white' : 'text-blue-100 hover:text-white'
                }`}
              >
                All Trees ({orgRoots.length})
              </button>
            </div>
          )}

          <div className="inline-flex p-1 bg-[#001B73] border border-white/15 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('chart')}
              className={`px-3 py-1.5 text-[12.5px] font-medium rounded-md inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                viewMode === 'chart' ? 'bg-[#1D4ED8] text-white' : 'text-blue-100 hover:text-white'
              }`}
            >
              <GitFork className="w-3.5 h-3.5 rotate-180" />
              <span>Tree Chart</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('outline')}
              className={`px-3 py-1.5 text-[12.5px] font-medium rounded-md inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                viewMode === 'outline' ? 'bg-[#1D4ED8] text-white' : 'text-blue-100 hover:text-white'
              }`}
            >
              <ListTree className="w-3.5 h-3.5" />
              <span>Outline</span>
            </button>
          </div>

          {expandableIds.length > 0 && (
            <button
              type="button"
              onClick={() =>
                setCollapsedIds(hasAnyCollapsed ? new Set() : new Set(expandableIds))
              }
              className="h-[34px] px-3 bg-[#001B73] hover:bg-[#1D4ED8] border border-white/20 rounded-lg text-[12.5px] font-medium text-white cursor-pointer whitespace-nowrap"
            >
              {hasAnyCollapsed ? 'Expand All' : 'Collapse All'}
            </button>
          )}
        </div>
      </div>

      {/* Tree Canvas */}
      {viewMode === 'chart' ? (
        <div className="mt-4 overflow-x-auto pb-6">
          <div className="min-w-max flex flex-col items-center gap-10 px-4 pt-2">
            {activeRoots.map((root) => (
              <ul key={root.id} className="flex justify-center">
                <ChartNode
                  node={root}
                  isFirst
                  isLast
                  isOnly
                  collapsedIds={collapsedIds}
                  onToggle={toggleNode}
                  showEmptySlotOnRoot={scope === 'mine'}
                  rootCode={rootAgent.referralCode}
                />
              </ul>
            ))}
          </div>
        </div>
      ) : (
        <ul className="mt-5 space-y-3">
          {activeRoots.map((root) => (
            <OutlineNode
              key={root.id}
              node={root}
              collapsedIds={collapsedIds}
              onToggle={toggleNode}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
