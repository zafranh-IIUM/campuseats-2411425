import { useState } from 'react'
import { useSubscription } from '../hooks/useSubscription.js'
import {
  subscribeToMenu,
  addMenuItem,
  setItemAvailable,
  deleteMenuItem,
  setDailySpecial,
} from '../services/vendors.js'

const EMPTY = { name: '', description: '', price: '', category: '', photoUrl: '' }

function toLocalDatetimeValue(timestamp) {
  let d
  if (timestamp?.toDate) {
    d = timestamp.toDate()
  } else {
    d = new Date()
    d.setHours(22, 0, 0, 0)
  }
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function DailySpecialForm({ vendorId, menu, currentSpecial }) {
  const [selectedId, setSelectedId] = useState(currentSpecial?.id ?? '')
  const [endsAt, setEndsAt] = useState(() => toLocalDatetimeValue(currentSpecial?.specialEndsAt))
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  async function handleSaveSpecial(e) {
    e.preventDefault()
    setError('')
    setStatus('')
    const parsedDate = endsAt ? new Date(endsAt) : null
    if (selectedId && (!parsedDate || Number.isNaN(parsedDate.getTime()))) {
      setError('Choose a valid special end date and time.')
      return
    }
    try {
      await setDailySpecial(vendorId, menu, selectedId || null, parsedDate)
      setStatus(selectedId ? 'Daily special updated.' : 'Daily special cleared.')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form className="card form special-manager" onSubmit={handleSaveSpecial}>
      <h3>Today&apos;s Daily Special</h3>
      <label htmlFor="special-item">Featured menu item</label>
      <select
        id="special-item"
        value={selectedId}
        onChange={(e) => setSelectedId(e.target.value)}
      >
        <option value="">None (no active special)</option>
        {menu.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name} — RM {Number(item.price).toFixed(2)}
          </option>
        ))}
      </select>
      <label htmlFor="special-ends-at">Special ends at</label>
      <input
        id="special-ends-at"
        type="datetime-local"
        value={endsAt}
        onChange={(e) => setEndsAt(e.target.value)}
        disabled={!selectedId}
      />
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      {status && (
        <p className="muted" role="status">
          {status}
        </p>
      )}
      <button type="submit" className="btn">
        Save daily special
      </button>
    </form>
  )
}

function MenuManager({ vendorId }) {
  const { data: menu } = useSubscription(subscribeToMenu, [vendorId], [])
  const [values, setValues] = useState(EMPTY)
  const [error, setError] = useState('')

  const handleChange = (e) =>
    setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }))

  async function handleAdd(e) {
    e.preventDefault()
    const price = Number(values.price)
    if (!values.name.trim() || !(price > 0)) {
      return setError('Name and a price above 0 are required.')
    }
    setError('')
    try {
      await addMenuItem(vendorId, { ...values, name: values.name.trim(), price })
      setValues(EMPTY)
    } catch (err) {
      setError(err.message)
    }
  }

  const currentSpecial = menu.find((item) => item.special)
  const specialKey = `${currentSpecial?.id ?? 'none'}-${currentSpecial?.specialEndsAt?.toMillis?.() ?? 'default'}`

  return (
    <div className="dash-grid">
      <div className="dash-column">
        <div className="card dash-card">
          <h3>Menu ({menu.length})</h3>
          {menu.length === 0 ? (
            <p className="muted" style={{ marginTop: '0.5rem' }}>
              No menu items yet.
            </p>
          ) : (
            <ul className="cart-list">
              {menu.map((item) => (
                <li key={item.id} className="cart-line menu-manager-line">
                  <div>
                    <p className="cart-name">
                      {item.name} · RM {Number(item.price).toFixed(2)}
                    </p>
                    {item.special && (
                      <span className="special-tag" style={{ display: 'inline-block', marginTop: '0.25rem' }}>
                        ⭐ Daily special
                        {item.specialEndsAt?.toDate
                          ? ` until ${item.specialEndsAt.toDate().toLocaleString('en-MY')}`
                          : ''}
                      </span>
                    )}
                  </div>
                  <label>
                    <input
                      type="checkbox"
                      checked={item.available}
                      onChange={(e) =>
                        setItemAvailable(vendorId, item.id, e.target.checked)
                      }
                    />{' '}
                    Available
                  </label>
                  <button
                    type="button"
                    className="link danger"
                    onClick={() => deleteMenuItem(vendorId, item.id)}
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <DailySpecialForm
          key={specialKey}
          vendorId={vendorId}
          menu={menu}
          currentSpecial={currentSpecial}
        />
      </div>

      <form className="card form" onSubmit={handleAdd}>
        <h3>Add an item</h3>
        {['name', 'description', 'price', 'category', 'photoUrl'].map((f) => (
          <input
            key={f}
            name={f}
            placeholder={f === 'photoUrl' ? 'Photo link (optional)' : f}
            type={f === 'price' ? 'number' : 'text'}
            step={f === 'price' ? '0.01' : undefined}
            value={values[f]}
            onChange={handleChange}
          />
        ))}
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn">
          Add item
        </button>
      </form>
    </div>
  )
}

export default MenuManager
