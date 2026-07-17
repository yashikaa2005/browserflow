import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, User, Key, Moon, Sparkles, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';

export const Settings = () => {
  const { user, login, token } = useAuth();
  
  // Profile state
  const [name, setName] = useState(user?.name || '');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState('');

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwLoading, setPwLoading] = useState(false);
  const [pwSuccess, setPwSuccess] = useState(false);
  const [pwError, setPwError] = useState('');

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setProfileLoading(true);
    setProfileSuccess(false);
    setProfileError('');
    try {
      const response = await api.put('/auth/me', { name });
      // Update local context user
      const updatedUser = response.data.data.user;
      login(token, updatedUser);
      setProfileSuccess(true);
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setProfileLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) return;
    if (newPassword !== confirmPassword) {
      setPwError('New passwords do not match');
      return;
    }
    setPwLoading(true);
    setPwSuccess(false);
    setPwError('');
    try {
      await api.put('/auth/change-password', { currentPassword, newPassword });
      setPwSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPwError(err.response?.data?.message || 'Failed to change password');
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-8 text-gray-100">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Account Settings</h1>
        <p className="text-gray-400 mt-1">Manage your account profile, security, and preferences</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Info */}
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <User className="w-5 h-5 mr-2 text-blue-400" />
              Profile Details
            </CardTitle>
            <CardDescription className="text-gray-450">
              Update your account name and view details.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleUpdateProfile}>
            <CardContent className="space-y-4">
              {profileError && (
                <div className="bg-red-500/10 text-red-500 text-sm p-3 rounded-lg border border-red-500/20">
                  {profileError}
                </div>
              )}
              {profileSuccess && (
                <div className="bg-green-500/10 text-green-400 text-sm p-3 rounded-lg border border-green-500/20 flex items-center">
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Profile updated successfully!
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="bg-gray-950/60 border-gray-850 text-gray-500 cursor-not-allowed"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-gray-950 border-gray-850"
                  required
                />
              </div>

              <Button type="submit" disabled={profileLoading} className="bg-blue-600 hover:bg-blue-700 text-white w-full">
                {profileLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Save Changes
              </Button>
            </CardContent>
          </form>
        </Card>

        {/* Change Password */}
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <Key className="w-5 h-5 mr-2 text-yellow-400" />
              Security
            </CardTitle>
            <CardDescription className="text-gray-450">
              Update your account password.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleChangePassword}>
            <CardContent className="space-y-4">
              {pwError && (
                <div className="bg-red-500/10 text-red-500 text-sm p-3 rounded-lg border border-red-500/20">
                  {pwError}
                </div>
              )}
              {pwSuccess && (
                <div className="bg-green-500/10 text-green-400 text-sm p-3 rounded-lg border border-green-500/20 flex items-center">
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Password changed successfully!
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="currentPassword">Current Password</Label>
                <Input
                  id="currentPassword"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="bg-gray-950 border-gray-850"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="newPassword">New Password</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="bg-gray-950 border-gray-850"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="bg-gray-950 border-gray-850"
                  required
                />
              </div>

              <Button type="submit" disabled={pwLoading} className="bg-blue-600 hover:bg-blue-700 text-white w-full">
                {pwLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Change Password
              </Button>
            </CardContent>
          </form>
        </Card>
      </div>

      {/* Theme Settings */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-lg flex items-center">
            <Moon className="w-5 h-5 mr-2 text-purple-400" />
            Appearance
          </CardTitle>
          <CardDescription className="text-gray-450">
            Customize the look and feel of BrowserFlow.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-950 border border-gray-850 rounded-xl">
            <div className="space-y-1">
              <h4 className="font-semibold text-sm">Theme Preference</h4>
              <p className="text-xs text-gray-500">BrowserFlow is optimized exclusively for sleek dark environments.</p>
            </div>
            <Badge className="bg-purple-500/10 text-purple-400 border border-purple-500/20 py-1 px-3">
              Dark Mode Only
            </Badge>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-950 border border-gray-850 rounded-xl">
            <div className="space-y-1">
              <h4 className="font-semibold text-sm flex items-center">
                <Sparkles className="w-4 h-4 mr-1.5 text-blue-400" />
                Aesthetic Accents
              </h4>
              <p className="text-xs text-gray-500">Enable advanced CSS layouts, glassmorphism, and hardware animations.</p>
            </div>
            <Badge className="bg-green-500/10 text-green-400 border border-green-500/20 py-1 px-3">
              Active
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
