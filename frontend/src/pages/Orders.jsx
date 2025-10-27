import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '../App';
import { Plus, Search, Eye, Trash2, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../components/ui/alert-dialog';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [deleteOrder, setDeleteOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const [orderForm, setOrderForm] = useState({
    customer_id: '',
    payment_method: '',
    notes: '',
    items: [],
  });

  const [currentItem, setCurrentItem] = useState({
    product_id: '',
    quantity: 1,
  });

  useEffect(() => {
    fetchOrders();
    fetchCustomers();
    fetchProducts();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await axios.get(`${API}/orders`);
      setOrders(response.data);
    } catch (error) {
      toast.error('Failed to load orders');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const response = await axios.get(`${API}/customers`);
      setCustomers(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await axios.get(`${API}/products`);
      setProducts(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleAddOrder = () => {
    setOrderForm({
      customer_id: '',
      payment_method: '',
      notes: '',
      items: [],
    });
    setCurrentItem({ product_id: '', quantity: 1 });
    setShowOrderModal(true);
  };

  const handleAddItem = () => {
    if (!currentItem.product_id) {
      toast.error('Please select a product');
      return;
    }

    const product = products.find((p) => p.id === currentItem.product_id);
    if (!product) return;

    const item = {
      product_id: product.id,
      product_name: product.name,
      quantity: currentItem.quantity,
      price: product.price,
      subtotal: product.price * currentItem.quantity,
    };

    setOrderForm({ ...orderForm, items: [...orderForm.items, item] });
    setCurrentItem({ product_id: '', quantity: 1 });
  };

  const handleRemoveItem = (index) => {
    const newItems = orderForm.items.filter((_, i) => i !== index);
    setOrderForm({ ...orderForm, items: newItems });
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (orderForm.items.length === 0) {
      toast.error('Please add at least one item');
      return;
    }

    try {
      await axios.post(`${API}/orders`, orderForm);
      toast.success('Order created successfully');
      setShowOrderModal(false);
      fetchOrders();
      fetchProducts();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create order');
    }
  };

  const handleViewOrder = (order) => {
    setSelectedOrder(order);
    setShowDetailsModal(true);
  };

  const handleUpdateStatus = async (orderId, field, value) => {
    try {
      await axios.put(`${API}/orders/${orderId}/status`, { [field]: value });
      toast.success('Order status updated');
      fetchOrders();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleDeleteOrder = async () => {
    try {
      await axios.delete(`${API}/orders/${deleteOrder.id}`);
      toast.success('Order deleted successfully');
      setDeleteOrder(null);
      fetchOrders();
    } catch (error) {
      toast.error('Failed to delete order');
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch = order.customer_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || order.order_status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen" data-testid="orders-loading">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="p-8" data-testid="orders-page">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-4xl font-bold text-slate-800">Orders</h1>
        <Button
          onClick={handleAddOrder}
          className="bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600"
          data-testid="add-order-btn"
        >
          <Plus size={20} className="mr-2" />
          New Order
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 mb-6">
        <div className="flex gap-4 flex-wrap">
          <div className="flex-1 min-w-[250px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
              <Input
                placeholder="Search by customer name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="search-orders-input"
              />
            </div>
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[200px]" data-testid="status-filter">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="processing">Processing</SelectItem>
              <SelectItem value="shipped">Shipped</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Orders Table */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-slate-100" data-testid="no-orders">
          <ShoppingCart className="mx-auto mb-4 text-slate-300" size={64} />
          <p className="text-slate-500 text-lg">No orders found</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Customer</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Items</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Total</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Payment</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Date</th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-slate-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50" data-testid={`order-row-${order.id}`}>
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-800">{order.customer_name}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{order.items.length} items</td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-teal-600">${order.total_amount.toFixed(2)}</p>
                    </td>
                    <td className="px-6 py-4">
                      <Select
                        value={order.payment_status}
                        onValueChange={(value) => handleUpdateStatus(order.id, 'payment_status', value)}
                      >
                        <SelectTrigger className="w-[120px]" data-testid={`payment-status-${order.id}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="paid">Paid</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="px-6 py-4">
                      <Select
                        value={order.order_status}
                        onValueChange={(value) => handleUpdateStatus(order.id, 'order_status', value)}
                      >
                        <SelectTrigger className="w-[130px]" data-testid={`order-status-${order.id}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="processing">Processing</SelectItem>
                          <SelectItem value="shipped">Shipped</SelectItem>
                          <SelectItem value="delivered">Delivered</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => handleViewOrder(order)}
                          className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                          data-testid={`view-order-${order.id}`}
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => setDeleteOrder(order)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          data-testid={`delete-order-${order.id}`}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Order Modal */}
      <Dialog open={showOrderModal} onOpenChange={setShowOrderModal}>
        <DialogContent className="max-w-3xl" data-testid="order-modal">
          <DialogHeader>
            <DialogTitle>Create New Order</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmitOrder}>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="customer">Customer *</Label>
                  <Select
                    value={orderForm.customer_id}
                    onValueChange={(value) => setOrderForm({ ...orderForm, customer_id: value })}
                    required
                  >
                    <SelectTrigger data-testid="order-customer-select">
                      <SelectValue placeholder="Select customer" />
                    </SelectTrigger>
                    <SelectContent>
                      {customers.map((customer) => (
                        <SelectItem key={customer.id} value={customer.id}>
                          {customer.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="payment_method">Payment Method</Label>
                  <Input
                    id="payment_method"
                    placeholder="e.g., Cash, Card, Transfer"
                    value={orderForm.payment_method}
                    onChange={(e) => setOrderForm({ ...orderForm, payment_method: e.target.value })}
                    data-testid="order-payment-method-input"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="notes">Notes</Label>
                <Input
                  id="notes"
                  placeholder="Order notes..."
                  value={orderForm.notes}
                  onChange={(e) => setOrderForm({ ...orderForm, notes: e.target.value })}
                  data-testid="order-notes-input"
                />
              </div>

              <div className="border-t pt-4">
                <Label className="mb-2 block">Add Items</Label>
                <div className="flex gap-2 mb-4">
                  <Select
                    value={currentItem.product_id}
                    onValueChange={(value) => setCurrentItem({ ...currentItem, product_id: value })}
                  >
                    <SelectTrigger className="flex-1" data-testid="order-product-select">
                      <SelectValue placeholder="Select product" />
                    </SelectTrigger>
                    <SelectContent>
                      {products.map((product) => (
                        <SelectItem key={product.id} value={product.id}>
                          {product.name} - ${product.price} (Stock: {product.stock_quantity})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    min="1"
                    placeholder="Qty"
                    value={currentItem.quantity}
                    onChange={(e) => setCurrentItem({ ...currentItem, quantity: parseInt(e.target.value) || 1 })}
                    className="w-24"
                    data-testid="order-quantity-input"
                  />
                  <Button type="button" onClick={handleAddItem} data-testid="add-item-btn">
                    Add
                  </Button>
                </div>

                {orderForm.items.length > 0 && (
                  <div className="space-y-2" data-testid="order-items-list">
                    {orderForm.items.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                        data-testid={`order-item-${index}`}
                      >
                        <div>
                          <p className="font-medium">{item.product_name}</p>
                          <p className="text-sm text-slate-600">
                            {item.quantity} x ${item.price.toFixed(2)} = ${item.subtotal.toFixed(2)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(index)}
                          className="text-red-600 hover:bg-red-50 p-2 rounded"
                          data-testid={`remove-item-${index}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                    <div className="pt-2 border-t">
                      <p className="text-right text-xl font-bold text-slate-800">
                        Total: ${orderForm.items.reduce((sum, item) => sum + item.subtotal, 0).toFixed(2)}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowOrderModal(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-gradient-to-r from-teal-500 to-cyan-500"
                data-testid="submit-order-btn"
              >
                Create Order
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Order Details Modal */}
      <Dialog open={showDetailsModal} onOpenChange={setShowDetailsModal}>
        <DialogContent className="max-w-2xl" data-testid="order-details-modal">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-slate-600">Customer</Label>
                  <p className="font-medium">{selectedOrder.customer_name}</p>
                </div>
                <div>
                  <Label className="text-slate-600">Order Date</Label>
                  <p className="font-medium">{new Date(selectedOrder.created_at).toLocaleString()}</p>
                </div>
                <div>
                  <Label className="text-slate-600">Payment Status</Label>
                  <p className="font-medium capitalize">{selectedOrder.payment_status}</p>
                </div>
                <div>
                  <Label className="text-slate-600">Order Status</Label>
                  <p className="font-medium capitalize">{selectedOrder.order_status}</p>
                </div>
                {selectedOrder.payment_method && (
                  <div>
                    <Label className="text-slate-600">Payment Method</Label>
                    <p className="font-medium">{selectedOrder.payment_method}</p>
                  </div>
                )}
              </div>

              {selectedOrder.notes && (
                <div>
                  <Label className="text-slate-600">Notes</Label>
                  <p className="text-sm">{selectedOrder.notes}</p>
                </div>
              )}

              <div className="border-t pt-4">
                <Label className="text-slate-600 mb-2 block">Order Items</Label>
                <div className="space-y-2">
                  {selectedOrder.items.map((item, index) => (
                    <div key={index} className="flex justify-between p-3 bg-slate-50 rounded-lg">
                      <div>
                        <p className="font-medium">{item.product_name}</p>
                        <p className="text-sm text-slate-600">
                          {item.quantity} x ${item.price.toFixed(2)}
                        </p>
                      </div>
                      <p className="font-bold">${item.subtotal.toFixed(2)}</p>
                    </div>
                  ))}
                  <div className="pt-2 border-t">
                    <p className="text-right text-2xl font-bold text-teal-600">
                      Total: ${selectedOrder.total_amount.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteOrder} onOpenChange={() => setDeleteOrder(null)}>
        <AlertDialogContent data-testid="delete-order-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this order. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteOrder}
              className="bg-red-600 hover:bg-red-700"
              data-testid="confirm-delete-order-btn"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Orders;
