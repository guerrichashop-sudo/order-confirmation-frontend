import React, { useEffect, useMemo, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend } from 'recharts'

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export default function Dashboard(){
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(API + '/api/orders')
      .then(r => r.json())
      .then(setOrders)
      .finally(() => setLoading(false))
  }, [])

  const kpis = useMemo(() => {
    const byStatus = {}
    const byAgent = {}
    const byDay = {}
    let revenue = 0
    for (const o of orders){
      byStatus[o.status] = (byStatus[o.status] || 0) + 1
      const agentName = o.assigned_agent?.name || 'غير معيّن'
      byAgent[agentName] = (byAgent[agentName] || 0) + 1
      const day = new Date(o.created_at || o.createdAt || Date.now()).toISOString().slice(0,10)
      byDay[day] = (byDay[day] || 0) + 1
      if (o.status === 'delivered' && o.price) revenue += Number(o.price) * (o.qty || 1)
    }
    return { byStatus, byAgent, byDay, revenue }
  }, [orders])

  const total = orders.length
  const confirmed = kpis.byStatus['confirmed'] || 0
  const delivered = kpis.byStatus['delivered'] || 0
  const canceled = kpis.byStatus['canceled'] || 0
  const noAnswer = kpis.byStatus['no_answer'] || 0
  const confirmRate = total ? Math.round((confirmed / total) * 100) : 0
  const deliveryRate = confirmed ? Math.round((delivered / confirmed) * 100) : 0

  const statusData = Object.entries(kpis.byStatus).map(([name, value]) => ({ name, value }))
  const agentData = Object.entries(kpis.byAgent).map(([name, value]) => ({ name, value }))
  const dayData = Object.entries(kpis.byDay).sort(([a],[b]) => a.localeCompare(b)).map(([date, value]) => ({ date, value }))

  return (
    <div className="grid" style={{gap:16}}>
      <div className="grid grid-4">
        <Card title="جميع الطلبيات" value={total} subtitle="منذ البداية" />
        <Card title="معدل التأكيد" value={confirmRate + '%'} subtitle={`${confirmed} مؤكد`} />
        <Card title="معدل التسليم" value={deliveryRate + '%'} subtitle={`${delivered} مسلّم`} />
        <Card title="الإيراد التقديري" value={kpis.revenue.toLocaleString('ar-DZ')} subtitle="مجموع المسلّم × السعر" />
      </div>

      <div className="grid" style={{gridTemplateColumns:'1.5fr 1fr', gap:16}}>
        <div className="card">
          <h3 className="title">تطور الطلبيات يوميًا</h3>
          {loading ? <p className="muted">جاري التحميل…</p> : (
            <div style={{height:300}}>
              <ResponsiveContainer>
                <LineChart data={dayData}>
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
        <div className="card">
          <h3 className="title">التوزيع حسب الحالة</h3>
          {loading ? <p className="muted">جاري التحميل…</p> : (
            <div style={{height:300}}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" outerRadius={100} label>
                    {statusData.map((entry, index) => <Cell key={`c-${index}`} />)}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <h3 className="title">عدد الطلبيات لكل عاملة</h3>
        {loading ? <p className="muted">جاري التحميل…</p> : (
          <div style={{height:320}}>
            <ResponsiveContainer>
              <BarChart data={agentData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="card">
        <h3 className="title">حالات بارزة</h3>
        <div style={{display:'flex', gap:12, flexWrap:'wrap'}}>
          <span className="badge">ملغاة: {canceled}</span>
          <span className="badge">لا يرد: {noAnswer}</span>
          <span className="badge">قيد التوصيل: {kpis.byStatus['out_for_delivery'] || 0}</span>
          <span className="badge">جديدة: {kpis.byStatus['new'] || 0}</span>
        </div>
      </div>
    </div>
  )
}

function Card({ title, value, subtitle }){
  return (
    <div className="card">
      <div className="muted" style={{fontSize:14}}>{title}</div>
      <div style={{fontSize:28, fontWeight:700, marginTop:6}}>{value}</div>
      {subtitle && <div className="muted" style={{marginTop:6}}>{subtitle}</div>}
    </div>
  )
}