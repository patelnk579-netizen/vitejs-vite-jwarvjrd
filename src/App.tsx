import React, { useState, useEffect } from 'react';
import './App.css';

interface Student {
  id: number;
  name: string;
  fatherName: string;
  contact: string;
  joinDate: string;
  paidDays: number;
  amount: string;
  status: 'Paid' | 'Unpaid' | 'Half Paid';
  time: 'Full Time' | 'Half Time';
}

const App: React.FC = () => {
  const [seats, setSeats] = useState<Record<number, Student>>({});
  const [selectedSeat, setSelectedSeat] = useState<number | null>(null);
  const [formData, setFormData] = useState<Student | null>(null);

  // फीस एक्सपायरी चेक करने के लिए लॉजिक
  const getSeatStatus = (seatId: number) => {
    const student = seats[seatId];
    if (!student) return 'available';

    const joinDate = new Date(student.joinDate);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - joinDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > student.paidDays) {
      return 'Unpaid'; // ऑटोमैटिक रेड (Fees Due)
    }
    return student.status;
  };

  const handleSeatClick = (id: number) => {
    setSelectedSeat(id);
    if (seats[id]) {
      setFormData(seats[id]);
    } else {
      setFormData({
        id,
        name: '',
        fatherName: '',
        contact: '',
        joinDate: new Date().toISOString().split('T')[0],
        paidDays: 30,
        amount: '',
        status: 'Unpaid',
        time: 'Full Time',
      });
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedSeat !== null && formData) {
      setSeats({ ...seats, [selectedSeat]: formData });
      setSelectedSeat(null);
    }
  };

  return (
    <div className="container">
      <header>
        <h1>Library Management System</h1>
        <div className="legend">
          <div className="legend-item"><span className="box green"></span> Paid</div>
          <div className="legend-item"><span className="box yellow"></span> Half Paid</div>
          <div className="legend-item"><span className="box red"></span> Unpaid / Due</div>
          <div className="legend-item"><span className="box gray"></span> Empty</div>
        </div>
      </header>

      <main className="dashboard">
        <div className="grid-container">
          {[...Array(60)].map((_, i) => {
            const seatId = i + 1;
            const status = getSeatStatus(seatId);
            const isOccupied = !!seats[seatId];
            
            return (
              <div
                key={seatId}
                className={`seat ${isOccupied ? status.replace(' ', '-') : 'empty'}`}
                onClick={() => handleSeatClick(seatId)}
              >
                {seatId}
              </div>
            );
          })}
        </div>

        {selectedSeat && formData && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h3>Seat Details - #{selectedSeat}</h3>
              <form onSubmit={handleSave}>
                <div className="form-group">
                  <label>Student Name</label>
                  <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label>Father's Name</label>
                  <input type="text" value={formData.fatherName} onChange={e => setFormData({...formData, fatherName: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label>Contact Number</label>
                  <input type="tel" value={formData.contact} onChange={e => setFormData({...formData, contact: e.target.value})} required />
                </div>
                <div className="row">
                  <div className="form-group">
                    <label>Join Date</label>
                    <input type="date" value={formData.joinDate} onChange={e => setFormData({...formData, joinDate: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label>Paid For Days</label>
                    <input type="number" value={formData.paidDays} onChange={e => setFormData({...formData, paidDays: parseInt(e.target.value)})} required />
                  </div>
                </div>
                <div className="row">
                  <div className="form-group">
                    <label>Status</label>
                    <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as any})}>
                      <option value="Paid">Paid</option>
                      <option value="Unpaid">Unpaid</option>
                      <option value="Half Paid">Half Paid</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Shift</label>
                    <select value={formData.time} onChange={e => setFormData({...formData, time: e.target.value as any})}>
                      <option value="Full Time">Full Time</option>
                      <option value="Half Time">Half Time</option>
                    </select>
                  </div>
                </div>
                <div className="actions">
                  <button type="submit" className="save-btn">Save Data</button>
                  <button type="button" className="close-btn" onClick={() => setSelectedSeat(null)}>Close</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;