import React, { useEffect, useState, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ReactFlow, { Background, Controls, MiniMap } from 'reactflow'
import 'reactflow/dist/style.css'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export default function Adminpanal() {
  const navigate = useNavigate()
  const [tab, setTab] = useState('fundflow')
  
  // States
  const [fundflow, setFundflow] = useState(null)
  const [graphNodes, setGraphNodes] = useState([])
  const [graphEdges, setGraphEdges] = useState([])
  const [attack, setAttack] = useState(null)
  const [loans, setLoans] = useState([])
  const [complaints, setComplaints] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Token retrieval with the safety quote fix
  const adminToken = localStorage.getItem('admin_token')?.replace(/"/g, '')
  
  useEffect(() => {
    if (!adminToken) navigate('/verify')
  }, [adminToken, navigate])

  const fetchFundflowGraph = useCallback(async () => {
    setLoading(true)
    try {
      setError('')
      const res = await fetch(`${API_BASE}/api/admin/fund-flow/graph`, { 
        headers: { Authorization: `Bearer ${adminToken}` } 
      })
      if (!res.ok) throw new Error('Failed to load graph')
      const d = await res.json()

      const nodes = d.graph.nodes.map((n, idx) => ({
        id: n.id,
        data: { label: `${n.label}\n₹${String(n.balance)}` },
        position: { x: (idx % 4) * 250, y: Math.floor(idx / 4) * 150 }, 
        style: { width: 160, height: 60, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', border: '2px solid #0ea5a4', fontWeight: 'bold' }
      }))

      const circularPairs = new Set()
      ;(d.circular_transactions || []).forEach(ct => {
        circularPairs.add(`${ct.account1}::${ct.account2}`)
        circularPairs.add(`${ct.account2}::${ct.account1}`)
      })

      const edges = d.graph.edges.map((e, i) => ({
        id: `e${i}`,
        source: e.from,
        target: e.to,
        label: `₹${String(e.amount)}`,
        animated: true,
        style: { stroke: circularPairs.has(`${e.from}::${e.to}`) ? '#ff4d4f' : '#0ea5a4', strokeWidth: 2 },
        markerEnd: { type: 'arrowclosed', color: circularPairs.has(`${e.from}::${e.to}`) ? '#ff4d4f' : '#0ea5a4' }
      }))

      setGraphNodes(nodes)
      setGraphEdges(edges)
      setFundflow(d)
    } catch (e) { 
      console.error(e)
      setError('Failed to load Fund Flow graph.') 
    }
    setLoading(false)
  }, [API_BASE, adminToken])

  const fetchAttack = async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/admin/attack-prediction`, { headers: { Authorization: `Bearer ${adminToken}` } })
      if (!res.ok) throw new Error('Failed')
      const d = await res.json()
      setAttack(d)
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  const fetchLoans = async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/admin/loans`, { headers: { Authorization: `Bearer ${adminToken}` } })
      if (!res.ok) throw new Error('Failed')
      const d = await res.json()
      setLoans(d.loans || [])
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  const fetchComplaints = async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/admin/complaints`, { headers: { Authorization: `Bearer ${adminToken}` } })
      if (!res.ok) throw new Error('Failed')
      const d = await res.json()
      setComplaints(d.complaints || [])
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  useEffect(() => {
    if (tab === 'fundflow') fetchFundflowGraph()
    if (tab === 'threat') fetchAttack()
    if (tab === 'loans') fetchLoans()
    if (tab === 'complaints') fetchComplaints()
  }, [tab, fetchFundflowGraph])

  const memoNodes = useMemo(() => graphNodes, [graphNodes])
  const memoEdges = useMemo(() => graphEdges, [graphEdges])

  return (
    <div className="min-h-screen bg-gray-100 p-6 font-sans">
      <div className="max-w-7xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
        
        {/* Header */}
        <div className="bg-gray-900 text-white p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold">UnionTrust Security Center (Admin)</h2>
          <button onClick={() => { localStorage.removeItem('admin_token'); navigate('/verify') }} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold transition">
            Logout
          </button>
        </div>

        {/* Tabs */}
        <div className="flex bg-gray-50 border-b border-gray-200">
          {['fundflow', 'threat', 'loans', 'complaints'].map((t) => (
            <button 
              key={t}
              onClick={() => setTab(t)} 
              className={`flex-1 py-4 font-bold text-center transition ${tab === t ? 'bg-white text-blue-600 border-b-4 border-blue-600' : 'text-gray-500 hover:bg-gray-100'}`}
            >
              {t === 'fundflow' ? 'Fund Flow Graph' : t === 'threat' ? 'Threat Detection' : t === 'loans' ? 'All Loans' : 'Complaints'}
            </button>
          ))}
        </div>

        <div className="p-6">
          {loading && <div className="text-center py-10 font-bold text-gray-500 animate-pulse">Loading data...</div>}
          {error && <div className="p-4 mb-4 bg-red-50 text-red-600 rounded-lg font-bold">{error}</div>}

          {/* FUND FLOW TAB */}
          {tab === 'fundflow' && !loading && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-gray-800">Visual Transaction Tracking</h3>
                <div className="flex gap-4 text-sm font-bold">
                  <span className="flex items-center gap-2"><div className="w-3 h-3 bg-[#0ea5a4] rounded-full"></div> Normal Flow</span>
                  <span className="flex items-center gap-2"><div className="w-3 h-3 bg-[#ff4d4f] rounded-full"></div> Suspicious/Circular Flow</span>
                </div>
              </div>
              
              {/* THE REAL REACT FLOW GRAPH */}
              <div className="h-[500px] border-2 border-gray-200 rounded-xl bg-gray-50">
                <ReactFlow nodes={memoNodes} edges={memoEdges} fitView attributionPosition="bottom-right">
                  <Background color="#ccc" gap={16} />
                  <Controls />
                  <MiniMap nodeColor="#0ea5a4" />
                </ReactFlow>
              </div>
            </div>
          )}

          {/* THREAT DETECTION TAB */}
          {tab === 'threat' && !loading && (
            <div>
              <h3 className="font-bold mb-4 text-gray-800">High-Risk Accounts</h3>
              <div className="grid gap-4">
                {attack?.risk_report?.length ? attack.risk_report.map(r => (
                  <div key={r.account_number} className={`p-4 border-l-4 rounded-lg bg-white shadow-sm ${r.risk_level === 'high' ? 'border-red-600' : 'border-yellow-400'}`}>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-bold text-lg">{r.account_number}</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${r.risk_level === 'high' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        {r.risk_level.toUpperCase()} RISK (Score: {r.risk_score})
                      </span>
                    </div>
                    <div className="text-sm text-gray-600"><strong>Flags:</strong> {r.recent_events?.map(e=>e.event_type).join(', ') || 'Failed login attempts'}</div>
                  </div>
                )) : <div className="p-4 bg-green-50 text-green-700 rounded-lg">No suspicious accounts found. System is secure.</div>}
              </div>
            </div>
          )}

          {/* LOANS TAB */}
          {tab === 'loans' && !loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {loans.length ? loans.map(l => (
                <div key={l.id} className="p-4 border rounded-xl bg-white shadow-sm">
                  <div className="text-xs font-bold text-blue-600 uppercase mb-1">{l.loan_type} LOAN</div>
                  <div className="font-black text-2xl text-gray-800 mb-2">₹{String(l.amount)}</div>
                  <div className="text-sm text-gray-600">A/C: {l.account_number}</div>
                  <div className="mt-3 inline-block px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-bold rounded">STATUS: {l.status}</div>
                </div>
              )) : <div className="col-span-2 text-center py-10 text-gray-500">No loan applications found.</div>}
            </div>
          )}

          {/* COMPLAINTS TAB */}
          {tab === 'complaints' && !loading && (
            <div className="grid gap-4">
              {complaints.length ? complaints.map(c => (
                <div key={c.id} className="p-4 border rounded-xl bg-white shadow-sm flex flex-col">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-gray-800">{c.ticket_number}</span>
                    <span className="text-xs font-bold bg-gray-200 text-gray-700 px-2 py-1 rounded uppercase">{c.category}</span>
                  </div>
                  <p className="text-gray-600 text-sm">{c.description}</p>
                  <div className="mt-2 text-xs text-gray-400">From A/C: {c.account_number}</div>
                </div>
              )) : <div className="text-center py-10 text-gray-500">No active complaints.</div>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}