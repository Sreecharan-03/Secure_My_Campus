import React, { useState, useEffect, useRef } from 'react';

export default function Profile({ onNavigate }) {
  // Read user data from localStorage
  const userInfoStr = localStorage.getItem('userInfo');
  const userInfo = userInfoStr ? JSON.parse(userInfoStr) : null;



  // Profile information state
  const [name, setName] = useState(userInfo?.name || '');
  const [email, setEmail] = useState(userInfo?.email || '');
  const [phone, setPhone] = useState(userInfo?.phone || '');
  const [location, setLocation] = useState('');
  const studentId = userInfo?.email ? userInfo.email.split('@')[0] : '';

  // Profile picture state
  const [profileImage, setProfileImage] = useState(userInfo?.profileImage || '/user.png');
  const fileInputRef = useRef(null);
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [adjustingImageSrc, setAdjustingImageSrc] = useState('');
  const [zoom, setZoom] = useState(1.0);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);

  // Edit State
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(name);
  const [tempEmail, setTempEmail] = useState(email);
  const [tempPhone, setTempPhone] = useState(phone);
  const [tempLocation, setTempLocation] = useState(location);

  // Password Modal State
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [lastPasswordChangeDays, setLastPasswordChangeDays] = useState(45);

  // Route guard and profile fetch
  useEffect(() => {
    const infoStr = localStorage.getItem('userInfo');
    const info = infoStr ? JSON.parse(infoStr) : null;
    if (!info || !info.isVerified) {
      onNavigate('signin');
      return;
    }

    // Set initial values from localStorage if present
    if (info.profileImage) {
      setProfileImage(info.profileImage);
    }

    const token = info.token || info.accessToken;
    if (token) {
      fetch(`${import.meta.env.VITE_API_URL}/api/auth/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
        .then(res => res.json())
        .then(data => {
          if (data && data.name) {
            setName(data.name);
            setEmail(data.email);
            setPhone(data.phone || '');
            if (data.profileImage) {
              setProfileImage(data.profileImage);
            }
            // Update localStorage
            const updatedUserInfo = { ...info, ...data };
            localStorage.setItem('userInfo', JSON.stringify(updatedUserInfo));
          }
        })
        .catch(err => console.error(err));
    }
  }, [onNavigate]);

  // Logout Confirm State
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  // Toast Notification State
  const [toast, setToast] = useState(null);

  // Auto-clear Toast
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Handle entering edit mode
  const handleEditClick = () => {
    setTempName(name);
    setTempEmail(email);
    setTempPhone(phone);
    setTempLocation(location);
    setIsEditing(true);
  };

  // Save profile edits
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!tempName.trim()) {
      showToast('Name cannot be empty', 'error');
      return;
    }

    const infoStr = localStorage.getItem('userInfo');
    const info = infoStr ? JSON.parse(infoStr) : null;
    const token = info ? (info.token || info.accessToken) : null;

    if (!token) {
      showToast('Session expired, please log in again.', 'error');
      return;
    }

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: tempName,
          phone: tempPhone,
          profileImage: profileImage
        })
      });

      if (!res.ok) {
        throw new Error('Failed to update profile on database');
      }

      const data = await res.json();

      setName(data.name);
      setPhone(data.phone || '');
      if (data.profileImage) {
        setProfileImage(data.profileImage);
      }

      // Update localStorage
      const updatedUserInfo = { ...info, ...data };
      localStorage.setItem('userInfo', JSON.stringify(updatedUserInfo));

      setIsEditing(false);
      showToast('Profile information updated successfully!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Cancel profile edits
  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  // Trigger Toast Notification
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  // Handle password updates
  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    setPasswordError('');

    if (!currentPassword) {
      setPasswordError('Current password is required.');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New password confirmation does not match.');
      return;
    }

    // Success Simulation
    setIsPasswordModalOpen(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setLastPasswordChangeDays(0); // reset days ago
    showToast('Your security credentials have been updated.', 'success');
  };



  // Handle Profile Image upload
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setAdjustingImageSrc(imageUrl);
      setZoom(1.0);
      setOffsetX(0);
      setOffsetY(0);
      setIsAdjustModalOpen(true);
    }
  };

  const handleSaveAdjustment = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 200;
    canvas.height = 200;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, 200, 200);

      const size = Math.min(img.width, img.height);
      const xSrc = (img.width - size) / 2;
      const ySrc = (img.height - size) / 2;

      const destSize = 200 * zoom;
      const destX = (200 - destSize) / 2 + offsetX;
      const destY = (200 - destSize) / 2 + offsetY;

      ctx.drawImage(img, xSrc, ySrc, size, size, destX, destY, destSize, destSize);

      const croppedDataUrl = canvas.toDataURL('image/jpeg');
      setProfileImage(croppedDataUrl);
      setIsAdjustModalOpen(false);

      // Save to database immediately
      const infoStr = localStorage.getItem('userInfo');
      const info = infoStr ? JSON.parse(infoStr) : null;
      const token = info ? (info.token || info.accessToken) : null;

      if (token) {
        fetch(`${import.meta.env.VITE_API_URL}/api/auth/profile`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            profileImage: croppedDataUrl
          })
        })
          .then(res => res.json())
          .then(data => {
            if (data.profileImage) {
              setProfileImage(data.profileImage);
            }
            const updatedUserInfo = { ...info, ...data };
            localStorage.setItem('userInfo', JSON.stringify(updatedUserInfo));
            showToast('Profile image updated successfully!', 'success');
          })
          .catch(err => {
            console.error(err);
            showToast('Failed to save image to database', 'error');
          });
      } else {
        showToast('Profile image updated locally!', 'success');
      }
    };
    img.src = adjustingImageSrc;
  };

  // Confirm logout
  const handleLogout = () => {
    setIsLogoutConfirmOpen(false);
    showToast('Logging out... Redirecting to home.', 'info');
    localStorage.removeItem('userInfo');
    setTimeout(() => {
      onNavigate('home');
    }, 1000);
  };

  return (
    <div className="w-full pb-lg px-md md:px-gutter max-w-container-max mx-auto relative">

      {/* Back Button Section */}
      <div className="mb-lg animate-fade-up">
        <button
          className="flex items-center gap-xs text-primary font-label-md hover:gap-sm transition-all duration-300 cursor-pointer bg-transparent border-none p-0 focus:outline-none"
          onClick={() => onNavigate('home')}
        >
          <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          <span>Back</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl">

        {/* Left Column: User Overview */}
        <div className="lg:col-span-4 flex flex-col gap-lg animate-fade-up stagger-1">
          <div className="profile-card bg-surface-container-lowest rounded-xl p-xl flex flex-col items-center text-center border border-outline-variant/30">
            <div className="relative group">
              <div className="w-40 h-40 rounded-full border-4 border-primary/10 overflow-hidden mb-lg relative">
                <img
                  className="w-full h-full object-cover select-none"
                  alt="Student Portrait"
                  src={profileImage}
                />
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current.click()}
                  title="Change Avatar"
                  className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer border-none w-full h-full text-white focus:outline-none"
                >
                  <span className="material-symbols-outlined text-[32px]">photo_camera</span>
                </button>
              </div>
            </div>

            <h1 className="font-headline-lg text-headline-lg text-on-surface mb-xs select-text flex items-center justify-center gap-xs">
              {name}
              {userInfo?.isVerified && (
                <span className="material-symbols-outlined text-green-600 select-none text-[24px]">verified</span>
              )}
            </h1>
            <p className="font-body-md text-on-surface-variant mb-xl select-text">
              Student ID: {studentId}
            </p>

            <div className="w-full flex flex-col gap-md">
              {!isEditing ? (
                <>
                  <button
                    onClick={handleEditClick}
                    className="w-full bg-primary text-on-primary py-md rounded-lg font-label-md flex items-center justify-center gap-sm hover:shadow-lg transition-all active:scale-[0.98] cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]">edit</span>
                    Edit Profile
                  </button>
                  <button
                    onClick={() => setIsLogoutConfirmOpen(true)}
                    className="w-full border border-error text-error py-md rounded-lg font-label-md flex items-center justify-center gap-sm hover:bg-error/5 transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]">logout</span>
                    Logout
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-sm w-full">
                  <button
                    onClick={handleSaveProfile}
                    className="w-full bg-green-600 text-white py-md rounded-lg font-label-md flex items-center justify-center gap-sm hover:bg-green-700 transition-all active:scale-[0.98] cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]">check</span>
                    Save Changes
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    className="w-full border border-outline text-on-surface py-md rounded-lg font-label-md flex items-center justify-center gap-sm hover:bg-surface-container transition-all active:scale-[0.98] cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]">close</span>
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Detailed Information */}
        <div className="lg:col-span-8 flex flex-col gap-lg animate-fade-up stagger-2">

          {/* Information Bento Section */}
          <div className="profile-card bg-surface-container-lowest rounded-xl p-xl border border-outline-variant/30">
            <div className="flex items-center justify-between mb-xl">
              <h2 className="font-headline-md text-headline-md text-on-surface select-none">
                User Information
              </h2>
              <span className="material-symbols-outlined text-primary/40 select-none">person_outline</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-xl">
              {/* Full Name */}
              <div className="space-y-xs">
                <label className="font-label-md text-on-surface-variant flex items-center gap-xs select-none">
                  <span className="material-symbols-outlined text-[18px]">person</span> Full Name
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    className="w-full bg-surface border border-outline-variant/50 rounded-lg px-md py-xs font-body-lg text-on-surface focus:outline-none focus:border-primary transition-all"
                  />
                ) : (
                  <p className="font-body-lg text-body-lg text-on-surface font-semibold border-b border-outline-variant/20 pb-xs select-text">
                    {name}
                  </p>
                )}
              </div>

              {/* Email Address */}
              <div className="space-y-xs">
                <label className="font-label-md text-on-surface-variant flex items-center gap-xs select-none">
                  <span className="material-symbols-outlined text-[18px]">mail</span> Email Address
                </label>
                {isEditing ? (
                  <input
                    type="email"
                    value={email}
                    disabled
                    className="w-full bg-surface-container-high/40 border border-outline-variant/30 rounded-lg px-md py-xs font-body-lg text-on-surface-variant/80 cursor-not-allowed select-none"
                  />
                ) : (
                  <p className="font-body-lg text-body-lg text-on-surface font-semibold border-b border-outline-variant/20 pb-xs select-text">
                    {email}
                  </p>
                )}
              </div>

              {/* Phone Number */}
              <div className="space-y-xs">
                <label className="font-label-md text-on-surface-variant flex items-center gap-xs select-none">
                  <span className="material-symbols-outlined text-[18px]">phone</span> Phone Number
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={tempPhone}
                    onChange={(e) => setTempPhone(e.target.value)}
                    className="w-full bg-surface border border-outline-variant/50 rounded-lg px-md py-xs font-body-lg text-on-surface focus:outline-none focus:border-primary transition-all"
                  />
                ) : (
                  <p className="font-body-lg text-body-lg text-on-surface font-semibold border-b border-outline-variant/20 pb-xs select-text">
                    {phone}
                  </p>
                )}
              </div>

              {/* Campus Location */}
              <div className="space-y-xs">
                <label className="font-label-md text-on-surface-variant flex items-center gap-xs select-none">
                  <span className="material-symbols-outlined text-[18px]">location_on</span> Campus Location
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={tempLocation}
                    onChange={(e) => setTempLocation(e.target.value)}
                    className="w-full bg-surface border border-outline-variant/50 rounded-lg px-md py-xs font-body-lg text-on-surface focus:outline-none focus:border-primary transition-all"
                  />
                ) : (
                  <p className="font-body-lg text-body-lg text-on-surface font-semibold border-b border-outline-variant/20 pb-xs select-text">
                    {location}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Security Section (Compact) */}
          <div className="profile-card bg-surface-container-lowest rounded-xl p-lg border border-outline-variant/30">
            <div className="flex items-center justify-between mb-md">
              <h2 className="font-headline-md text-headline-md text-on-surface select-none">
                Security &amp; Credentials
              </h2>
              <span className="material-symbols-outlined text-primary/40 select-none">lock</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-lg items-center">
              <div className="space-y-xs">
                <label className="font-label-md text-on-surface-variant flex items-center gap-xs select-none">
                  <span className="material-symbols-outlined text-[18px]">password</span> Password
                </label>
                <div className="flex items-center justify-between border-b border-outline-variant/20 pb-xs">
                  <p className="font-body-lg text-body-lg text-on-surface tracking-widest select-none">
                    ••••••••••••
                  </p>
                  <button
                    onClick={() => setIsPasswordModalOpen(true)}
                    className="text-primary font-label-md hover:underline cursor-pointer bg-transparent border-none p-0 focus:outline-none"
                  >
                    Change
                  </button>
                </div>
              </div>

              <div className="p-sm bg-surface-container rounded-lg flex items-center gap-md">
                <span className="material-symbols-outlined text-primary select-none">security</span>
                <p className="font-caption text-on-surface-variant leading-tight select-none">
                  {lastPasswordChangeDays === 0
                    ? "Password updated just now. We recommend keeping it secure and updated."
                    : `Last changed ${lastPasswordChangeDays} days ago. We recommend updating your password every 90 days for campus security.`}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PASSWORD CHANGE MODAL */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-md bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/30 p-xl w-full max-w-[480px] shadow-2xl animate-fade-up">
            <div className="flex justify-between items-center mb-lg">
              <h3 className="font-headline-md text-headline-md text-on-surface">Change Password</h3>
              <button
                onClick={() => setIsPasswordModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface bg-transparent border-none p-1 rounded-full cursor-pointer hover:bg-surface-container-high transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-md">
              <div className="flex flex-col gap-xs">
                <label className="font-label-md text-on-surface-variant">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-surface border border-outline-variant/50 rounded-lg px-md py-sm focus:outline-none focus:border-primary font-body-md"
                />
              </div>

              <div className="flex flex-col gap-xs">
                <label className="font-label-md text-on-surface-variant">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-surface border border-outline-variant/50 rounded-lg px-md py-sm focus:outline-none focus:border-primary font-body-md"
                />
              </div>

              <div className="flex flex-col gap-xs">
                <label className="font-label-md text-on-surface-variant">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-surface border border-outline-variant/50 rounded-lg px-md py-sm focus:outline-none focus:border-primary font-body-md"
                />
              </div>

              {passwordError && (
                <div className="p-sm bg-error-container/30 border border-error/10 text-error rounded-lg flex items-center gap-xs font-caption text-caption">
                  <span className="material-symbols-outlined text-[18px]">error</span>
                  <span>{passwordError}</span>
                </div>
              )}

              <div className="flex gap-sm justify-end mt-md">
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(false)}
                  className="px-lg py-md border border-outline text-on-surface rounded-lg font-label-md hover:bg-surface-container transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-lg py-md bg-primary text-on-primary rounded-lg font-label-md hover:bg-primary-container transition-all active:scale-[0.98] cursor-pointer"
                >
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADJUST PROFILE PHOTO MODAL */}
      {isAdjustModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-md bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/30 p-xl w-full max-w-[420px] shadow-2xl animate-fade-up">
            <div className="flex justify-between items-center mb-lg">
              <h3 className="font-headline-md text-headline-md text-on-surface">Adjust Profile Photo</h3>
              <button
                onClick={() => setIsAdjustModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface bg-transparent border-none p-1 rounded-full cursor-pointer hover:bg-surface-container-high transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="flex flex-col gap-lg items-center">
              {/* Circular Preview Area */}
              <div className="w-40 h-40 rounded-full border-4 border-primary/10 overflow-hidden relative bg-surface-container shadow-inner">
                <img
                  className="w-full h-full object-cover select-none pointer-events-none origin-center"
                  style={{
                    transform: `scale(${zoom}) translate(${offsetX}px, ${offsetY}px)`,
                  }}
                  alt="Adjusting Avatar"
                  src={adjustingImageSrc}
                />
              </div>

              {/* Adjust sliders */}
              <div className="w-full space-y-md">
                <div className="flex flex-col gap-xs">
                  <label className="font-label-md text-on-surface-variant flex justify-between">
                    <span>Zoom</span>
                    <span className="font-mono">{zoom.toFixed(1)}x</span>
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="0.1"
                    value={zoom}
                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                    className="w-full accent-primary"
                  />
                </div>

                <div className="flex flex-col gap-xs">
                  <label className="font-label-md text-on-surface-variant flex justify-between">
                    <span>Move Horizontally</span>
                    <span className="font-mono">{offsetX}px</span>
                  </label>
                  <input
                    type="range"
                    min="-100"
                    max="100"
                    step="1"
                    value={offsetX}
                    onChange={(e) => setOffsetX(parseInt(e.target.value))}
                    className="w-full accent-primary"
                  />
                </div>

                <div className="flex flex-col gap-xs">
                  <label className="font-label-md text-on-surface-variant flex justify-between">
                    <span>Move Vertically</span>
                    <span className="font-mono">{offsetY}px</span>
                  </label>
                  <input
                    type="range"
                    min="-100"
                    max="100"
                    step="1"
                    value={offsetY}
                    onChange={(e) => setOffsetY(parseInt(e.target.value))}
                    className="w-full accent-primary"
                  />
                </div>
              </div>

              <div className="flex gap-sm justify-end w-full mt-md">
                <button
                  onClick={() => setIsAdjustModalOpen(false)}
                  className="px-lg py-md border border-outline text-on-surface rounded-lg font-label-md hover:bg-surface-container transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveAdjustment}
                  className="px-lg py-md bg-primary text-on-primary rounded-lg font-label-md hover:bg-primary-container transition-all active:scale-[0.98] cursor-pointer"
                >
                  Save Photo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LOGOUT CONFIRMATION MODAL */}
      {isLogoutConfirmOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-md bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/30 p-xl w-full max-w-[400px] shadow-2xl text-center animate-fade-up">
            <span className="material-symbols-outlined text-[48px] text-error mb-md select-none">
              warning
            </span>
            <h3 className="font-headline-md text-headline-md text-on-surface mb-sm">Confirm Logout</h3>
            <p className="font-body-md text-on-surface-variant mb-lg">
              Are you sure you want to log out of Secure My Campus? You will need to sign in again to access secure features.
            </p>

            <div className="flex gap-sm justify-center">
              <button
                onClick={() => setIsLogoutConfirmOpen(false)}
                className="px-lg py-md border border-outline text-on-surface rounded-lg font-label-md hover:bg-surface-container transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleLogout}
                className="px-lg py-md bg-error text-white rounded-lg font-label-md hover:bg-red-700 transition-all active:scale-[0.98] cursor-pointer border-none"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FLOATING TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed bottom-lg right-lg z-[200] flex items-center gap-sm bg-inverse-surface text-inverse-on-surface px-lg py-md rounded-xl shadow-2xl border border-outline-variant/20 animate-fade-in">
          <span className={`material-symbols-outlined ${toast.type === 'error' ? 'text-error' : toast.type === 'info' ? 'text-secondary' : 'text-tertiary'
            } select-none`}>
            {toast.type === 'error' ? 'error' : toast.type === 'info' ? 'info' : 'check_circle'}
          </span>
          <span className="font-label-md">{toast.message}</span>
        </div>
      )}

    </div>
  );
}
    </div >
  );
}
