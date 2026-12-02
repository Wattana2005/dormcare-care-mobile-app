import React, { useEffect, useState } from "react";
import Login from "./Login";

const API_URL = "http://localhost:5000/api/rooms";
const AUTH_URL = "http://localhost:5000/api/auth";

const emptyForm = {
  roomNumber: "",
  floor: "",
  roomType: "ห้องธรรมดา",
  price: "",
  status: "ว่าง",
};

function App() {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [activePage, setActivePage] = useState("dashboard");

  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setRooms([]);
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (!token || !savedUser) {
      setAuthChecking(false);
      return;
    }

    fetch(`${AUTH_URL}/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => {
        if (!response.ok) throw new Error("invalid session");
        return response.json();
      })
      .then(({ user: currentUser }) => setUser(currentUser))
      .catch(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      })
      .finally(() => setAuthChecking(false));
  }, []);

  const loadRooms = async () => {
    try {
      setLoading(true);
      const response = await fetch(API_URL, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      const data = await response.json();
      if (response.status === 401) {
        logout();
        return;
      }
      setRooms(data);
    } catch {
      setMessage("ไม่สามารถเชื่อมต่อระบบได้");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadRooms();
  }, [user]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const openAdd = () => {
    setActivePage("add");
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setMessage("");
  };

  const openAllRooms = () => {
    setActivePage("rooms");
    setShowForm(false);
  };

  const openDashboard = () => {
    setActivePage("dashboard");
    setShowForm(false);
    setEditingId(null);
  };

  const openEdit = (room) => {
    setActivePage("rooms");
    setEditingId(room._id);
    setForm({
      roomNumber: room.roomNumber,
      floor: room.floor,
      roomType: room.roomType,
      price: room.price,
      status: room.status,
    });
    setShowForm(true);
    setMessage("");
  };

  const saveRoom = async (e) => {
    e.preventDefault();

    const payload = {
      roomNumber: form.roomNumber.trim(),
      floor: Number(form.floor),
      roomType: form.roomType,
      price: Number(form.price),
      status: form.status,
    };

    try {
      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "บันทึกข้อมูลไม่สำเร็จ");
        return;
      }

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      setActivePage("rooms");
      setMessage(editingId ? "แก้ไขข้อมูลสำเร็จ" : "เพิ่มห้องพักสำเร็จ");

      loadRooms();
    } catch {
      setMessage("เกิดข้อผิดพลาดในการเชื่อมต่อ");
    }
  };

  const deleteRoom = async (id) => {
    if (!window.confirm("ต้องการลบห้องพักนี้ใช่หรือไม่?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "ลบข้อมูลไม่สำเร็จ");
        return;
      }

      setMessage("ลบห้องพักสำเร็จ");
      loadRooms();
    } catch {
      setMessage("เกิดข้อผิดพลาดในการเชื่อมต่อ");
    }
  };

  const filteredRooms = rooms.filter((room) =>
    `${room.roomNumber} ${room.floor} ${room.roomType} ${room.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalRooms = rooms.length;
  const availableRooms = rooms.filter(
    (room) => room.status === "ว่าง"
  ).length;
  const rentedRooms = rooms.filter(
    (room) => room.status === "มีผู้เช่า"
  ).length;

  if (authChecking) {
    return <div className="auth-loading">กำลังตรวจสอบการเข้าสู่ระบบ...</div>;
  }

  if (!user) {
    return <Login onLogin={setUser} />;
  }
  return (
    <div className="app">

      {/* TOP NAVBAR */}
      <header className="topbar">
        <div className="brand">
          <div className="brand-logo">
            <i className="bi bi-buildings-fill"></i>
          </div>

          <div>
            <div className="brand-name">DORMCARE</div>
            <div className="brand-sub">ระบบจัดการหอพัก</div>
          </div>
        </div>

        <div className="top-right">
          <button
            className="notification"
            aria-label="การแจ้งเตือน"
            onClick={() => setShowNotifications((visible) => !visible)}
          >
            <i className="bi bi-bell"></i>
          </button>

          {showNotifications && (
            <div className="notification-panel">
              <strong>การแจ้งเตือน</strong>
              <p>ยังไม่มีการแจ้งเตือนใหม่</p>
            </div>
          )}

          <div className="user-top">
            <div className="user-avatar">
              <i className="bi bi-person-fill"></i>
            </div>

            <div>
              <strong>{user.name || user.username}</strong>
              <small>ผู้ดูแลระบบ</small>
            </div>
          </div>
        </div>
      </header>


      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="sidebar-menu">

          <div className="section-label">
            MENU
          </div>

          <button
            className={`side-item ${activePage === "dashboard" ? "active" : ""}`}
            onClick={openDashboard}
          >
            <i className="bi bi-grid-1x2-fill"></i>
            <span>Dashboard</span>
          </button>

          <button
            className={`side-item ${activePage === "add" ? "active" : ""}`}
            onClick={openAdd}
          >
            <i className="bi bi-plus-square"></i>
            <span>เพิ่มห้องพัก</span>
          </button>

          <button
            className={`side-item ${activePage === "rooms" ? "active" : ""}`}
            onClick={openAllRooms}
          >
            <i className="bi bi-door-open"></i>
            <span>ห้องพักทั้งหมด</span>
          </button>

          <div className="section-label second">
            SYSTEM
          </div>

          <button
            className="side-item"
            onClick={() => setShowSettings(true)}
          >
            <i className="bi bi-gear"></i>
            <span>ตั้งค่า</span>
          </button>

        </div>

        <button className="logout-btn" onClick={logout}>
          <i className="bi bi-box-arrow-left"></i>
          ออกจากระบบ
        </button>

      </aside>


      {/* MAIN CONTENT */}
      <main className="content">

        {activePage === "dashboard" && (
          <>
        {/* HEADER */}
        <div className="welcome">
          <div>
            <p className="small-title">
              DORMITORY MANAGEMENT
            </p>

            <h1>
              สวัสดี, Admin 👋
            </h1>

            <p>
              จัดการข้อมูลห้องพักของคุณได้จากที่นี่
            </p>
          </div>

          <button
            className="add-main-btn"
            onClick={openAdd}
          >
            <i className="bi bi-plus-lg"></i>
            เพิ่มห้องพัก
          </button>
        </div>


        {/* STAT CARDS */}
        <div className="stats">

          <div className="stat-card">
            <div className="stat-icon black">
              <i className="bi bi-buildings"></i>
            </div>

            <div>
              <span>ห้องทั้งหมด</span>
              <h2>{totalRooms}</h2>
              <small>ห้องพักในระบบ</small>
            </div>
          </div>


          <div className="stat-card">
            <div className="stat-icon cream">
              <i className="bi bi-check-circle"></i>
            </div>

            <div>
              <span>ห้องว่าง</span>
              <h2>{availableRooms}</h2>
              <small>พร้อมให้เช่า</small>
            </div>
          </div>


          <div className="stat-card">
            <div className="stat-icon dark-cream">
              <i className="bi bi-person-check"></i>
            </div>

            <div>
              <span>มีผู้เช่า</span>
              <h2>{rentedRooms}</h2>
              <small>กำลังใช้งาน</small>
            </div>
          </div>

        </div>
          </>
        )}

        {activePage !== "dashboard" && (
          <>
        <div className="page-heading">
          <div>
            <p className="small-title">DORMITORY MANAGEMENT</p>
            <h1>{activePage === "add" ? "เพิ่มห้องพัก" : "ห้องพักทั้งหมด"}</h1>
            <p>{activePage === "add" ? "กรอกข้อมูลเพื่อเพิ่มห้องพักใหม่" : "รายการห้องพักทั้งหมดในระบบ"}</p>
          </div>
          {activePage === "rooms" && (
            <button className="add-main-btn" onClick={openAdd}>
              <i className="bi bi-plus-lg"></i>
              เพิ่มห้องพัก
            </button>
          )}
        </div>

        {/* ROOM TABLE */}
        <section className="room-section">

          <div className="section-header">

            <div>
              <h2>{activePage === "add" ? "ข้อมูลห้องพักใหม่" : "ห้องพักทั้งหมด"}</h2>
              <p>{activePage === "add" ? "กรอกข้อมูลห้องพักให้ครบถ้วน" : "รายการห้องพักในระบบ"}</p>
            </div>

            {activePage === "rooms" && <div className="search">
              <i className="bi bi-search"></i>

              <input
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="ค้นหาห้องพัก..."
              />
            </div>}

          </div>


          {message && (
            <div className="message">
              <i className="bi bi-info-circle"></i>
              {message}
            </div>
          )}


          {showForm && (activePage === "add" || editingId) && (
            <div className="form-box">

              <div className="form-header">
                <div>
                  <h3>
                    {editingId
                      ? "แก้ไขข้อมูลห้องพัก"
                      : "เพิ่มห้องพักใหม่"}
                  </h3>

                  <p>
                    กรอกข้อมูลห้องพักให้ครบถ้วน
                  </p>
                </div>

                <button
                  className="close-btn"
                  onClick={openDashboard}
                >
                  ×
                </button>
              </div>


              <form onSubmit={saveRoom}>

                <div className="form-grid">

                  <div>
                    <label>เลขห้อง</label>

                    <input
                      className="input"
                      name="roomNumber"
                      value={form.roomNumber}
                      onChange={handleChange}
                      placeholder="เช่น 301"
                      required
                    />
                  </div>


                  <div>
                    <label>ชั้น</label>

                    <input
                      className="input"
                      type="number"
                      min="1"
                      name="floor"
                      value={form.floor}
                      onChange={handleChange}
                      placeholder="เช่น 3"
                      required
                    />
                  </div>


                  <div>
                    <label>ประเภทห้อง</label>

                    <select
                      className="input"
                      name="roomType"
                      value={form.roomType}
                      onChange={handleChange}
                    >
                      <option>ห้องธรรมดา</option>
                      <option>ห้องแอร์</option>
                      <option>ห้องพิเศษ</option>
                    </select>
                  </div>


                  <div>
                    <label>ราคา / เดือน</label>

                    <input
                      className="input"
                      type="number"
                      min="0"
                      name="price"
                      value={form.price}
                      onChange={handleChange}
                      placeholder="เช่น 5500"
                      required
                    />
                  </div>


                  <div>
                    <label>สถานะ</label>

                    <select
                      className="input"
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                    >
                      <option>ว่าง</option>
                      <option>มีผู้เช่า</option>
                    </select>
                  </div>

                </div>


                <div className="form-actions">

                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={openDashboard}
                  >
                    ยกเลิก
                  </button>

                  <button
                    type="submit"
                    className="save-btn"
                  >
                    <i className="bi bi-check-lg"></i>
                    {editingId
                      ? "บันทึกการแก้ไข"
                      : "บันทึกห้องพัก"}
                  </button>

                </div>

              </form>

            </div>
          )}


          {activePage === "rooms" && (
          <>
          {/* TABLE */}

          <div className="table-wrapper">

            <table>

              <thead>
                <tr>
                  <th>#</th>
                  <th>ห้อง</th>
                  <th>ชั้น</th>
                  <th>ประเภท</th>
                  <th>ราคา / เดือน</th>
                  <th>สถานะ</th>
                  <th>จัดการ</th>
                </tr>
              </thead>


              <tbody>

                {loading ? (

                  <tr>
                    <td colSpan="7" className="empty">
                      กำลังโหลดข้อมูล...
                    </td>
                  </tr>

                ) : filteredRooms.length === 0 ? (

                  <tr>
                    <td colSpan="7" className="empty">

                      <div className="empty-icon">
                        <i className="bi bi-door-closed"></i>
                      </div>

                      <strong>
                        ยังไม่มีข้อมูลห้องพัก
                      </strong>

                      <span>
                        กด "เพิ่มห้องพัก" เพื่อเริ่มต้น
                      </span>

                    </td>
                  </tr>

                ) : (

                  filteredRooms.map((room, index) => (

                    <tr key={room._id}>

                      <td>
                        {String(index + 1).padStart(2, "0")}
                      </td>

                      <td>
                        <div className="room-number">
                          {room.roomNumber}
                        </div>
                      </td>

                      <td>
                        ชั้น {room.floor}
                      </td>

                      <td>
                        {room.roomType}
                      </td>

                      <td>
                        <strong>
                          {Number(room.price).toLocaleString()}
                        </strong>{" "}
                        บาท
                      </td>

                      <td>

                        <span
                          className={
                            room.status === "ว่าง"
                              ? "status available"
                              : "status rented"
                          }
                        >
                          <span></span>
                          {room.status}
                        </span>

                      </td>

                      <td>

                        <div className="actions">

                          <button
                            className="action view"
                            title="ดูรายละเอียด"
                            onClick={() =>
                              setShowDetail(room)
                            }
                          >
                            <i className="bi bi-eye"></i>
                          </button>

                          <button
                            className="action edit"
                            title="แก้ไข"
                            onClick={() =>
                              openEdit(room)
                            }
                          >
                            <i className="bi bi-pencil"></i>
                          </button>

                          <button
                            className="action delete"
                            title="ลบ"
                            onClick={() =>
                              deleteRoom(room._id)
                            }
                          >
                            <i className="bi bi-trash3"></i>
                          </button>

                        </div>

                      </td>

                    </tr>

                  ))

                )}

              </tbody>

            </table>

          </div>


          <div className="table-footer">
            แสดง {filteredRooms.length} จาก {rooms.length} ห้อง
          </div>
          </>
          )}

        </section>
          </>
        )}

      </main>

      {showSettings && (
        <div className="modal-bg" onClick={() => setShowSettings(false)}>
          <div
            className="settings-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="detail-top">
              <div>
                <h2>ตั้งค่าระบบ</h2>
                <p className="detail-sub">ข้อมูลบัญชีผู้ใช้งานปัจจุบัน</p>
              </div>
              <button
                className="close-btn"
                aria-label="ปิดหน้าต่างตั้งค่า"
                onClick={() => setShowSettings(false)}
              >
                ×
              </button>
            </div>

            <div className="settings-list">
              <div>
                <span>ชื่อผู้ใช้งาน</span>
                <strong>{user.username}</strong>
              </div>
              <div>
                <span>ชื่อที่แสดง</span>
                <strong>{user.name || "ผู้ดูแลระบบ"}</strong>
              </div>
              <div>
                <span>สิทธิ์การใช้งาน</span>
                <strong>{user.role || "admin"}</strong>
              </div>
              <div>
                <span>สถานะระบบ</span>
                <strong className="settings-online">เชื่อมต่อแล้ว</strong>
              </div>
            </div>

            <button
              className="modal-close"
              onClick={() => setShowSettings(false)}
            >
              ปิด
            </button>
          </div>
        </div>
      )}


      {/* DETAIL MODAL */}

      {showDetail && (

        <div
          className="modal-bg"
          onClick={() => setShowDetail(null)}
        >

          <div
            className="detail-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="detail-top">
              <div className="detail-icon">
                <i className="bi bi-door-open-fill"></i>
              </div>

              <button
                className="close-btn"
                onClick={() =>
                  setShowDetail(null)
                }
              >
                ×
              </button>
            </div>


            <h2>
              ห้อง {showDetail.roomNumber}
            </h2>

            <p className="detail-sub">
              รายละเอียดห้องพัก
            </p>


            <div className="detail-list">

              <div>
                <span>เลขห้อง</span>
                <strong>
                  {showDetail.roomNumber}
                </strong>
              </div>

              <div>
                <span>ชั้น</span>
                <strong>
                  ชั้น {showDetail.floor}
                </strong>
              </div>

              <div>
                <span>ประเภทห้อง</span>
                <strong>
                  {showDetail.roomType}
                </strong>
              </div>

              <div>
                <span>ราคา / เดือน</span>
                <strong>
                  {Number(showDetail.price).toLocaleString()} บาท
                </strong>
              </div>

              <div>
                <span>สถานะ</span>

                <span
                  className={
                    showDetail.status === "ว่าง"
                      ? "status available"
                      : "status rented"
                  }
                >
                  <span></span>
                  {showDetail.status}
                </span>

              </div>

            </div>


            <button
              className="modal-close"
              onClick={() =>
                setShowDetail(null)
              }
            >
              ปิด
            </button>

          </div>

        </div>

      )}

    </div>
  );
}

export default App;
