import React, { useState, useEffect, useCallback, useMemo } from 'react';
import ReactFlow, { Background, Controls, MiniMap } from 'reactflow';
import 'reactflow/dist/style.css';

export default function FundFlow({ adminToken, API_BASE }) {
  const [graphNodes, setGraphNodes] = useState([]);
  const [graphEdges, setGraphEdges] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchFundflowGraph = useCallback(async () => {
    setLoading(true);
    try {
      setError('');
      const res = await fetch(`${API_BASE}/api/admin/fund-flow/graph`, { 
        headers: { Authorization: `Bearer ${adminToken}` } 
      });
      if (!res.ok) throw new Error('Failed to load graph');
      const d = await res.json();

      const nodes = d.graph.nodes.map((n, idx) => ({
        id: n.id,
        data: { label: `${n.label}\n₹${String(n.balance)}` },
        position: { x: (idx % 4) * 250, y: Math.floor(idx / 4) * 150 }, 
        style: { width: 160, height: 60, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', border: '2px solid #0ea5a4', fontWeight: 'bold' }
      }));

      const circularPairs = new Set();
      (d.circular_transactions || []).forEach(ct => {
        circularPairs.add(`${ct.account1}::${ct.account2}`);
        circularPairs.add(`${ct.account2}::${ct.account1}`);
      });

      const edges = d.graph.edges.map((e, i) => ({
        id: `e${i}`,
        source: e.from,
        target: e.to,
        label: `₹${String(e.amount)}`,
        animated: true,
        style: { stroke: circularPairs.has(`${e.from}::${e.to}`) ? '#ff4d4f' : '#0ea5a4', strokeWidth: 2 },
        markerEnd: { type: 'arrowclosed', color: circularPairs.has(`${e.from}::${e.to}`) ? '#ff4d4f' : '#0ea5a4' }
      }));

      setGraphNodes(nodes);
      setGraphEdges(edges);
    } catch (e) { 
      console.error(e);
      setError('Failed to load Fund Flow graph.'); 
    }
    setLoading(false);
  }, [API_BASE, adminToken]);

  useEffect(() => {
    if (adminToken) fetchFundflowGraph();
  }, [fetchFundflowGraph, adminToken]);

  const memoNodes = useMemo(() => graphNodes, [graphNodes]);
  const memoEdges = useMemo(() => graphEdges, [graphEdges]);

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-gray-800">Visual Transaction Tracking</h3>
        <div className="flex gap-4 text-sm font-bold">
          <span className="flex items-center gap-2"><div className="w-3 h-3 bg-[#0ea5a4] rounded-full"></div> Normal Flow</span>
          <span className="flex items-center gap-2"><div className="w-3 h-3 bg-[#ff4d4f] rounded-full"></div> Suspicious/Circular Flow</span>
        </div>
      </div>
      
      {error && <div className="p-4 mb-4 bg-red-50 text-red-600 rounded-lg font-bold">{error}</div>}
      {loading && <div className="text-center py-10 font-bold text-gray-500 animate-pulse">Loading data...</div>}
      
      {!loading && !error && (
        <div className="h-[500px] border-2 border-gray-200 rounded-xl bg-gray-50">
          <ReactFlow nodes={memoNodes} edges={memoEdges} fitView attributionPosition="bottom-right">
            <Background color="#ccc" gap={16} />
            <Controls />
            <MiniMap nodeColor="#0ea5a4" />
          </ReactFlow>
        </div>
      )}
    </div>
  );
}