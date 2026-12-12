import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  ReactFlowProvider,
  applyNodeChanges,
  applyEdgeChanges,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  Save,
  Download,
  Maximize2,
  LayoutGrid,
  BookOpenCheck,
  Sparkles,
  Plus,
  Bot,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { MindMapNode } from '../components/workspace/MindMapNode';
import { AssistantPanel } from '../components/assistant/AssistantPanel';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  autoLayoutRadial,
  getDescendantIds,
  getVisibleGraph,
} from '../utils/layout';
import { exportMindMapAsPng } from '../utils/exportUtils';
import { BRANCH_COLORS } from '../constants/topics';

const NODE_TYPES = { mindMapNode: MindMapNode };

function WorkspaceCanvas() {
  const navigate = useNavigate();
  const { fitView } = useReactFlow();
  const canvasWrapperRef = useRef(null);

  const {
    maps,
    activeMap,
    setActiveMap,
    saveMap,
    notify,
    recordActivity,
  } = useApp();

  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [selectedNodeId, setSelectedNodeId] = useState('root');
  const [regeneratingBranch, setRegeneratingBranch] = useState(false);
  const [saving, setSaving] = useState(false);
  const [exportingPng, setExportingPng] = useState(false);
  const [mobileAssistantOpen, setMobileAssistantOpen] = useState(false);

  // Sync local graph state whenever activeMap changes
  useEffect(() => {
    if (activeMap) {
      setNodes(activeMap.nodes || []);
      setEdges(activeMap.edges || []);
      setSelectedNodeId(activeMap.nodes?.[0]?.id || 'root');
      setTimeout(() => fitView({ padding: 0.2, duration: 350 }), 80);
    } else {
      setNodes([]);
      setEdges([]);
    }
  }, [activeMap?.id]);

  const handleToggleCollapse = useCallback((nodeId) => {
    setNodes((prev) =>
      prev.map((n) =>
        n.id === nodeId
          ? { ...n, data: { ...n.data, collapsed: !n.data?.collapsed } }
          : n
      )
    );
  }, []);

  const nodesWithHandlers = useMemo(
    () =>
      nodes.map((n) => ({
        ...n,
        selected: n.id === selectedNodeId,
        data: {
          ...n.data,
          onToggleCollapse: handleToggleCollapse,
        },
      })),
    [nodes, selectedNodeId, handleToggleCollapse]
  );

  const { visibleNodes, visibleEdges } = useMemo(
    () => getVisibleGraph(nodesWithHandlers, edges),
    [nodesWithHandlers, edges]
  );

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) || null,
    [nodes, selectedNodeId]
  );

  const onNodesChange = useCallback((changes) => {
    setNodes((nds) => applyNodeChanges(changes, nds));
  }, []);

  const onEdgesChange = useCallback((changes) => {
    setEdges((eds) => applyEdgeChanges(changes, eds));
  }, []);

  const handleNodeClick = useCallback((_event, node) => {
    setSelectedNodeId(node.id);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileAssistantOpen(true);
    }
  }, []);

  const handleSave = async () => {
    if (!activeMap) return;
    setSaving(true);
    try {
      const cleanNodes = nodes.map(({ data, ...rest }) => {
        const { onToggleCollapse, hasChildren, childCount, ...cleanData } =
          data || {};
        return { ...rest, data: cleanData };
      });
      await saveMap({ ...activeMap, nodes: cleanNodes, edges });
    } finally {
      setSaving(false);
    }
  };

  const handleAddChild = (parentId, label) => {
    const parent = nodes.find((n) => n.id === parentId);
    if (!parent) return;

    const parentLevel = parent.data?.level ?? 1;
    const nextLevel = parentLevel + 1;
    const siblingCount = edges.filter((e) => e.source === parentId).length;
    const color =
      parentLevel === 0
        ? BRANCH_COLORS[siblingCount % BRANCH_COLORS.length]
        : parent.data?.color || '#06B6D4';

    const newId = `node-${Date.now().toString(36)}`;
    const newNode = {
      id: newId,
      type: 'mindMapNode',
      position: {
        x: (parent.position?.x || 0) + (siblingCount % 2 === 0 ? 180 : -180),
        y: (parent.position?.y || 0) + 150,
      },
      data: {
        label,
        level: nextLevel,
        color,
        parentId,
        collapsed: false,
        explanation: `Custom study node under "${parent.data?.label}". Edit this description or query the AI Assistant for examples.`,
        example: '',
        keyPoint: '',
      },
    };

    const newEdge = {
      id: `e-${parentId}-${newId}`,
      source: parentId,
      target: newId,
      type: 'smoothstep',
      style: { stroke: color, strokeWidth: nextLevel === 1 ? 2.4 : 1.75 },
    };

    const nextNodes = nodes
      .map((n) =>
        n.id === parentId
          ? { ...n, data: { ...n.data, collapsed: false } }
          : n
      )
      .concat(newNode);
    const nextEdges = [...edges, newEdge];

    setNodes(nextNodes);
    setEdges(nextEdges);
    setSelectedNodeId(newId);
    notify(`Added "${label}"`);
  };

  const handleDeleteNode = (nodeId) => {
    if (nodeId === 'root') return;
    const desc = getDescendantIds(nodeId, edges);
    desc.add(nodeId);

    const nextNodes = nodes.filter((n) => !desc.has(n.id));
    const nextEdges = edges.filter(
      (e) => !desc.has(e.source) && !desc.has(e.target)
    );
    setNodes(nextNodes);
    setEdges(nextEdges);
    setSelectedNodeId('root');
    notify('Node removed', 'info');
  };

  const handleUpdateNode = (nodeId, updates) => {
    setNodes((prev) =>
      prev.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, ...updates } } : n
      )
    );
    notify('Node updated');
  };

  const handleRegenerateBranch = async (branchNode) => {
    if (!activeMap || !branchNode) return;
    setRegeneratingBranch(true);
    try {
      const res = await api.regenerateBranch({
        topic: activeMap.topic || activeMap.title,
        branchLabel: branchNode.data?.label || 'Branch',
        parentId: branchNode.id,
        subject: activeMap.subject || 'General',
        difficulty: activeMap.difficulty || 'Intermediate',
        branchColor: branchNode.data?.color || '#06B6D4',
      });

      const oldDesc = getDescendantIds(branchNode.id, edges);
      const keptNodes = nodes
        .filter((n) => !oldDesc.has(n.id))
        .map((n) =>
          n.id === branchNode.id
            ? { ...n, data: { ...n.data, collapsed: false } }
            : n
        );
      const keptEdges = edges.filter(
        (e) => !oldDesc.has(e.source) && !oldDesc.has(e.target)
      );

      // Position regenerated children neatly around the branch node
      const bx = branchNode.position?.x || 0;
      const by = branchNode.position?.y || 0;
      const positionedNew = (res.nodes || []).map((child, idx, arr) => ({
        ...child,
        position: {
          x: bx + (idx - (arr.length - 1) / 2) * 230,
          y: by + (by >= 0 ? 190 : -190),
        },
      }));

      setNodes([...keptNodes, ...positionedNew]);
      setEdges([...keptEdges, ...(res.edges || [])]);
      recordActivity('Regenerated branch', branchNode.data?.label, 'ai');
      notify(`Regenerated "${branchNode.data?.label}"`);
    } catch (err) {
      notify(err.message || 'Could not regenerate branch', 'error');
    } finally {
      setRegeneratingBranch(false);
    }
  };

  const handleAutoLayout = () => {
    const laidOut = autoLayoutRadial(nodes, edges);
    setNodes(laidOut);
    setTimeout(() => fitView({ padding: 0.2, duration: 400 }), 50);
    notify('Applied clean radial layout', 'info');
  };

  const handleExportPng = async () => {
    if (!activeMap) return;
    setExportingPng(true);
    try {
      await exportMindMapAsPng(canvasWrapperRef.current, activeMap.title);
      recordActivity('Exported PNG diagram', activeMap.title, 'export');
      notify('Mind map exported as PNG');
    } catch (err) {
      notify(err.message || 'PNG export failed', 'error');
    } finally {
      setExportingPng(false);
    }
  };

  const handleOpenNotes = async () => {
    if (!activeMap) return;
    await handleSave();
    navigate('/notes');
  };

  if (!activeMap) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="glass-card max-w-md rounded-3xl p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/15 text-cyan-300">
            <Sparkles className="h-7 w-7" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-white">
            No Mind Map Open
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Generate a new AI mind map or open an existing map from your
            library to start exploring.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/generate"
              className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
            >
              <Plus className="h-4 w-4" /> Generate Map
            </Link>
            <Link
              to="/library"
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10"
            >
              My Library
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col h-[calc(100vh-3.5rem)] lg:h-screen overflow-hidden">
      {/* Workspace Top Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#080D1A]/90 px-4 py-2.5 backdrop-blur-xl">
        <div className="flex items-center gap-3 min-w-0">
          <select
            value={activeMap.id}
            onChange={(e) => setActiveMap(e.target.value)}
            aria-label="Switch active mind map"
            className="max-w-[220px] sm:max-w-xs truncate rounded-xl border border-white/10 bg-[#0B1120] px-3 py-1.5 text-xs font-semibold text-white focus:border-violet-400 focus:outline-none"
          >
            {maps.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>
          <span className="hidden md:inline-flex rounded-full bg-violet-500/15 border border-violet-500/30 px-2.5 py-0.5 text-[11px] font-medium text-violet-200">
            {activeMap.subject} • {activeMap.difficulty}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleAutoLayout}
            title="Auto-arrange radial hierarchy"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 transition"
          >
            <LayoutGrid className="h-3.5 w-3.5 text-cyan-300" />
            <span className="hidden sm:inline">Auto Layout</span>
          </button>
          <button
            type="button"
            onClick={() => fitView({ padding: 0.2, duration: 350 })}
            title="Fit map to screen"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 transition"
          >
            <Maximize2 className="h-3.5 w-3.5 text-violet-300" />
            <span className="hidden sm:inline">Fit View</span>
          </button>
          <button
            type="button"
            onClick={handleOpenNotes}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 transition"
          >
            <BookOpenCheck className="h-3.5 w-3.5 text-emerald-300" />
            <span className="hidden sm:inline">Revision Notes</span>
          </button>
          <button
            type="button"
            disabled={exportingPng}
            onClick={handleExportPng}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 disabled:opacity-50 transition"
          >
            <Download className="h-3.5 w-3.5 text-amber-300" />
            <span className="hidden sm:inline">
              {exportingPng ? 'Exporting...' : 'PNG'}
            </span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? 'Saving...' : 'Save'}
          </button>
          <button
            type="button"
            onClick={() => setMobileAssistantOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/35 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200"
          >
            <Bot className="h-3.5 w-3.5" /> AI
          </button>
        </div>
      </div>

      {/* Main Split: React Flow Canvas + AI Assistant Side Panel */}
      <div className="flex flex-1 min-h-0 relative">
        <div ref={canvasWrapperRef} className="flex-1 h-full relative bg-[#070B14]">
          <ReactFlow
            nodes={visibleNodes}
            edges={visibleEdges}
            nodeTypes={NODE_TYPES}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={handleNodeClick}
            fitView
            minZoom={0.25}
            maxZoom={2}
            proOptions={{ hideAttribution: true }}
          >
            <Background color="#1e293b" gap={22} size={1.2} />
            <Controls showInteractive={false} />
            <MiniMap
              nodeColor={(n) => n.data?.color || '#8B5CF6'}
              maskColor="rgba(7, 11, 20, 0.78)"
              className="hidden sm:block"
            />
          </ReactFlow>

          {/* Subtle Helper Hint */}
          <div className="no-export pointer-events-none absolute top-3 left-3 hidden md:flex items-center gap-2 rounded-full border border-white/10 bg-[#0B1120]/85 px-3.5 py-1.5 text-[11px] text-slate-400 backdrop-blur-md">
            <span>Drag nodes to rearrange</span>
            <span>•</span>
            <span>Click any node for AI Assistant</span>
          </div>
        </div>

        {/* Desktop AI Assistant Panel */}
        <aside className="no-print hidden lg:flex w-80 xl:w-96 shrink-0 flex-col border-l border-white/[0.08] bg-[#080D1A]/95 backdrop-blur-xl">
          <AssistantPanel
            selectedNode={selectedNode}
            mindmap={activeMap}
            onAddChild={handleAddChild}
            onDeleteNode={handleDeleteNode}
            onUpdateNode={handleUpdateNode}
            onRegenerateBranch={handleRegenerateBranch}
            regeneratingBranch={regeneratingBranch}
          />
        </aside>

        {/* Mobile AI Assistant Drawer */}
        {mobileAssistantOpen && (
          <div className="no-print fixed inset-0 z-50 lg:hidden flex justify-end">
            <div
              className="fixed inset-0 bg-black/70"
              onClick={() => setMobileAssistantOpen(false)}
            />
            <div className="relative z-10 w-full max-w-sm bg-[#080D1A] border-l border-white/10 flex flex-col">
              <AssistantPanel
                selectedNode={selectedNode}
                mindmap={activeMap}
                onAddChild={handleAddChild}
                onDeleteNode={handleDeleteNode}
                onUpdateNode={handleUpdateNode}
                onRegenerateBranch={handleRegenerateBranch}
                regeneratingBranch={regeneratingBranch}
                onClose={() => setMobileAssistantOpen(false)}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function WorkspacePage() {
  return (
    <AppShell fullBleed>
      <ReactFlowProvider>
        <WorkspaceCanvas />
      </ReactFlowProvider>
    </AppShell>
  );
}
