import { useState } from 'react'
import { Card, Empty, Badge, MiniForm, SearchBar, ConfirmDelete, Stat } from '../components/ui.jsx'
import { clean, nextId, today, sectionName, userById, visibleStudents, studentsOf, money } from '../lib/util.js'
import { invoiceTotals, collectionRate, fmt, arNum } from '../lib/calc.js'

const STATUS_TONE = { مدفوعة: 'green', جزئية: 'amber', 'غير مدفوعة': 'red' }

export default function Fees({ db, user, update, notify }) {
  const isPrincipal = user.role === 'principal'
  const mine = visibleStudents(db, user)
  const [q, setQ] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [receipt, setReceipt] = useState(null) // payment id

  const invoices = db.invoices
    .filter(inv => isPrincipal || mine.some(s => s.id === inv.studentId))
    .map(inv => ({ inv, totals: invoiceTotals(db, inv), student: userById(db, inv.studentId) }))
    .filter(x => !statusFilter || x.totals.status === statusFilter)
    .filter(x => (x.student?.name || '').includes(q) || x.inv.title.includes(q))
    .sort((a, b) => String(b.inv.date).localeCompare(String(a.inv.date)))

  const totalInvoiced = invoices.reduce((s, x) => s + x.totals.net, 0)
  const totalPaid = invoices.reduce((s, x) => s + x.totals.paid, 0)
  const totalRemaining = invoices.reduce((s, x) => s + x.totals.remaining, 0)
  const rate = collectionRate(db)

  const addFeeItem = v => {
    if (!clean(v.name) || !(+v.amount > 0)) return 'اكتب بند الرسوم ومبلغاً موجباً.'
    update(d => d.feeItems.push({ id: nextId(d.feeItems), name: clean(v.name, 60), amount: +v.amount, gradeId: v.gradeId ? +v.gradeId : null }))
    notify('أُضيف بند الرسوم.'); return ''
  }
  const issueInvoices = v => {
    const item = db.feeItems.find(f => f.id === +v.feeItemId)
    if (!item) return 'اختر بند الرسوم.'
    const targets = v.sectionId
      ? studentsOf(db).filter(s => s.sectionId === +v.sectionId)
      : studentsOf(db).filter(s => s.id === +v.studentId)
    if (!targets.length) return 'اختر شعبة كاملة أو طالباً واحداً.'
    const discount = Math.max(0, +v.discount || 0)
    update(d => {
      targets.forEach(st => {
        d.invoices.push({
          id: nextId(d.invoices), studentId: st.id, feeItemId: item.id, title: item.name,
          amount: item.amount, discount, date: today(), dueDate: v.dueDate || today(),
        })
      })
    })
    notify(`أُصدرت ${targets.length} فاتورة «${item.name}».`); return ''
  }
  const addPayment = (inv, amount, method) => {
    const totals = invoiceTotals(db, inv)
    const amt = +amount
    if (!(amt > 0)) return notify('أدخل مبلغ دفعة موجباً.', true)
    if (amt > totals.remaining) return notify(`المبلغ أكبر من المتبقي (${money(totals.remaining)}).`, true)
    const paymentId = nextId(db.payments)
    const receiptNo = `R-${String(db.payments.length + 1).padStart(4, '0')}`
    update(d => {
      d.payments.push({
        id: paymentId, invoiceId: inv.id, amount: amt, date: today(),
        method: method || 'نقداً', receiptNo,
      })
    })
    notify('سُجّلت الدفعة وصدر إيصالها.')
    setReceipt(paymentId)
  }

  const receiptPayment = db.payments.find(p => p.id === receipt)
  const receiptInvoice = receiptPayment && db.invoices.find(i => i.id === receiptPayment.invoiceId)

  return (
    <div>
      <h2 className="page-title">💳 الرسوم والفواتير</h2>
      <p className="page-sub">بنود رسوم، وفواتير لشعبة كاملة أو لطالب، ودفعات وإيصالات قابلة للطباعة، ونسبة تحصيل محسوبة.</p>

      <div className="stat-grid">
        <Stat icon="🧾" value={money(totalInvoiced)} label="إجمالي الفواتير المعروضة" />
        <Stat icon="✅" value={money(totalPaid)} label="المحصّل" />
        <Stat icon="⏳" value={money(totalRemaining)} label="مستحقات غير مدفوعة" />
        <Stat icon="📈" value={rate === null ? '—' : `${arNum(fmt(rate))}٪`} label="نسبة تحصيل المدرسة" />
      </div>
      {rate !== null && (
        <Card>
          <div className="progress"><span style={{ width: `${rate}%` }} /></div>
          <p className="small muted">نسبة التحصيل الكلية: {fmt(rate)}٪ من صافي الفواتير بعد الخصومات.</p>
        </Card>
      )}

      {receiptPayment && receiptInvoice && (
        <Card className="print-sheet" title="🧾 إيصال دفع">
          <p>رقم الإيصال: <strong dir="ltr">{receiptPayment.receiptNo}</strong> • التاريخ: {receiptPayment.date}</p>
          <p>استلمنا من الطالب: <strong>{userById(db, receiptInvoice.studentId)?.name}</strong>
            {' '}({sectionName(db, userById(db, receiptInvoice.studentId)?.sectionId)})</p>
          <p>عن فاتورة: {receiptInvoice.title} • المبلغ المدفوع: <strong>{money(receiptPayment.amount)}</strong>
            {' '}• طريقة الدفع: {receiptPayment.method}</p>
          <p>المتبقي على الفاتورة: <strong>{money(invoiceTotals(db, receiptInvoice).remaining)}</strong></p>
          <p className="small muted">{db.school.name} — {db.school.term}</p>
          <div className="row-actions no-print">
            <button className="btn primary small" onClick={() => window.print()}>🖨️ طباعة الإيصال</button>
            <button className="btn ghost small" onClick={() => setReceipt(null)}>إغلاق</button>
          </div>
        </Card>
      )}

      {isPrincipal && (
        <div className="grid-2">
          <Card title="بنود الرسوم">
            {db.feeItems.map(f => (
              <div key={f.id} className="ann-item">
                <strong>{f.name}</strong> — {money(f.amount)}
                {f.gradeId ? <span className="small muted"> • لصف {db.gradeLevels.find(g => g.id === f.gradeId)?.name}</span> : null}
                <div className="row-actions">
                  <ConfirmDelete onDelete={() => update(d => { d.feeItems = d.feeItems.filter(x => x.id !== f.id) })} />
                </div>
              </div>
            ))}
            {!db.feeItems.length && <Empty />}
            <MiniForm submitLabel="إضافة بند" onSubmit={addFeeItem} fields={[
              { name: 'name', label: 'اسم البند', required: true, placeholder: 'مثال: قسط الفصل الأول' },
              { name: 'amount', label: 'المبلغ ($)', type: 'number', min: 1, required: true },
              { name: 'gradeId', label: 'لصف محدد (اختياري)', type: 'select', placeholder: '— كل الصفوف —', options: db.gradeLevels.map(g => ({ value: g.id, label: g.name })) },
            ]} />
          </Card>

          <Card title="إصدار فواتير">
            <MiniForm submitLabel="إصدار الفواتير" onSubmit={issueInvoices} fields={[
              { name: 'feeItemId', label: 'بند الرسوم', type: 'select', placeholder: 'اختر البند', required: true, options: db.feeItems.map(f => ({ value: f.id, label: `${f.name} — ${money(f.amount)}` })) },
              { name: 'sectionId', label: 'لشعبة كاملة', type: 'select', placeholder: '— أو اختر طالباً —', options: db.sections.map(s => ({ value: s.id, label: sectionName(db, s.id) })) },
              { name: 'studentId', label: 'أو لطالب واحد', type: 'select', placeholder: '— اختر طالباً —', options: studentsOf(db).map(s => ({ value: s.id, label: `${s.name} (${sectionName(db, s.sectionId)})` })) },
              { name: 'discount', label: 'خصم لكل فاتورة ($)', type: 'number', min: 0, default: 0 },
              { name: 'dueDate', label: 'تاريخ الاستحقاق', type: 'date', default: today() },
            ]} />
          </Card>
        </div>
      )}

      <Card title={isPrincipal ? 'كل الفواتير' : 'فواتيري'}>
        <div className="search-bar">
          <SearchBar value={q} onChange={setQ} placeholder="ابحث باسم الطالب أو الفاتورة" />
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">كل الحالات</option>
            <option value="مدفوعة">مدفوعة</option>
            <option value="جزئية">جزئية</option>
            <option value="غير مدفوعة">غير مدفوعة</option>
          </select>
        </div>
        {invoices.length ? (
          <div className="table-wrap"><table>
            <thead><tr><th>الطالب</th><th>الفاتورة</th><th>الصافي</th><th>المدفوع</th><th>المتبقي</th><th>الحالة</th><th>الاستحقاق</th>{isPrincipal && <th>دفعة جديدة</th>}</tr></thead>
            <tbody>
              {invoices.map(({ inv, totals, student }) => (
                <tr key={inv.id}>
                  <td>{student?.avatar} {student?.name}<div className="small muted">{sectionName(db, student?.sectionId)}</div></td>
                  <td>{inv.title}{inv.discount ? <div className="small muted">خصم {money(inv.discount)}</div> : null}</td>
                  <td>{money(totals.net)}</td>
                  <td>{money(totals.paid)}</td>
                  <td><strong>{money(totals.remaining)}</strong></td>
                  <td><Badge tone={STATUS_TONE[totals.status]}>{totals.status}</Badge></td>
                  <td>{inv.dueDate}</td>
                  {isPrincipal && (
                    <td>
                      {totals.remaining > 0 ? (
                        <form className="row-actions" onSubmit={e => {
                          e.preventDefault()
                          const fd = new FormData(e.target)
                          addPayment(inv, fd.get('amount'), fd.get('method'))
                          e.target.reset()
                        }}>
                          <input name="amount" type="number" min="1" placeholder="المبلغ" required style={{ width: 90 }} />
                          <select name="method">
                            <option>نقداً</option><option>حوالة</option><option>بطاقة</option>
                          </select>
                          <button className="btn primary small" type="submit">تسجيل</button>
                        </form>
                      ) : <span className="muted small">مكتملة</span>}
                      <div className="row-actions">
                        {db.payments.filter(p => p.invoiceId === inv.id).map(p => (
                          <button key={p.id} className="btn small ghost" onClick={() => setReceipt(p.id)}>
                            إيصال {p.receiptNo}
                          </button>
                        ))}
                        <ConfirmDelete label="حذف الفاتورة" onDelete={() => update(d => {
                          d.invoices = d.invoices.filter(x => x.id !== inv.id)
                          d.payments = d.payments.filter(x => x.invoiceId !== inv.id)
                        })} />
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table></div>
        ) : <Empty text="لا فواتير مطابقة." />}
      </Card>
    </div>
  )
}
