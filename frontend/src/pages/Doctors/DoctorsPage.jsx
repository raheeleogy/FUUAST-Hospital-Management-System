import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Clock, Calendar } from 'lucide-react';
import api from '../../services/api';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import FloatingContacts from '../../components/layout/FloatingContacts';
import ImageWithFallback from '../../components/common/ImageWithFallback';
import StatusBadge from '../../components/common/StatusBadge';

const DoctorsPage = () => {
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [docRes, deptRes] = await Promise.all([
          api.get('/doctors'),
          api.get('/departments'),
        ]);
        setDoctors(docRes.data);
        setDepartments(deptRes.data);
      } catch (error) {
        console.error('Error loading doctors:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredDoctors = doctors.filter((doc) => {
    const matchesDept = selectedDept === 'All' || doc.department?._id === selectedDept;
    const matchesSearch =
      !search ||
      doc.fullName.toLowerCase().includes(search.toLowerCase()) ||
      doc.specialization.toLowerCase().includes(search.toLowerCase());
    return matchesDept && matchesSearch;
  });

  return (
    <div>
      <Navbar />
      <div className="page-banner">
        <div className="container">
          <h1>Our Medical Specialists</h1>
          <p>Search our qualified doctors by name, specialization, or department.</p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="panel" style={{ padding: 18, marginBottom: 28 }}>
            <div className="form-grid-2">
              <div style={{ position: 'relative' }}>
                <Search
                  size={18}
                  style={{ position: 'absolute', left: 12, top: 12, color: '#64748b' }}
                />
                <input
                  type="text"
                  className="form-control"
                  style={{ paddingLeft: 38 }}
                  placeholder="Search doctor by name or specialization..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <select
                className="form-control"
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
              >
                <option value="All">All Departments</option>
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <p>Loading doctors...</p>
          ) : filteredDoctors.length === 0 ? (
            <div className="alert alert-info">No doctors match your search filter.</div>
          ) : (
            <div className="cards-grid-3">
              {filteredDoctors.map((doc) => (
                <div className="doctor-card" key={doc._id}>
                  <div className="doctor-photo-wrap">
                    <ImageWithFallback
                      src={doc.profilePicture}
                      alt={doc.fullName}
                      fallbackText={doc.fullName}
                    />
                  </div>
                  <div className="card-body">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span className="card-subtitle-green" style={{ margin: 0 }}>
                        {doc.department?.name || 'General'}
                      </span>
                      <StatusBadge status={doc.availability?.status || 'Available'} />
                    </div>
                    <h3 style={{ fontSize: '1.12rem', marginBottom: 4 }}>{doc.fullName}</h3>
                    <p className="card-meta">{doc.specialization} • {doc.qualification}</p>
                    <p className="card-meta">
                      Experience: {doc.experience} years • Fee: <strong>PKR {doc.consultationFee}</strong>
                    </p>
                    <p className="card-meta" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Calendar size={14} /> {doc.availability?.days?.join(', ') || 'Mon - Fri'}
                    </p>
                    <p className="card-meta" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Clock size={14} /> {doc.availability?.startTime || '09:00'} -{' '}
                      {doc.availability?.endTime || '17:00'}
                    </p>
                    {doc.bio && (
                      <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 8 }}>
                        {doc.bio}
                      </p>
                    )}
                    <div style={{ marginTop: 14 }}>
                      <Link
                        to={`/book-appointment?doctor=${doc._id}&department=${doc.department?._id || ''}`}
                        className="btn btn-primary btn-sm"
                        style={{ width: '100%' }}
                      >
                        Book Appointment
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
      <FloatingContacts />
    </div>
  );
};

export default DoctorsPage;
