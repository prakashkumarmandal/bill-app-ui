import React, { useState } from 'react';
import './InvoiceForm.css';

const InvoiceForm = () => {
  const [billing, setBilling] = useState({ name: '', address: '', contactInfo: '', gstin: '' });
  const [shipping, setShipping] = useState({ name: '', address: '', contactInfo: '', gstin: '' });
  const [sameAsBilling, setSameAsBilling] = useState(false);
  const [products, setProducts] = useState([
    { slno: 1, pname: '', quantity: '', unit: 'kg', rate: '', hsn: '' }
  ]);
  const [successMessage, setSuccessMessage] = useState('');

  const handleBillingChange = (e) => {
    const updated = { ...billing, [e.target.name]: e.target.value };
    setBilling(updated);
    if (sameAsBilling) setShipping(updated);
  };

  const handleShippingChange = (e) => {
    setShipping({ ...shipping, [e.target.name]: e.target.value });
  };

  const handleProductChange = (index, e) => {
    const updated = [...products];
    updated[index][e.target.name] = e.target.value;
    setProducts(updated);
  };

  const addProduct = () => {
    setProducts([
      ...products,
      { slno: products.length + 1, pname: '', quantity: '', unit: 'kg', rate: '', hsn: '' }
    ]);
  };

  const removeProduct = (index) => {
    const updated = products.filter((_, i) => i !== index);
    setProducts(updated.map((p, i) => ({ ...p, slno: i + 1 })));
  };

  const handleCheckboxChange = (e) => {
    const checked = e.target.checked;
    setSameAsBilling(checked);
    if (checked) {
      setShipping({ ...billing });
    } else {
      setShipping({ name: '', address: '', contactInfo: '', gstin: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      billingInf: billing,
      shippingInfo: shipping,
      products
    };

    try {
      const response = await fetch('http://localhost:8080/amit/getpdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await response.text();
    setSuccessMessage('✅ Invoice submitted successfully!');

    // Reset all fields
    setBilling({ name: '', address: '', contactInfo: '', gstin: '' });
    setShipping({ name: '', address: '', contactInfo: '', gstin: '' });
    setSameAsBilling(false);
    setProducts([{ slno: 1, pname: '', quantity: '', unit: 'kg', rate: '', hsn: '' }]);
    alert('✅ Invoice submitted successfully!');
  
    } catch (error) {
      console.error(error);
      setSuccessMessage('❌ Failed to submit invoice.');
    }
  };

  const totalAmount = products.reduce((sum, item) => {
    const qty = parseFloat(item.quantity) || 0;
    const rate = parseFloat(item.rate) || 0;
    return sum + qty * rate;
  }, 0);

  const gstAmount = totalAmount * 0.18;
  const totalPayable = totalAmount + gstAmount;

  return (
    <div className="container mt-4">
      <h2 className="text-center mb-4">🧾 Invoice Form</h2>

      {successMessage && (
        <div
          className={`alert ${successMessage.includes('✅') ? 'alert-success' : 'alert-danger'} alert-dismissible fade show`}
          role="alert"
        >
          {successMessage}
          <button
            type="button"
            className="btn-close"
            data-bs-dismiss="alert"
            aria-label="Close"
            onClick={() => setSuccessMessage('')}
          ></button>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="row mb-3">
          <div className="col-md-6">
            <h5>Billing Info</h5>
            {['name', 'address', 'contactInfo', 'gstin'].map((field) => (
              <div className="mb-2" key={field}>
                <input
                  type="text"
                  className="form-control"
                  name={field}
                  placeholder={`Billing ${field}`}
                  value={billing[field]}
                  onChange={handleBillingChange}
                  required
                />
              </div>
            ))}
          </div>

          <div className="col-md-6">
            <h5>Shipping Info</h5>
            <div className="form-check mb-2">
              <input
                className="form-check-input"
                type="checkbox"
                id="sameAsBilling"
                checked={sameAsBilling}
                onChange={handleCheckboxChange}
              />
              <label className="form-check-label" htmlFor="sameAsBilling">
                Same as Billing Address
              </label>
            </div>
            {['name', 'address', 'contactInfo', 'gstin'].map((field) => (
              <div className="mb-2" key={field}>
                <input
                  type="text"
                  className="form-control"
                  name={field}
                  placeholder={`Shipping ${field}`}
                  value={shipping[field]}
                  onChange={handleShippingChange}
                  required
                  disabled={sameAsBilling}
                />
              </div>
            ))}
          </div>
        </div>

        <h5>Products</h5>
        {products.map((product, index) => (
          <div className="row mb-3 align-items-end" key={index}>
            <div className="col-md-2">
              <input
                type="text"
                className="form-control"
                name="pname"
                placeholder={`Product Name (${index + 1})`}
                value={product.pname}
                onChange={(e) => handleProductChange(index, e)}
                required
              />
            </div>
            <div className="col-md-2">
              <input
                type="number"
                className="form-control"
                name="quantity"
                placeholder="Quantity"
                value={product.quantity}
                onChange={(e) => handleProductChange(index, e)}
                required
              />
            </div>
            <div className="col-md-2">
              <select
                className="form-select"
                name="unit"
                value={product.unit}
                onChange={(e) => handleProductChange(index, e)}
                required
              >
                <option value="kg">kg</option>
                <option value="pieces">pieces</option>
              </select>
            </div>
            <div className="col-md-2">
              <input
                type="number"
                step="0.01"
                className="form-control"
                name="rate"
                placeholder="Rate (₹)"
                value={product.rate}
                onChange={(e) => handleProductChange(index, e)}
                required
              />
            </div>
            <div className="col-md-2">
              <input
                type="text"
                className="form-control"
                name="hsn"
                placeholder="HSN Code"
                value={product.hsn}
                onChange={(e) => handleProductChange(index, e)}
                required
              />
            </div>
            <div className="col-md-2">
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => removeProduct(index)}
                disabled={products.length === 1}
              >
                ❌ Remove
              </button>
            </div>
          </div>
        ))}

        <button type="button" className="btn btn-outline-primary mb-3" onClick={addProduct}>
          ➕ Add Product
        </button>

        <div className="row mb-3">
          <div className="col-md-4">
            <label className="form-label fw-bold">Total Amount (₹)</label>
            <input
              type="text"
              className="form-control"
              value={totalAmount.toFixed(2)}
              readOnly
            />
          </div>
          <div className="col-md-4">
            <label className="form-label fw-bold">GST (18%) Amount (₹)</label>
            <input
              type="text"
              className="form-control"
              value={gstAmount.toFixed(2)}
              readOnly
            />
          </div>
          <div className="col-md-4">
            <label className="form-label fw-bold">Total Payable Amount (₹)</label>
            <input
              type="text"
              className="form-control"
              value={totalPayable.toFixed(2)}
              readOnly
            />
          </div>
        </div>

        <button type="submit" className="btn btn-success">📤 Submit Invoice</button>
      </form>
    </div>
  );
};

export default InvoiceForm;