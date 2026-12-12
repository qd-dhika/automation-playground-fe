import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getProfile, updateProfile, changePassword } from '../api/profile';
import { useAuthStore } from '../store/auth';
import { Spinner } from '../components/Spinner';

export function ProfilePage() {
  const queryClient = useQueryClient();
  const { setAuth, accessToken, refreshToken } = useAuthStore();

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

  // Pre-fill form with current profile values when loaded
  useEffect(() => {
    if (profile) {
      setName(profile.name);
      setEmail(profile.email);
    }
  }, [profile]);

  const updateMutation = useMutation({
    mutationFn: () => updateProfile({ name: name || undefined, email: email || undefined }),
    onSuccess: (data) => {
      queryClient.setQueryData(['profile'], data);
      // Also update Zustand auth store so navbar reflects new name/email
      if (accessToken && refreshToken) {
        setAuth(
          { id: data.id, name: data.name, email: data.email, role: data.role as 'user' | 'admin' },
          accessToken,
          refreshToken
        );
      }
      setEditSuccess('Profile updated successfully!');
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

  if (isLoading) return <Spinner />;
  if (!profile) return <p data-testid="error-message" className="alert-error">Failed to load profile.</p>;

  return (
    <div data-testid="profile-page" className="max-w-2xl mx-auto space-y-8">
      <h1 className="page-title">My Profile</h1>

      {/* Current Profile Info */}
      <div className="card p-6 md:p-8">
        <h2 className="font-semibold text-gray-700 mb-4">Personal Information</h2>
        <div className="space-y-2 mb-6">
          <p className="text-sm text-gray-600">
            <span className="font-medium text-gray-500">Name: </span>
            <span data-testid="profile-name">{profile.name}</span>
          </p>
          <p className="text-sm text-gray-600">
            <span className="font-medium text-gray-500">Email: </span>
            <span data-testid="profile-email">{profile.email}</span>
          </p>
          <p className="text-sm text-gray-600">
            <span className="font-medium text-gray-500">Role: </span>
            <span data-testid="profile-role">{profile.role}</span>
          </p>
        </div>

        <h3 className="font-medium text-gray-700 mb-3">Edit Profile</h3>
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
              className="input"
            />
          </div>
          <button
            onClick={() => updateMutation.mutate()}
            disabled={updateMutation.isPending || (!name && !email)}
            data-testid="edit-profile-btn"
            className="btn-primary"
          >
            {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Change Password */}
      <div className="card p-6 md:p-8">
        <h2 className="font-semibold text-gray-700 mb-4">Change Password</h2>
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
              className="input"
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
              className="input"
            />
          </div>
          <button
            onClick={() => passwordMutation.mutate()}
            disabled={passwordMutation.isPending || !currentPassword || newPassword.length < 8}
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
