import React, { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [client, setClient] = useState({ name: "", email: "", card: "" });
  const [items, setItems] = useState([{ name: "", qty: 1, price: 0 }]);
  const [files, setFiles] = useState([]);
  const [previewIndex, setPreviewIndex] = useState(null);

  const handleClientChange = (e) => {
    setClient({ ...client, [e.target.name]: e.target.value });
  };

  const handleItemChange = (index, e) => {
    const newItems = [...items];
    newItems[index][e.target.name] = e.target.value;
    setItems(newItems);
  };

  const addItem = () => setItems([...items, { name: "", qty: 1, price: 0 }]);
  const removeItem = (index) => setItems(items.filter((_, i) => i !== index));

  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files).map((file) => ({
      file,
      preview: file.type.startsWith("image/")
        ? URL.createObjectURL(file)
        : null,
    }));
    setFiles([...files, ...newFiles]);
  };

  const clearFiles = () => {
    files.forEach((f) => f.preview && URL.revokeObjectURL(f.preview));
    setFiles([]);
  };

  const total = items.reduce((acc, item) => acc + item.qty * item.price, 0);

  // Keyboard navigation for lightbox
  useEffect(() => {
    const handleKey = (e) => {
      if (previewIndex === null) return;
      if (e.key === "Escape") setPreviewIndex(null);
      if (["ArrowRight", "d", "D"].includes(e.key))
        setPreviewIndex((i) => (i + 1) % files.length);
      if (["ArrowLeft", "a", "A"].includes(e.key))
        setPreviewIndex((i) => (i - 1 + files.length) % files.length);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [previewIndex, files.length]);

  const handleSend = async () => {
    const formData = new FormData();
    formData.append("clientName", client.name);
    formData.append("clientEmail", client.email);
    formData.append("invoiceTotal", total);
    files.forEach((f) => formData.append("files", f.file));

    try {
      const response = await fetch("http://localhost:4000/send-email", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to send email");

      alert("✅ Email sent successfully!");
    } catch (err) {
      console.error(err);
      alert("❌ Failed to send email. Check server and Gmail App Password.");
    }
  };

  return (
    <div className="container">
      <div className="app">
        {/* Left: Form */}
        <div className="form">
          <h1>Invoice Generator</h1>

          <h2>Client Info</h2>
          <input
            type="text"
            name="name"
            placeholder="Client Name"
            value={client.name}
            onChange={handleClientChange}
          />
          <input
            type="email"
            name="email"
            placeholder="Client Email"
            value={client.email}
            onChange={handleClientChange}
          />
          <input
            type="text"
            name="card"
            placeholder="Card Number"
            value={client.card}
            onChange={handleClientChange}
          />

          <h2>Upload Files</h2>
          <input type="file" multiple onChange={handleFileChange} />
          {files.length > 0 && (
            <div className="file-list">
              <div className="preview-grid">
                {files.map((f, i) =>
                  f.preview ? (
                    <div
                      key={i}
                      className="file-preview clickable"
                      onClick={() => setPreviewIndex(i)}
                    >
                      <img src={f.preview} alt={f.file.name} />
                      <p>{f.file.name}</p>
                    </div>
                  ) : (
                    <div key={i} className="file-preview">
                      <div className="file-icon">📄</div>
                      <p>{f.file.name}</p>
                    </div>
                  )
                )}
              </div>
              <button className="remove-btn" onClick={clearFiles}>
                Clear Files
              </button>
            </div>
          )}

          <h2>Items</h2>
          {items.map((item, index) => (
            <div key={index} className="item-row">
              <input
                type="text"
                name="name"
                placeholder="Item Name"
                value={item.name}
                onChange={(e) => handleItemChange(index, e)}
              />
              <input
                type="number"
                name="qty"
                placeholder="Qty"
                value={item.qty}
                onChange={(e) => handleItemChange(index, e)}
              />
              <input
                type="number"
                name="price"
                placeholder="Price"
                value={item.price}
                onChange={(e) => handleItemChange(index, e)}
              />
              <button className="remove-btn" onClick={() => removeItem(index)}>
                ✕
              </button>
            </div>
          ))}
          <button className="add-btn" onClick={addItem}>
            + Add Item
          </button>

          <button className="send-btn" onClick={handleSend}>
            ✉ Send Invoice Email
          </button>
        </div>

        {/* Right: Live Preview */}
        <div className="preview">
          <h2>Invoice Preview</h2>
          <p>
            <strong>Client:</strong> {client.name || "—"}
          </p>
          <p>
            <strong>Email:</strong> {client.email || "—"}
          </p>
          <p>
            <strong>Card:</strong> {client.card || "—"}
          </p>

          {files.length > 0 && (
            <>
              <h3>Uploaded Files</h3>
              <div className="preview-grid">
                {files.map((f, i) =>
                  f.preview ? (
                    <img
                      key={i}
                      src={f.preview}
                      alt={f.file.name}
                      className="thumbnail clickable"
                      onClick={() => setPreviewIndex(i)}
                    />
                  ) : (
                    <p key={i}>📄 {f.file.name}</p>
                  )
                )}
              </div>
            </>
          )}

          <h3>Items</h3>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr key={idx}>
                  <td>{item.name || "—"}</td>
                  <td>{item.qty}</td>
                  <td>${item.price}</td>
                  <td>${item.qty * item.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h3 className="total">Total: ${total}</h3>
        </div>
      </div>

      {/* Lightbox */}
      {previewIndex !== null && files[previewIndex] && (
        <div className="lightbox" onClick={() => setPreviewIndex(null)}>
          <div
            className="lightbox-content"
            onClick={(e) => e.stopPropagation()}
          >
            <img src={files[previewIndex].preview} alt="Preview" />
            <button className="close-btn" onClick={() => setPreviewIndex(null)}>
              ✕
            </button>
            <button
              className="nav-btn left"
              onClick={() =>
                setPreviewIndex(
                  (previewIndex - 1 + files.length) % files.length
                )
              }
            >
              ←
            </button>
            <button
              className="nav-btn right"
              onClick={() => setPreviewIndex((previewIndex + 1) % files.length)}
            >
              →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
