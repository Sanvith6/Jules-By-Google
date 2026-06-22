"use client";

import React, { useCallback, useEffect, useState, useMemo } from 'react';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Node,
  MarkerType
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Search, Filter } from 'lucide-react';

const nodeColor = (node: Node) => {
  switch (node.type) {
    case 'User': return '#3b82f6';
    case 'Skill': return '#10b981';
    case 'Project': return '#f59e0b';
    case 'Tool': return '#8b5cf6';
    case 'Memory': return '#ef4444';
    default: return '#94a3b8';
  }
};

const mockData = {
  nodes: [
    { id: "demo-user-123", label: "Demo User", type: "User" },
    { id: "skill_0", label: "Kubernetes", type: "Skill" },
    { id: "skill_1", label: "AWS", type: "Skill" },
    { id: "proj_0", label: "MLOps Pipeline", type: "Project" },
    { id: "tool_0", label: "Prometheus", type: "Tool" },
    { id: "mem_0", label: "User prefers AWS", type: "Memory", data: { importance: 8 } }
  ],
  edges: [
    { source: "demo-user-123", target: "skill_0", label: "HAS_SKILL" },
    { source: "demo-user-123", target: "skill_1", label: "HAS_SKILL" },
    { source: "demo-user-123", target: "proj_0", label: "WORKED_ON" },
    { source: "demo-user-123", target: "tool_0", label: "PREFERS" },
    { source: "demo-user-123", target: "mem_0", label: "HAS_MEMORY" }
  ]
};

export default function GraphVisualization({ userId }: { userId: string }) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [highlightedNode, setHighlightedNode] = useState<string | null>(null);

  useEffect(() => {
    const data = mockData;
    const formattedNodes = data.nodes.map((node: any, index: number) => {
      if (node.id === userId) {
        return {
          ...node,
          position: { x: 400, y: 300 },
          style: { background: '#fff', border: `3px solid ${nodeColor(node)}`, borderRadius: '50%', width: 80, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }
        };
      }
      const totalOtherNodes = Math.max(data.nodes.length - 1, 1);
      const radius = 250;
      const angle = (index / totalOtherNodes) * 2 * Math.PI;
      const importance = node.data?.importance || 5;
      const padding = importance > 7 ? '14px' : '10px';
      const fontWeight = importance > 7 ? 'bold' : 'normal';
      return {
        ...node,
        position: { x: 400 + radius * Math.cos(angle), y: 300 + radius * Math.sin(angle) },
        style: { background: '#fff', border: `2px solid ${nodeColor(node)}`, borderRadius: '8px', padding, fontWeight }
      };
    });

    const formattedEdges = data.edges.map((edge: any, index: number) => ({
      ...edge,
      id: `e-${index}`,
      animated: true,
      style: { stroke: '#94a3b8', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#94a3b8' },
      labelStyle: { fill: '#64748b', fontWeight: 500 },
    }));

    setNodes(formattedNodes);
    setEdges(formattedEdges);
  }, [userId, setNodes, setEdges]);

  const filteredNodes = useMemo(() => {
    return nodes.map(node => {
      const isSearchMatch = (node as any).label?.toString().toLowerCase().includes(searchQuery.toLowerCase());
      const isFilterMatch = filterType === 'All' || node.type === filterType;
      const isVisible = (searchQuery === '' || isSearchMatch) && isFilterMatch;
      const isHighlighted = highlightedNode === node.id;
      return {
        ...node,
        hidden: !isVisible,
        style: {
           ...node.style,
           opacity: highlightedNode && !isHighlighted && node.id !== userId ? 0.3 : 1,
           boxShadow: isHighlighted ? `0 0 15px ${nodeColor(node)}` : 'none',
        }
      };
    });
  }, [nodes, searchQuery, filterType, highlightedNode, userId]);

  const filteredEdges = useMemo(() => {
    return edges.map(edge => {
       const isHighlighted = highlightedNode && (edge.source === highlightedNode || edge.target === highlightedNode);
       return {
         ...edge,
         style: { ...edge.style, stroke: isHighlighted ? '#3b82f6' : '#94a3b8', strokeWidth: isHighlighted ? 3 : 2 },
         animated: isHighlighted ? true : edge.animated
       }
    })
  }, [edges, highlightedNode]);

  const onConnect = useCallback((params: any) => setEdges((eds) => addEdge(params, eds)), [setEdges]);
  const onNodeClick = useCallback((_: any, node: Node) => setHighlightedNode(node.id === highlightedNode ? null : node.id), [highlightedNode]);

  return (
    <div className="flex flex-col w-full h-full border rounded-lg overflow-hidden bg-slate-50 relative">
      <div className="absolute top-4 left-4 z-10 flex gap-2 bg-white p-2 rounded-lg shadow-md border">
        <div className="relative flex items-center">
          <Search size={16} className="absolute left-2 text-gray-400" />
          <input
            type="text" placeholder="Search nodes..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 pr-3 py-1.5 text-sm border rounded focus:outline-blue-500"
          />
        </div>
        <div className="relative flex items-center border-l pl-2">
          <Filter size={16} className="text-gray-400 mr-2" />
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="text-sm border-none bg-transparent focus:outline-none cursor-pointer">
            <option value="All">All Types</option>
            <option value="Skill">Skills</option>
            <option value="Project">Projects</option>
            <option value="Tool">Tools</option>
            <option value="Memory">Memories</option>
          </select>
        </div>
      </div>
      <div style={{ width: '100%', height: '600px' }}>
        <ReactFlow
          nodes={filteredNodes} edges={filteredEdges} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange}
          onConnect={onConnect} onNodeClick={onNodeClick} onPaneClick={() => setHighlightedNode(null)} fitView
        >
          <Controls />
          <MiniMap nodeColor={nodeColor} nodeStrokeWidth={3} zoomable pannable />
          <Background color="#cbd5e1" gap={16} />
        </ReactFlow>
      </div>
    </div>
  );
}
