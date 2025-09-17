import React, { useEffect, useState } from 'react'

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export default function Orders(){
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('')

  useEffect(() => {
    const url = new URL(API + '/api/orders')
    if (status) url.searchParams.set('status', status)
    fetch(url.toString())
      .then(r => r.json())
      .then(setOrders)
      .finally(() => setLoading(false))
  }, [status])

  return (
    <div className="grid" style={{gap:16}}>
      <div className="card">
        <div style={{display:'flex', gap:12, alignItems:'center'}}>
          <label>فلترة بالحالة:</label>
          <select value={status} onChange={e => setStatus(e.target.value)}>
            <option value="">الكل</option>
            <option value="new">جديد</option>
            <option value="in_progress">قيد التأكيد</option>
            <option value="confirmed">تم التأكيد</option>
            <option value="out_for_delivery">قيد التوصيل</option>
            <option value="delivered">تم التسليم</option>
            <option value="canceled">ملغاة</option>
            <option value="rejected">مرفوضة</option>
            <option value="no_answer">لا يرد</option>
          </select>
        </div>
      </div>

      <div>
        {loading ? <p className="muted">جاري التحميل…</p> : (
          <table>
            <thead>
              <tr>
                <th>#</th><th>العميل</th><th>الهاتف</th><th>المنتج</th><th>الكمية</th><th>السعر</th><th>الحالة</th><th>العاملة</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id}>
                  <td>{o.id}</td>
                  <td>{o.customer_name}</td>
                  <td>{o.phone}</td>
                  <td>{o.product}</td>
                  <td>{o.qty}</td>
                  <td>{o.price ?? '-'}</td>
                  <td>{o.status}</td>
                  <td>{o.assigned_agent?.name || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}