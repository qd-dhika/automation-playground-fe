import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getProfile, updateProfile, changePassword, uploadAvatar } from '../api/profile';
import { useAuthStore } from '../store/auth';
import { Spinner } from '../components/Spinner';
import { useToast } from '../store/toast';
import { apiError } from '../lib/format';

const AVATAR_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

export function ProfilePage() {
  const queryClient = useQueryClient();
  const { setAuth, accessToken, refreshToken } = useAuthStore();
  const toast = useToast((s) => s.show);
  const [avatarError, setAvatarError] = useState('');

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: getProfile,
  });

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [editSuccess, setEditSuccess] = useState('');
  const [editError, setEditError] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Pre-fill form with current profile values when loaded.
  // Keyed on these two fields only: a new avatar must not overwrite unsaved edits.
  const isDemo = !!profile?.isDemo;
  const savedName = profile?.name;
  const savedEmail = profile?.email;
  useEffect(() => {
    // The form is a local copy of the saved profile, filled in once it has loaded
    /* eslint-disable react-hooks/set-state-in-effect */
    if (savedName !== undefined) setName(savedName);
    if (savedEmail !== undefined) setEmail(savedEmail);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [savedName, savedEmail]);

  const updateMutation = useMutation({
    // The email of a shared demo account is fixed, so it is not sent at all
    mutationFn: () => updateProfile({ name: name || undefined, email: isDemo ? undefined : email || undefined }),
    onSuccess: (data) => {
      queryClient.setQueryData(['profile'], data);
      // Also update Zustand auth store so navbar reflects new name/email
      if (accessToken && refreshToken) {
        setAuth(
          { id: data.id, name: data.name, email: data.email, role: data.role as 'user' | 'admin', isDemo: data.isDemo },
          accessToken,
          refreshToken
        );
      }
      setEditSuccess('Profile updated successfully!');
      toast('Profile saved');
      setEditError('');
      setTimeout(() => setEditSuccess(''), 3000);
    },
    onError: (err: { response?: { data?: { error?: string } } }) => {
      setEditError(err.response?.data?.error || 'Failed to update profile');
      setEditSuccess('');
    },
  });

  const passwordMutation = useMutation({
    mutationFn: () => changePassword(currentPassword, newPassword),
    onSuccess: () => {
      setPasswordSuccess('Password changed successfully!');
      setPasswordError('');
      setCurrentPassword('');
      setNewPassword('');
      setTimeout(() => setPasswordSuccess(''), 3000);
    },
    onError: (err: { response?: { data?: { error?: string } } }) => {
      setPasswordError(err.response?.data?.error || 'Failed to change password');
      setPasswordSuccess('');
    },
  });

  const avatarMutation = useMutation({
    mutationFn: uploadAvatar,
    onSuccess: (data) => {
      queryClient.setQueryData(['profile'], data);
      toast('Avatar updated');
    },
    onError: (err) => setAvatarError(apiError(err, 'Failed to upload avatar')),
  });

  function handleAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!AVATAR_TYPES.includes(file.type)) return setAvatarError('Only JPG, PNG or WebP images are allowed');
    if (file.size > MAX_AVATAR_BYTES) return setAvatarError('Image must be 2 MB or smaller');
    setAvatarError('');
    avatarMutation.mutate(file);
  }

  if (isLoading) return <Spinner />;
  if (!profile) return <p data-testid="error-message" className="alert-error">Failed to load profile.</p>;

  return (
    <div data-testid="profile-page" className="max-w-2xl mx-auto space-y-6">
      <h1 className="page-title">My Profile</h1>

      {/* Current Profile Info */}
      <div className="card p-5 md:p-6">
        <h2 className="font-semibold mb-4">Personal Information</h2>
        <div className="mb-4 flex flex-wrap items-center gap-4">
          <div data-testid="profile-avatar" className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-slate-100 text-2xl font-bold text-slate-600">
            {profile.avatarUrl
              ? <img src={profile.avatarUrl} alt="Your avatar" className="h-full w-full object-cover" />
              : profile.name.charAt(0).toUpperCase()}
          </div>
          <label className="btn-soft cursor-pointer">
            {avatarMutation.isPending ? 'Uploading...' : 'Change photo'}
            <input
              type="file"
              accept={AVATAR_TYPES.join(',')}
              data-testid="avatar-input"
              onChange={handleAvatar}
              disabled={avatarMutation.isPending || (isDemo && profile.role === 'admin')}
              className="sr-only"
            />
          </label>
          <span className="text-xs text-slate-500">JPG, PNG or WebP, max 2 MB</span>
        </div>
        {avatarError && <p data-testid="avatar-error" className="alert-error mb-3">{avatarError}</p>}
        <div className="space-y-2 mb-6">
          <p className="text-sm wrap-anywhere">
            <span className="font-medium text-muted">Name: </span>
            <span data-testid="profile-name">{profile.name}</span>
          </p>
          <p className="text-sm wrap-anywhere">
            <span className="font-medium text-muted">Email: </span>
            <span data-testid="profile-email">{profile.email}</span>
          </p>
          <p className="text-sm wrap-anywhere">
            <span className="font-medium text-muted">Role: </span>
            <span data-testid="profile-role">{profile.role}</span>
          </p>
        </div>

        <h3 className="font-medium mb-3">Edit Profile</h3>
        {isDemo && (
          <p data-testid="demo-account-notice" className="mb-3 rounded-xl bg-[#f8eecb] px-4 py-3 text-sm text-[#7a5a0a]">
            This is a shared demo account, so its email and password cannot be changed.
          </p>
        )}
        {editSuccess && (
          <p data-testid="edit-profile-success" className="alert-success mb-3">
            {editSuccess}
          </p>
        )}
        {editError && (
          <p data-testid="edit-profile-error" className="alert-error mb-3">
            {editError}
          </p>
        )}
        <div className="space-y-3">
          <div>
            <label className="label">Name</label>
            <input
              type="text"
              data-testid="edit-name-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input"
            />
          </div>
          <div>
            <label className="label">Email</label>
            <input
              type="email"
              data-testid="edit-email-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isDemo}
              className="input disabled:bg-slate-100 disabled:text-slate-500"
            />
          </div>
          <button
            onClick={() => updateMutation.mutate()}
            disabled={updateMutation.isPending || (!name && (isDemo || !email))}
            data-testid="edit-profile-btn"
            className="btn-primary"
          >
            {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Change Password */}
      <div className="card p-5 md:p-6">
        <h2 className="font-semibold mb-4">Change Password</h2>
        {passwordSuccess && (
          <p data-testid="change-password-success" className="alert-success mb-3">
            {passwordSuccess}
          </p>
        )}
        {passwordError && (
          <p data-testid="change-password-error" className="alert-error mb-3">
            {passwordError}
          </p>
        )}
        <div className="space-y-3">
          <div>
            <label className="label">Current Password</label>
            <input
              type="password"
              data-testid="current-password-input"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              disabled={isDemo}
              className="input disabled:bg-slate-100"
            />
          </div>
          <div>
            <label className="label">New Password</label>
            <input
              type="password"
              data-testid="new-password-input"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min. 8 characters"
              disabled={isDemo}
              className="input disabled:bg-slate-100"
            />
          </div>
          <button
            onClick={() => passwordMutation.mutate()}
            disabled={isDemo || passwordMutation.isPending || !currentPassword || newPassword.length < 8}
            data-testid="change-password-btn"
            className="btn-primary"
          >
            {passwordMutation.isPending ? 'Changing...' : 'Change Password'}
          </button>
        </div>
      </div>
    </div>
  );
}
