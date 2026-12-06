import { useSubscription } from '../hooks/useSubscription.js'
import { subscribeToVendorOrders, updateOrderStatus, STATUSES } from '../services/orders.js'

function VendorOrders({ ownerUid }) {
  const { data: orders } = useSubscription(subscribeToVendorOrders, [ownerUid], [])
  const active = orders.filter((o) => o.status !== 'Collected')

  return (
    <div className="card dash-card">
      <h3>Incoming orders ({active.length})</h3>
      {active.length === 0 ? (
        <p className="muted" style={{ marginTop: '0.5rem' }}>
          No active orders right now.
        </p>
      ) : (
        <ul className="cart-list">
          {active.map((order) => {
            const next = STATUSES[STATUSES.indexOf(order.status) + 1]
            return (
              <li key={order.id} className="cart-line vendor-order-line">
                <div>
                  <p className="cart-name">
                    {order.studentName} · {order.pickupTime}
                  </p>
                  <p className="muted">
                    {order.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
                  </p>
                </div>
                <p className="tag">{order.status}</p>
                {next && (
                  <button
                    type="button"
                    className="btn btn-small"
                    onClick={() => updateOrderStatus(order.id, next)}
                  >
                    Mark {next}
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default VendorOrders
