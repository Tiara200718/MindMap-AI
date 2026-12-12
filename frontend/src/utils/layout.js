/**
 * Utilities for mind map hierarchy traversal, collapse/expand visibility,
 * descendant deletion, and clean radial tree layout.
 */

export function getDescendantIds(rootNodeId, edges) {
  const childrenMap = new Map();
  for (const edge of edges) {
    if (!childrenMap.has(edge.source)) {
      childrenMap.set(edge.source, []);
    }
    childrenMap.get(edge.source).push(edge.target);
  }

  const descendants = new Set();
  const stack = [...(childrenMap.get(rootNodeId) || [])];
  while (stack.length > 0) {
    const current = stack.pop();
    if (descendants.has(current)) continue;
    descendants.add(current);
    const nextChildren = childrenMap.get(current) || [];
    for (const child of nextChildren) {
      stack.push(child);
    }
  }
  return descendants;
}

export function getVisibleGraph(nodes, edges) {
  const collapsedParents = nodes.filter((n) => n.data?.collapsed);
  const hiddenIds = new Set();

  for (const parent of collapsedParents) {
    const desc = getDescendantIds(parent.id, edges);
    desc.forEach((id) => hiddenIds.add(id));
  }

  const childCountMap = new Map();
  for (const edge of edges) {
    childCountMap.set(edge.source, (childCountMap.get(edge.source) || 0) + 1);
  }

  const visibleNodes = nodes
    .filter((n) => !hiddenIds.has(n.id))
    .map((n) => ({
      ...n,
      data: {
        ...n.data,
        hasChildren: (childCountMap.get(n.id) || 0) > 0,
        childCount: childCountMap.get(n.id) || 0,
      },
    }));

  const visibleEdges = edges.filter(
    (e) => !hiddenIds.has(e.source) && !hiddenIds.has(e.target)
  );

  return { visibleNodes, visibleEdges };
}

export function autoLayoutRadial(nodes, edges) {
  const root = nodes.find((n) => n.data?.level === 0) || nodes[0];
  if (!root) return nodes;

  const childrenMap = new Map();
  for (const edge of edges) {
    if (!childrenMap.has(edge.source)) childrenMap.set(edge.source, []);
    childrenMap.get(edge.source).push(edge.target);
  }

  const positions = new Map();
  positions.set(root.id, { x: 0, y: 0 });

  const level1Ids = childrenMap.get(root.id) || [];
  const totalL1 = Math.max(1, level1Ids.length);
  const l1RadiusX = 430;
  const l1RadiusY = 340;

  level1Ids.forEach((bId, idx) => {
    const angle = (2 * Math.PI * idx) / totalL1 - Math.PI / 2;
    const bx = Math.round(Math.cos(angle) * l1RadiusX);
    const by = Math.round(Math.sin(angle) * l1RadiusY);
    positions.set(bId, { x: bx, y: by });

    const level2Ids = childrenMap.get(bId) || [];
    const l2Count = level2Ids.length;
    const spread = Math.min(1.75, Math.max(0.85, (l2Count - 1) * 0.78));

    level2Ids.forEach((cId, cIdx) => {
      const cAngle =
        l2Count === 1
          ? angle
          : angle - spread / 2 + (spread * cIdx) / (l2Count - 1);
      const cx = Math.round(bx + Math.cos(cAngle) * 330);
      const cy = Math.round(by + Math.sin(cAngle) * 330);
      positions.set(cId, { x: cx, y: cy });

      const level3Ids = childrenMap.get(cId) || [];
      level3Ids.forEach((gId, gIdx) => {
        const gAngle = cAngle + (gIdx - (level3Ids.length - 1) / 2) * 0.26;
        positions.set(gId, {
          x: Math.round(cx + Math.cos(gAngle) * 210),
          y: Math.round(cy + Math.sin(gAngle) * 210),
        });
      });
    });
  });

  return nodes.map((n) => ({
    ...n,
    position: positions.get(n.id) || n.position || { x: 0, y: 0 },
  }));
}
