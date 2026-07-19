import React, { useState, useMemo } from 'react';
import './index.css';

// --- DỮ LIỆU MẪU OFFLINE (MOCK DATA) ---
const INITIAL_EMPLOYEES = [
  { id: 1, name: 'Nguyễn Văn A', email: 'anguyen@example.com', age: 28, address: 'Hà Nội', department: 'IT' },
  { id: 2, name: 'Trần Thị B', email: 'btran@example.com', age: 32, address: 'Đà Nẵng', department: 'HR' },
  { id: 3, name: 'Lê Hoàng C', email: 'cle@example.com', age: 25, address: 'TP. Hồ Chí Minh', department: 'Marketing' },
  { id: 4, name: 'Phạm Minh D', email: 'dpham@example.com', age: 40, address: 'Cần Thơ', department: 'IT' },
  { id: 5, name: 'Hoàng Lan E', email: 'ehoang@example.com', age: 29, address: 'Hải Phòng', department: 'Marketing' }
];

export default function App() {
  // --- States ---
  const [employees, setEmployees] = useState(INITIAL_EMPLOYEES);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('All');
  const [sortConfig, setSortConfig] = useState({ key: 'id', direction: 'asc' });
  
  // State quản lý Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', age: '', address: '', department: 'IT' });
 
  // State Quản Lý Thông Báo (Toast)
  const [notification, setNotification] = useState({ message: '', type: 'success', isOpen: false });
 
  // Hàm hiển thị thông báo tự động ẩn sau 3 giây
  const showToast = (message, type = 'success') => {
    setNotification({ message, type, isOpen: true });
    setTimeout(() => {
      setNotification((prev) => ({ ...prev, isOpen: false }));
    }, 3000);
  };
 
  // --- Sắp xếp (Sort) ---
  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };
 
  // --- Xử lý Xóa nhân viên ---
  const handleDelete = (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa nhân viên này?')) {
      setEmployees(employees.filter(emp => emp.id !== id));
      showToast('Xóa nhân viên thành công! 🗑️', 'success');
    }
  };
 
  // --- Mở Modal ---
  const openModal = (employee = null) => {
    if (employee) {
      setEditingEmployee(employee);
      setFormData({ ...employee });
    } else {
      setEditingEmployee(null);
      setFormData({ name: '', email: '', age: '', address: '', department: 'IT' });
    }
    setIsModalOpen(true);
  };
 
  // --- Xử lý Thêm / Sửa nhân viên ---
  const handleSave = (e) => {
    e.preventDefault();
 
    // Validation
    if (!formData.name.trim()) {
      showToast('Tên không được để trống!', 'error');
      return;
    }
    if (formData.age < 18 || formData.age > 65) {
      showToast('Tuổi phải từ 18-65!', 'error');
      return;
    }
 
    const emailExists = employees.some(
      (emp) => emp.email.toLowerCase() === formData.email.toLowerCase() && (!editingEmployee || emp.id !== editingEmployee.id)
    );
 
    if (emailExists) {
      showToast('Email đã tồn tại trong hệ thống!', 'error');
      return;
    }
 
    if (editingEmployee) {
      // Logic cập nhật thông tin
      setEmployees(employees.map(emp => emp.id === editingEmployee.id ? { ...formData, id: emp.id, age: Number(formData.age) } : emp));
      showToast('Cập nhật thông tin thành công! ✏️', 'success');
    } else {
      // Logic thêm mới (Tự sinh ID)
      const newId = employees.length > 0 ? Math.max(...employees.map(e => e.id)) + 1 : 1;
      const newEmp = { ...formData, id: newId, age: Number(formData.age) };
      setEmployees([...employees, newEmp]);
      showToast('Thêm nhân viên thành công! 🎉', 'success');
    }
    setIsModalOpen(false);
  };
 
  // --- Tìm kiếm, Lọc, Sắp xếp bằng useMemo ---
  const processedEmployees = useMemo(() => {
    let result = [...employees];
 
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(emp =>
        emp.name.toLowerCase().includes(term) ||
        emp.email.toLowerCase().includes(term)
      );
    }
 
    if (selectedDepartment !== 'All') {
      result = result.filter(emp => emp.department === selectedDepartment);
    }
 
    if (sortConfig.key) {
      result.sort((a, b) => {
        let aVal = a[sortConfig.key];
        let bVal = b[sortConfig.key];
        if (typeof aVal === 'string') aVal = aVal.toLowerCase();
        if (typeof bVal === 'string') bVal = bVal.toLowerCase();
 
        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
 
    return result;
  }, [employees, searchTerm, selectedDepartment, sortConfig]);
 
  return (
    <div className="container">
      {/* HEADER */}
      <div className="header">
        <h1>Quản Lý Nhân Viên 📋</h1>
        <button className="btn btn-primary" onClick={() => openModal()}>
          + Thêm Nhân Viên
        </button>
      </div>
 
      {/* BỘ LỌC */}
      <div className="filter-bar">
        <input
          type="text"
          placeholder="Tìm theo tên hoặc email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="input-search"
        />
        <select
          value={selectedDepartment}
          onChange={(e) => setSelectedDepartment(e.target.value)}
          className="select-dept"
        >
          <option value="All">Tất cả phòng ban</option>
          <option value="IT">💻 IT</option>
          <option value="HR">👥 HR</option>
          <option value="Marketing">📢 Marketing</option>
        </select>
      </div>
 
      {/* DANH SÁCH BẢNG */}
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th onClick={() => handleSort('id')}>
                ID {sortConfig.key === 'id' && (sortConfig.direction === 'asc' ? '🔼' : '🔽')}
              </th>
              <th onClick={() => handleSort('name')}>
                Họ và Tên {sortConfig.key === 'name' && (sortConfig.direction === 'asc' ? '🔼' : '🔽')}
              </th>
              <th onClick={() => handleSort('email')}>
                Email {sortConfig.key === 'email' && (sortConfig.direction === 'asc' ? '🔼' : '🔽')}
              </th>
              <th onClick={() => handleSort('age')}>
                Tuổi {sortConfig.key === 'age' && (sortConfig.direction === 'asc' ? '🔼' : '🔽')}
              </th>
              <th>Địa Chỉ</th>
              <th>Phòng Ban</th>
              <th className="action-header">Hành Động</th>
            </tr>
          </thead>
          <tbody>
            {processedEmployees.length > 0 ? (
              processedEmployees.map((emp) => (
                <tr key={emp.id}>
                  <td className="emp-id">#{emp.id}</td>
                  <td className="emp-name">{emp.name}</td>
                  <td>{emp.email}</td>
                  <td>{emp.age}</td>
                  <td>{emp.address}</td>
                  <td>
                    <span className="badge">{emp.department}</span>
                  </td>
                  <td className="action-column">
                    <div className="action-links">
                      <button className="btn-edit" onClick={() => openModal(emp)}>✏️ Sửa</button>
                      <span className="divider">|</span>
                      <button className="btn-delete" onClick={() => handleDelete(emp.id)}>🗑️ Xóa</button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="no-data">📭 Không tìm thấy dữ liệu nhân viên.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
 
      {/* MODAL NHẬP LIỆU */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{editingEmployee ? '✏️ Chỉnh Sửa Nhân Viên' : '➕ Thêm Nhân Viên Mới'}</h2>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>Tên nhân viên *</label>
                <input
                  type="text" required value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Nhập họ và tên..."
                />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email" required value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="example@email.com"
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Tuổi * (18-65)</label>
                  <input
                    type="number" required min="18" max="65" value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    placeholder="25"
                  />
                </div>
                <div className="form-group">
                  <label>Phòng Ban *</label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  >
                    <option value="IT">💻 IT</option>
                    <option value="HR">👥 HR</option>
                    <option value="Marketing">📢 Marketing</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Địa chỉ *</label>
                <input
                  type="text" required value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Số nhà, đường, thành phố..."
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                  ❌ Hủy
                </button>
                <button type="submit" className="btn btn-primary">
                  💾 Lưu Lại
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
 
      {/* TOAST NOTIFICATION */}
      <div className={`toast ${notification.isOpen ? 'open' : ''} ${notification.type}`}>
        <span>{notification.type === 'success' ? '✅' : '❌'}</span>
        <span>{notification.message}</span>
      </div>
    </div>
  );
}