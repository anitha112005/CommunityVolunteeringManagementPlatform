import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import '../styles/dashboard.css';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [uploadMethod, setUploadMethod] = useState('file'); // 'file' or 'url'
  const [photoUrl, setPhotoUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
    address: user?.address || '',
    profilePhoto: user?.profilePhoto || '',
    department: user?.department || '',
    // Role-specific fields
    skills: user?.skills?.join(', ') || '',
    interests: user?.interests?.join(', ') || '',
    organizationName: user?.organizationName || '',
    ngoName: user?.ngoName || '',
    ngoWebsite: user?.ngoWebsite || ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      // Get user ID - check both _id and id
      const userId = user?._id || user?.id;
      if (!userId) {
        throw new Error('User ID not found. Please log in again.');
      }

      // Prepare data based on role
      const updateData = {
        name: formData.name,
        phone: formData.phone,
        bio: formData.bio,
        address: formData.address
      };

      // Add role-specific fields
      if (user.role === 'Volunteer') {
        updateData.department = formData.department;
        updateData.skills = formData.skills.split(',').map(s => s.trim()).filter(Boolean);
        updateData.interests = formData.interests.split(',').map(s => s.trim()).filter(Boolean);
      } else if (user.role === 'Organizer') {
        updateData.department = formData.department;
        updateData.organizationName = formData.organizationName;
      } else if (user.role === 'NGO') {
        updateData.ngoName = formData.ngoName;
        updateData.ngoWebsite = formData.ngoWebsite;
      }

      const updatedUser = await api.updateProfile(userId, updateData);
      updateUser(updatedUser);
      setMessage('✅ Profile updated successfully!');
      setEditing(false);
    } catch (error) {
      setMessage('❌ Failed to update profile: ' + (error.error || error.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoUpdate = async () => {
    setShowPhotoModal(true);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setMessage('❌ Please select a valid image file');
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setMessage('❌ Image size should be less than 5MB');
        return;
      }

      setSelectedFile(file);
      
      // Create preview and compress image
      const reader = new FileReader();
      reader.onloadend = () => {
        // Compress the image before preview
        compressImage(reader.result, (compressedDataUrl) => {
          setPreviewUrl(compressedDataUrl);
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const compressImage = (dataUrl, callback) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      // Calculate new dimensions (max 800x800)
      let width = img.width;
      let height = img.height;
      const maxSize = 800;
      
      if (width > height) {
        if (width > maxSize) {
          height = (height * maxSize) / width;
          width = maxSize;
        }
      } else {
        if (height > maxSize) {
          width = (width * maxSize) / height;
          height = maxSize;
        }
      }
      
      canvas.width = width;
      canvas.height = height;
      
      // Draw and compress
      ctx.drawImage(img, 0, 0, width, height);
      
      // Convert to base64 with compression (0.8 quality for JPEG)
      const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
      callback(compressedDataUrl);
    };
    img.src = dataUrl;
  };

  const handlePhotoUpload = async () => {
    try {
      setLoading(true);
      setMessage('');

      let photoDataUrl = '';

      if (uploadMethod === 'file') {
        if (!selectedFile) {
          setMessage('❌ Please select a file');
          setLoading(false);
          return;
        }
        
        // Use the compressed preview URL
        if (previewUrl) {
          photoDataUrl = previewUrl;
        } else {
          // Fallback: compress the file
          const reader = new FileReader();
          await new Promise((resolve, reject) => {
            reader.onloadend = () => {
              compressImage(reader.result, (compressed) => {
                photoDataUrl = compressed;
                resolve();
              });
            };
            reader.onerror = reject;
            reader.readAsDataURL(selectedFile);
          });
        }
      } else {
        if (!photoUrl.trim()) {
          setMessage('❌ Please enter a valid URL');
          setLoading(false);
          return;
        }
        photoDataUrl = photoUrl.trim();
      }

      // Update profile photo
      const userId = user?._id || user?.id;
      const response = await api.updateProfile(userId, { profilePhoto: photoDataUrl });
      
      setFormData({ ...formData, profilePhoto: photoDataUrl });
      updateUser({ ...user, profilePhoto: photoDataUrl });
      setMessage('✅ Profile photo updated successfully!');
      
      // Reset modal
      setShowPhotoModal(false);
      setSelectedFile(null);
      setPreviewUrl('');
      setPhotoUrl('');
      setUploadMethod('file');
    } catch (error) {
      setMessage('❌ Failed to update photo: ' + (error.error || error.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const closePhotoModal = () => {
    setShowPhotoModal(false);
    setSelectedFile(null);
    setPreviewUrl('');
    setPhotoUrl('');
    setUploadMethod('file');
    setMessage('');
  };

  const getRoleBadgeClass = (role) => {
    return `role-badge role-${role.toLowerCase()}`;
  };

  // Calculate profile completion score
  const calculateProfileScore = () => {
    const weights = {
      name: 10,           // 10%
      email: 10,          // 10% (always filled)
      phone: 15,          // 15%
      bio: 20,            // 20%
      address: 15,        // 15%
      skills: 15,         // 15% (volunteers only)
      interests: 15,      // 15% (volunteers only)
      organizationName: 30, // 30% (organizers only)
      ngoName: 30,        // 30% (NGO only)
      ngoWebsite: 20      // 20% (NGO only)
    };

    let totalScore = 0;
    let maxScore = 0;

    // Common fields for all roles
    maxScore += weights.name;
    if (user?.name) totalScore += weights.name;

    maxScore += weights.email;
    if (user?.email) totalScore += weights.email;

    maxScore += weights.phone;
    if (user?.phone && user.phone.trim()) totalScore += weights.phone;

    maxScore += weights.bio;
    if (user?.bio && user.bio.trim()) totalScore += weights.bio;

    maxScore += weights.address;
    if (user?.address && user.address.trim()) totalScore += weights.address;

    // Role-specific fields
    if (user?.role === 'Volunteer') {
      maxScore += weights.skills;
      if (user?.skills && user.skills.length > 0) totalScore += weights.skills;

      maxScore += weights.interests;
      if (user?.interests && user.interests.length > 0) totalScore += weights.interests;
    } else if (user?.role === 'Organizer') {
      maxScore += weights.organizationName;
      if (user?.organizationName && user.organizationName.trim()) totalScore += weights.organizationName;
    } else if (user?.role === 'NGO') {
      maxScore += weights.ngoName;
      if (user?.ngoName && user.ngoName.trim()) totalScore += weights.ngoName;

      maxScore += weights.ngoWebsite;
      if (user?.ngoWebsite && user.ngoWebsite.trim()) totalScore += weights.ngoWebsite;
    }

    return Math.round((totalScore / maxScore) * 100);
  };

  const profileScore = calculateProfileScore();
  const getScoreColor = (score) => {
    if (score >= 85) return '#10b981';  // Green
    if (score >= 60) return '#f59e0b';  // Orange
    return '#ef4444';                   // Red
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1 className="dashboard-title">My Profile</h1>
        <p className="dashboard-subtitle">Manage your account information</p>
      </div>

      {message && (
        <div className="dashboard-section" style={{ 
          backgroundColor: message.includes('✅') ? '#e8f5e9' : '#ffebee',
          borderLeft: `4px solid ${message.includes('✅') ? '#4caf50' : '#f44336'}`,
          marginBottom: '24px'
        }}>
          <div style={{ padding: '16px' }}>
            <p style={{ margin: 0, color: message.includes('✅') ? '#2e7d32' : '#c62828' }}>
              {message}
            </p>
          </div>
        </div>
      )}

      {/* Profile Header Section */}
      <div className="dashboard-section">
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '24px' }}>
          <div style={{ position: 'relative' }}>
            <img 
              src={formData.profilePhoto || 'https://via.placeholder.com/120/1c62b9/ffffff?text=' + (user?.name?.charAt(0) || 'U')} 
              alt={user?.name || 'User'}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://via.placeholder.com/120/1c62b9/ffffff?text=' + (user?.name?.charAt(0) || 'U');
              }}
              style={{
                width: '120px',
                height: '120px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '4px solid #e5e5e5'
              }}
            />
            <button
              onClick={handlePhotoUpdate}
              disabled={loading}
              title="Upload photo"
              style={{
                position: 'absolute',
                bottom: '0',
                right: '0',
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: '#1c62b9',
                color: 'white',
                border: '2px solid white',
                cursor: 'pointer',
                fontSize: '18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#164a8f';
                e.currentTarget.style.transform = 'scale(1.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#1c62b9';
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              📷
            </button>
          </div>

          <div style={{ flex: 1 }}>
            <h2 style={{ margin: '0 0 8px 0', fontSize: '24px', fontWeight: '600' }}>
              {user?.name}
            </h2>
            <p style={{ margin: '0 0 12px 0', color: '#606060', fontSize: '14px' }}>
              {user?.email}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div className={getRoleBadgeClass(user?.role)}>
                {user?.role}
              </div>
              
              {/* Profile Score Badge */}
              <div style={{
                padding: '6px 14px',
                borderRadius: '20px',
                fontSize: '13px',
                fontWeight: '700',
                backgroundColor: `${getScoreColor(profileScore)}15`,
                color: getScoreColor(profileScore),
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}>
                ⭐ {profileScore}% Complete
              </div>
            </div>

            {/* Volunteer-specific info */}
            {user?.role === 'Volunteer' && (
              <div style={{ 
                marginTop: '12px',
                padding: '12px',
                backgroundColor: '#f0f9ff',
                borderRadius: '8px',
                borderLeft: '3px solid #16a085'
              }}>
                <div style={{ display: 'grid', gridTemplateColumns: user?.department ? '1fr 1fr 1fr' : '1fr 1fr', gap: '12px', fontSize: '13px' }}>
                  <div>
                    <span style={{ color: '#6b7280', display: 'block', marginBottom: '4px' }}>
                      Registration Number
                    </span>
                    <span style={{ fontWeight: '700', color: '#1f2937', fontSize: '14px' }}>
                      {user?.registrationNumber || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span style={{ color: '#6b7280', display: 'block', marginBottom: '4px' }}>
                      Current Year
                    </span>
                    <span style={{ fontWeight: '700', color: '#1f2937', fontSize: '14px' }}>
                      Year {user?.currentYear || 1}
                    </span>
                  </div>
                  {user?.department && (
                    <div>
                      <span style={{ color: '#6b7280', display: 'block', marginBottom: '4px' }}>
                        Department
                      </span>
                      <span style={{ fontWeight: '700', color: '#1f2937', fontSize: '14px' }}>
                        {user?.department}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Organizer-specific info */}
            {user?.role === 'Organizer' && (
              <div style={{ 
                marginTop: '12px',
                padding: '12px',
                backgroundColor: '#fef3c7',
                borderRadius: '8px',
                borderLeft: '3px solid #f59e0b'
              }}>
                <div style={{ display: 'grid', gridTemplateColumns: (user?.organizationName && user?.department) ? '1fr 1fr 1fr 1fr' : (user?.organizationName || user?.department) ? '1fr 1fr 1fr' : '1fr 1fr', gap: '12px', fontSize: '13px' }}>
                  <div>
                    <span style={{ color: '#6b7280', display: 'block', marginBottom: '4px' }}>
                      Registration Number
                    </span>
                    <span style={{ fontWeight: '700', color: '#1f2937', fontSize: '14px' }}>
                      {user?.registrationNumber || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span style={{ color: '#6b7280', display: 'block', marginBottom: '4px' }}>
                      Current Year
                    </span>
                    <span style={{ fontWeight: '700', color: '#1f2937', fontSize: '14px' }}>
                      Year {user?.currentYear || 1}
                    </span>
                  </div>
                  {user?.department && (
                    <div>
                      <span style={{ color: '#6b7280', display: 'block', marginBottom: '4px' }}>
                        Department
                      </span>
                      <span style={{ fontWeight: '700', color: '#1f2937', fontSize: '14px' }}>
                        {user?.department}
                      </span>
                    </div>
                  )}
                  {user?.organizationName && (
                    <div>
                      <span style={{ color: '#6b7280', display: 'block', marginBottom: '4px' }}>
                        Organization
                      </span>
                      <span style={{ fontWeight: '700', color: '#1f2937', fontSize: '14px' }}>
                        {user?.organizationName}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* NGO-specific info */}
            {user?.role === 'NGO' && user?.ngoName && (
              <div style={{ 
                marginTop: '12px',
                padding: '12px',
                backgroundColor: '#fef3c7',
                borderRadius: '8px',
                borderLeft: '3px solid #f59e0b'
              }}>

                <span style={{ color: '#6b7280', display: 'block', marginBottom: '4px', fontSize: '13px' }}>
                  Organization
                </span>
                <span style={{ fontWeight: '700', color: '#1f2937', fontSize: '14px' }}>
                  {user?.organizationName}
                </span>
              </div>
            )}
            
            {user?.role === 'NGO' && (
              <div style={{ marginTop: '12px' }}>
                <span style={{ 
                  padding: '4px 12px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: '600',
                  backgroundColor: user?.ngoApprovalStatus === 'approved' ? '#e8f5e9' : '#fff3e0',
                  color: user?.ngoApprovalStatus === 'approved' ? '#2e7d32' : '#f57c00'
                }}>
                  {user?.ngoApprovalStatus === 'approved' ? '✅ Approved' : '⏳ Pending Approval'}
                </span>
              </div>
            )}

            {!editing && (
              <button
                onClick={() => setEditing(true)}
                style={{
                  marginTop: '16px',
                  padding: '10px 24px',
                  backgroundColor: '#1c62b9',
                  color: 'white',
                  border: 'none',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                ✏️ Edit Profile
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Profile Information Form */}
      <div className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">
            <span className="section-title-icon">📋</span>
            Profile Information
          </h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gap: '20px' }}>
            {/* Basic Information */}
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                Full Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                disabled={!editing}
                required
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #e5e5e5',
                  borderRadius: '8px',
                  fontSize: '14px',
                  backgroundColor: editing ? 'white' : '#f9f9f9'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                Email (Read-only)
              </label>
              <input
                type="email"
                value={formData.email}
                disabled
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #e5e5e5',
                  borderRadius: '8px',
                  fontSize: '14px',
                  backgroundColor: '#f9f9f9',
                  color: '#606060'
                }}
              />
            </div>

            {/* Volunteer & Organizer Registration Info */}
            {(user?.role === 'Volunteer' || user?.role === 'Organizer') && (
              <>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                    Registration Number (Read-only)
                  </label>
                  <input
                    type="text"
                    value={user?.registrationNumber || 'Not provided'}
                    disabled
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #e5e5e5',
                      borderRadius: '8px',
                      fontSize: '14px',
                      backgroundColor: '#f9f9f9',
                      color: '#606060'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                    Current Year (Read-only)
                  </label>
                  <input
                    type="text"
                    value={user?.currentYear ? `Year ${user.currentYear}` : 'Year 1'}
                    disabled
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #e5e5e5',
                      borderRadius: '8px',
                      fontSize: '14px',
                      backgroundColor: '#f9f9f9',
                      color: '#606060'
                    }}
                  />
                  <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '6px', marginBottom: 0 }}>
                    Your year automatically updates after each academic year
                  </p>
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                    Department
                  </label>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    disabled={!editing}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #e5e5e5',
                      borderRadius: '8px',
                      fontSize: '14px',
                      backgroundColor: editing ? 'white' : '#f9f9f9',
                      color: '#1f2937',
                      cursor: editing ? 'pointer' : 'not-allowed',
                      maxHeight: '200px',
                      overflowY: 'auto'
                    }}
                  >
                    <option value="">Select Department</option>
                    <option value="Computer Science & Engineering (CSE)">Computer Science & Engineering (CSE)</option>
                    <option value="Artificial Intelligence & Computer Science (ACSE)">Artificial Intelligence & Computer Science (ACSE)</option>
                    <option value="Artificial Intelligence & Machine Learning (AI&ML)">Artificial Intelligence & Machine Learning (AI&ML)</option>
                    <option value="Business Management (BM)">Business Management (BM)</option>
                    <option value="Business Intelligence (BI)">Business Intelligence (BI)</option>
                    <option value="Bachelor of Business Administration (BBA)">Bachelor of Business Administration (BBA)</option>
                    <option value="Bachelor of Laws (LLB)">Bachelor of Laws (LLB)</option>
                    <option value="Bachelor of Science (BSc)">Bachelor of Science (BSc)</option>
                    <option value="Information Technology (IT)">Information Technology (IT)</option>
                    <option value="Electronics & Communication Engineering (ECE)">Electronics & Communication Engineering (ECE)</option>
                    <option value="Electrical & Electronics Engineering (EEE)">Electrical & Electronics Engineering (EEE)</option>
                    <option value="Mechanical Engineering (ME)">Mechanical Engineering (ME)</option>
                    <option value="Civil Engineering (CE)">Civil Engineering (CE)</option>
                    <option value="Chemical Engineering">Chemical Engineering</option>
                    <option value="Biotechnology">Biotechnology</option>
                    <option value="Data Science">Data Science</option>
                    <option value="Cyber Security">Cyber Security</option>
                    <option value="Computer Applications (BCA/MCA)">Computer Applications (BCA/MCA)</option>
                    <option value="Commerce (BCom)">Commerce (BCom)</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="English">English</option>
                    <option value="Other">Other</option>
                  </select>
                  <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '6px', marginBottom: 0 }}>
                    Scroll to see all departments
                  </p>
                </div>
              </>
            )}

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                disabled={!editing}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #e5e5e5',
                  borderRadius: '8px',
                  fontSize: '14px',
                  backgroundColor: editing ? 'white' : '#f9f9f9'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                Bio
              </label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                disabled={!editing}
                rows="4"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #e5e5e5',
                  borderRadius: '8px',
                  fontSize: '14px',
                  backgroundColor: editing ? 'white' : '#f9f9f9',
                  resize: 'vertical',
                  fontFamily: 'inherit'
                }}
                placeholder="Tell us about yourself..."
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                Address
              </label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                disabled={!editing}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #e5e5e5',
                  borderRadius: '8px',
                  fontSize: '14px',
                  backgroundColor: editing ? 'white' : '#f9f9f9'
                }}
              />
            </div>

            {/* Role-specific fields */}
            {user?.role === 'Volunteer' && (
              <>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                    Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    name="skills"
                    value={formData.skills}
                    onChange={handleChange}
                    disabled={!editing}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #e5e5e5',
                      borderRadius: '8px',
                      fontSize: '14px',
                      backgroundColor: editing ? 'white' : '#f9f9f9'
                    }}
                    placeholder="e.g., Teaching, First Aid, Event Management"
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                    Interests (comma-separated)
                  </label>
                  <input
                    type="text"
                    name="interests"
                    value={formData.interests}
                    onChange={handleChange}
                    disabled={!editing}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #e5e5e5',
                      borderRadius: '8px',
                      fontSize: '14px',
                      backgroundColor: editing ? 'white' : '#f9f9f9'
                    }}
                    placeholder="e.g., Environment, Education, Healthcare"
                  />
                </div>
              </>
            )}

            {user?.role === 'Organizer' && (
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                  Organization Name
                </label>
                <input
                  type="text"
                  name="organizationName"
                  value={formData.organizationName}
                  onChange={handleChange}
                  disabled={!editing}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #e5e5e5',
                    borderRadius: '8px',
                    fontSize: '14px',
                    backgroundColor: editing ? 'white' : '#f9f9f9'
                  }}
                />
              </div>
            )}

            {user?.role === 'NGO' && (
              <>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                    NGO Name
                  </label>
                  <input
                    type="text"
                    name="ngoName"
                    value={formData.ngoName}
                    onChange={handleChange}
                    disabled={!editing}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #e5e5e5',
                      borderRadius: '8px',
                      fontSize: '14px',
                      backgroundColor: editing ? 'white' : '#f9f9f9'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                    Website
                  </label>
                  <input
                    type="url"
                    name="ngoWebsite"
                    value={formData.ngoWebsite}
                    onChange={handleChange}
                    disabled={!editing}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #e5e5e5',
                      borderRadius: '8px',
                      fontSize: '14px',
                      backgroundColor: editing ? 'white' : '#f9f9f9'
                    }}
                    placeholder="https://your-ngo-website.com"
                  />
                </div>
              </>
            )}
          </div>

          {editing && (
            <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
              <button
                type="submit"
                disabled={loading}
                style={{
                  padding: '12px 32px',
                  backgroundColor: '#1c62b9',
                  color: 'white',
                  border: 'none',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.6 : 1
                }}
              >
                {loading ? '⏳ Saving...' : '💾 Save Changes'}
              </button>
              
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setFormData({
                    name: user?.name || '',
                    email: user?.email || '',
                    phone: user?.phone || '',
                    bio: user?.bio || '',
                    address: user?.address || '',
                    profilePhoto: user?.profilePhoto || '',
                    department: user?.department || '',
                    skills: user?.skills?.join(', ') || '',
                    interests: user?.interests?.join(', ') || '',
                    organizationName: user?.organizationName || '',
                    ngoName: user?.ngoName || '',
                    ngoWebsite: user?.ngoWebsite || ''
                  });
                  setMessage('');
                }}
                disabled={loading}
                style={{
                  padding: '12px 32px',
                  backgroundColor: '#f5f5f5',
                  color: '#606060',
                  border: '1px solid #e5e5e5',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: loading ? 'not-allowed' : 'pointer'
                }}
              >
                ❌ Cancel
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Account Stats */}
      <div className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">
            <span className="section-title-icon">📊</span>
            Account Statistics
          </h2>
        </div>

        <div className="stats-grid">
          {user?.role === 'Volunteer' && (
            <>
              <div className="stat-card">
                <div className="stat-label">Total Hours</div>
                <div className="stat-value" style={{ fontSize: '24px' }}>
                  {user?.totalHours || 0}
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Events Attended</div>
                <div className="stat-value" style={{ fontSize: '24px' }}>
                  {user?.eventsAttended?.length || 0}
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Certificates</div>
                <div className="stat-value" style={{ fontSize: '24px' }}>
                  {user?.certificates?.length || 0}
                </div>
              </div>
            </>
          )}

          {(user?.role === 'Organizer' || user?.role === 'NGO') && (
            <>
              <div className="stat-card">
                <div className="stat-label">Events Created</div>
                <div className="stat-value" style={{ fontSize: '24px' }}>
                  {user?.eventsCreated?.length || 0}
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Events Managed</div>
                <div className="stat-value" style={{ fontSize: '24px' }}>
                  {user?.eventsManaged || 0}
                </div>
              </div>
            </>
          )}

          <div className="stat-card">
            <div className="stat-label">Member Since</div>
            <div className="stat-value" style={{ fontSize: '16px' }}>
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Last Login</div>
            <div className="stat-value" style={{ fontSize: '16px' }}>
              {user?.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'N/A'}
            </div>
          </div>
        </div>
      </div>

      {/* Photo Upload Modal */}
      {showPhotoModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}
          onClick={closePhotoModal}
        >
          <div
            style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '32px',
              maxWidth: '500px',
              width: '90%',
              maxHeight: '90vh',
              overflow: 'auto',
              boxShadow: '0 10px 40px rgba(0, 0, 0, 0.2)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700' }}>
                📷 Update Profile Photo
              </h2>
              <button
                onClick={closePhotoModal}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#606060',
                  padding: '0',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                ×
              </button>
            </div>

            {/* Upload Method Tabs */}
            <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
              <button
                onClick={() => setUploadMethod('file')}
                style={{
                  flex: 1,
                  padding: '12px',
                  border: `2px solid ${uploadMethod === 'file' ? '#1c62b9' : '#e5e5e5'}`,
                  backgroundColor: uploadMethod === 'file' ? '#e3f2fd' : 'white',
                  color: uploadMethod === 'file' ? '#1c62b9' : '#606060',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                📁 Upload File
              </button>
              <button
                onClick={() => setUploadMethod('url')}
                style={{
                  flex: 1,
                  padding: '12px',
                  border: `2px solid ${uploadMethod === 'url' ? '#1c62b9' : '#e5e5e5'}`,
                  backgroundColor: uploadMethod === 'url' ? '#e3f2fd' : 'white',
                  color: uploadMethod === 'url' ? '#1c62b9' : '#606060',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                🔗 From URL
              </button>
            </div>

            {/* File Upload Section */}
            {uploadMethod === 'file' && (
              <div>
                <label
                  style={{
                    display: 'block',
                    width: '100%',
                    padding: '40px 20px',
                    border: '2px dashed #1c62b9',
                    borderRadius: '8px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    backgroundColor: '#f8f9fa',
                    transition: 'all 0.2s'
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.currentTarget.style.backgroundColor = '#e3f2fd';
                  }}
                  onDragLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#f8f9fa';
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.currentTarget.style.backgroundColor = '#f8f9fa';
                    const file = e.dataTransfer.files[0];
                    if (file) {
                      const fakeEvent = { target: { files: [file] } };
                      handleFileSelect(fakeEvent);
                    }
                  }}
                >
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    style={{ display: 'none' }}
                  />
                  <div style={{ fontSize: '48px', marginBottom: '12px' }}>📷</div>
                  <div style={{ fontSize: '14px', color: '#606060', marginBottom: '8px' }}>
                    {selectedFile ? selectedFile.name : 'Click to upload or drag & drop'}
                  </div>
                  <div style={{ fontSize: '12px', color: '#999' }}>
                    PNG, JPG, GIF up to 5MB (auto-compressed to 800px)
                  </div>
                </label>

                {/* Preview */}
                {previewUrl && (
                  <div style={{ marginTop: '20px', textAlign: 'center' }}>
                    <p style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px' }}>
                      Preview:
                    </p>
                    <img
                      src={previewUrl}
                      alt="Preview"
                      style={{
                        width: '150px',
                        height: '150px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '4px solid #e5e5e5'
                      }}
                    />
                  </div>
                )}
              </div>
            )}

            {/* URL Upload Section */}
            {uploadMethod === 'url' && (
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                  Image URL
                </label>
                <input
                  type="url"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  placeholder="https://example.com/photo.jpg"
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #e5e5e5',
                    borderRadius: '8px',
                    fontSize: '14px'
                  }}
                />
                <p style={{ fontSize: '12px', color: '#999', marginTop: '8px' }}>
                  Enter the URL of your profile photo
                </p>

                {/* URL Preview */}
                {photoUrl && (
                  <div style={{ marginTop: '20px', textAlign: 'center' }}>
                    <p style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px' }}>
                      Preview:
                    </p>
                    <img
                      src={photoUrl}
                      alt="Preview"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                      style={{
                        width: '150px',
                        height: '150px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '4px solid #e5e5e5'
                      }}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
              <button
                onClick={handlePhotoUpload}
                disabled={loading || (uploadMethod === 'file' ? !selectedFile : !photoUrl)}
                style={{
                  flex: 1,
                  padding: '12px 24px',
                  backgroundColor: loading || (uploadMethod === 'file' ? !selectedFile : !photoUrl) ? '#ccc' : '#1c62b9',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: loading || (uploadMethod === 'file' ? !selectedFile : !photoUrl) ? 'not-allowed' : 'pointer'
                }}
              >
                {loading ? '⏳ Uploading...' : '✓ Upload Photo'}
              </button>
              <button
                onClick={closePhotoModal}
                disabled={loading}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#f5f5f5',
                  color: '#606060',
                  border: '1px solid #e5e5e5',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: loading ? 'not-allowed' : 'pointer'
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
