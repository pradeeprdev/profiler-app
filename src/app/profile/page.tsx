'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  ImportedDraftPayload,
  SmartImportModal,
} from '../../components/SmartImportModal';
import { UserAuthGuard } from '../../components/UserAuthGuard';
import { UserShell } from '../../components/UserShell';
import { apiFetch } from '../../lib/api';
import { AuthenticatedUser, ProfileVisibility } from '../../shared/types';
import {
  ALLOWED_AVATAR_MIME_TYPES,
  MAX_AVATAR_SIZE_BYTES,
  updateProfileSchema,
  updateSelfAccountSchema,
} from '../../shared/validation';

interface ProfileRecord {
  displayName: string;
  headline: string | null;
  bio: string | null;
  location: string | null;
  website: string | null;
  visibility: ProfileVisibility;
  showEmail: boolean;
  showPhone: boolean;
  experiences?: Array<{
    id: string;
    title: string;
    organization: string;
    startDate: string;
    endDate: string | null;
    isCurrent: boolean;
  }>;
  educations?: Array<{
    id: string;
    institution: string;
    degree: string;
    startYear: number;
    endYear: number | null;
  }>;
  skills?: Array<{ id: string; name: string }>;
  certifications?: Array<{ id: string; name: string; issuer: string }>;
}

function ProfileEditor({
  user,
  refreshUser,
}: {
  user: AuthenticatedUser;
  refreshUser: () => Promise<void>;
}) {
  const [fullName, setFullName] = useState(user.fullName);
  const [username, setUsername] = useState(user.username);
  const [phone, setPhone] = useState(user.phone || '');
  const [designation, setDesignation] = useState(user.designation || '');
  const [department, setDepartment] = useState(user.department || '');

  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [website, setWebsite] = useState('');
  const [visibility, setVisibility] = useState<ProfileVisibility>(
    ProfileVisibility.PUBLIC,
  );
  const [showEmail, setShowEmail] = useState(false);
  const [showPhone, setShowPhone] = useState(false);

  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [profileDetails, setProfileDetails] = useState<ProfileRecord | null>(null);

  const loadProfile = useCallback(() => {
    apiFetch<ProfileRecord>('/profiles/me')
      .then((p) => {
        setProfileDetails(p);
        setHeadline(p.headline || '');
        setBio(p.bio || '');
        setLocation(p.location || '');
        setWebsite(p.website || '');
        setVisibility(p.visibility);
        setShowEmail(p.showEmail);
        setShowPhone(p.showPhone);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  async function handleApplyImport(
    payload: Omit<ImportedDraftPayload, 'sourceType' | 'sourceSummary'>,
  ) {
    const updated = await apiFetch<ProfileRecord>('/profiles/me/import/apply', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setProfileDetails(updated);
    if (payload.fullName) setFullName(payload.fullName);
    if (payload.headline) {
      setHeadline(payload.headline);
      setDesignation(payload.headline);
    }
    if (payload.bio) setBio(payload.bio);
    if (payload.location) setLocation(payload.location);
    if (payload.phone) setPhone(payload.phone);
    if (payload.website) setWebsite(payload.website);
    await refreshUser();
    setStatusMsg('Profile auto-filled from imported resume / website.');
  }

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setStatusMsg(null);

    if (
      !ALLOWED_AVATAR_MIME_TYPES.includes(
        file.type as (typeof ALLOWED_AVATAR_MIME_TYPES)[number],
      )
    ) {
      setErrorMsg('Please select a JPEG, PNG, or WEBP image.');
      return;
    }
    if (file.size > MAX_AVATAR_SIZE_BYTES) {
      setErrorMsg('Profile image must be 5 MB or smaller.');
      return;
    }

    setUploadingAvatar(true);
    try {
      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Failed to read image file'));
        reader.readAsDataURL(file);
      });

      await apiFetch('/files/avatar/upload', {
        method: 'POST',
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type,
          dataBase64,
        }),
      });
      await refreshUser();
      setStatusMsg('Profile image uploaded to Cloudflare R2.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function handleRemoveAvatar() {
    setErrorMsg(null);
    setUploadingAvatar(true);
    try {
      await apiFetch('/files/avatar', { method: 'DELETE' });
      await refreshUser();
      setStatusMsg('Profile image removed.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to remove image');
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function handleSaveAll(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);

    const selfParsed = updateSelfAccountSchema.safeParse({
      fullName,
      username,
      phone: phone || null,
      designation: designation || null,
      department: department || null,
    });
    if (!selfParsed.success) {
      setErrorMsg('Please verify your name, username, and contact fields.');
      return;
    }

    const profParsed = updateProfileSchema.safeParse({
      displayName: fullName,
      headline: headline || null,
      bio: bio || null,
      location: location || null,
      website: website || null,
    });
    if (!profParsed.success) {
      setErrorMsg('Please verify your professional profile / website URL.');
      return;
    }

    setSaving(true);
    try {
      await apiFetch('/users/me', {
        method: 'PATCH',
        body: JSON.stringify(selfParsed.data),
      });
      await apiFetch('/profiles/me', {
        method: 'PATCH',
        body: JSON.stringify(profParsed.data),
      });
      await apiFetch('/profiles/me/privacy', {
        method: 'PATCH',
        body: JSON.stringify({ visibility, showEmail, showPhone }),
      });
      await refreshUser();
      setStatusMsg('Profile saved.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Profile &amp; Identity
          </h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Update your personal details, avatar, job information, and privacy.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setImportOpen(true)}
          className="rounded-md bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700 shrink-0"
        >
          Auto-Fill from Resume / Website
        </button>
      </div>

      {errorMsg ? (
        <div className="rounded-md border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-300">
          {errorMsg}
        </div>
      ) : null}
      {statusMsg ? (
        <div className="rounded-md border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-300">
          {statusMsg}
        </div>
      ) : null}

      {/* Avatar Upload Card */}
      <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.fullName}
              className="h-16 w-16 rounded-full object-cover border border-slate-200 dark:border-zinc-700"
            />
          ) : (
            <div className="h-16 w-16 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-lg font-semibold flex items-center justify-center">
              {user.fullName.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div>
            <h2 className="text-sm font-semibold">Profile Image</h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              JPEG, PNG, or WEBP up to 5 MB. Stored securely in Cloudflare R2.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label className="cursor-pointer rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:hover:bg-zinc-700">
            {uploadingAvatar ? 'Uploading...' : 'Upload photo'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleAvatarChange}
              disabled={uploadingAvatar}
              className="hidden"
            />
          </label>
          {user.avatarUrl ? (
            <button
              type="button"
              onClick={handleRemoveAvatar}
              disabled={uploadingAvatar}
              className="rounded-md border border-rose-200 dark:border-rose-900 px-3 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
            >
              Remove
            </button>
          ) : null}
        </div>
      </div>

      {/* Main Profile Form */}
      <form
        onSubmit={handleSaveAll}
        className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-5"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium">Full name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">Phone number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">
              Job title / Designation
            </label>
            <input
              type="text"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">Department</label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium">Headline</label>
          <input
            type="text"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder="Senior Systems Engineer building scalable products"
            className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium">Bio</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium">Website</label>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://example.com"
              className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">Profile visibility</label>
            <select
              value={visibility}
              onChange={(e) =>
                setVisibility(e.target.value as ProfileVisibility)
              }
              className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
            >
              <option value={ProfileVisibility.PUBLIC}>Public</option>
              <option value={ProfileVisibility.CONNECTIONS_ONLY}>
                Connections Only
              </option>
              <option value={ProfileVisibility.PRIVATE}>Private</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-6 text-xs">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={showEmail}
              onChange={(e) => setShowEmail(e.target.checked)}
            />
            Show email on public profile
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={showPhone}
              onChange={(e) => setShowPhone(e.target.checked)}
            />
            Show phone on public profile
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>

      {/* Imported / Structured Experience, Education & Skills */}
      {profileDetails &&
      ((profileDetails.experiences?.length || 0) > 0 ||
        (profileDetails.educations?.length || 0) > 0 ||
        (profileDetails.skills?.length || 0) > 0 ||
        (profileDetails.certifications?.length || 0) > 0) ? (
        <div className="grid gap-4 md:grid-cols-2">
          {profileDetails.experiences && profileDetails.experiences.length > 0 ? (
            <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-2">
              <h2 className="text-sm font-semibold">Experience</h2>
              <div className="space-y-2 text-xs">
                {profileDetails.experiences.map((exp) => (
                  <div key={exp.id} className="border-b border-slate-100 dark:border-zinc-800 pb-2 last:border-0">
                    <p className="font-medium">{exp.title} — {exp.organization}</p>
                    <p className="text-slate-500">{exp.startDate} – {exp.isCurrent ? 'Present' : exp.endDate}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {profileDetails.educations && profileDetails.educations.length > 0 ? (
            <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-2">
              <h2 className="text-sm font-semibold">Education</h2>
              <div className="space-y-2 text-xs">
                {profileDetails.educations.map((ed) => (
                  <div key={ed.id} className="border-b border-slate-100 dark:border-zinc-800 pb-2 last:border-0">
                    <p className="font-medium">{ed.degree}</p>
                    <p className="text-slate-500">{ed.institution} ({ed.startYear}{ed.endYear ? `–${ed.endYear}` : ''})</p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {profileDetails.skills && profileDetails.skills.length > 0 ? (
            <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-2">
              <h2 className="text-sm font-semibold">Skills</h2>
              <div className="flex flex-wrap gap-1.5">
                {profileDetails.skills.map((sk) => (
                  <span key={sk.id} className="rounded-full bg-slate-100 dark:bg-zinc-800 px-2.5 py-0.5 text-xs">
                    {sk.name}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          {profileDetails.certifications && profileDetails.certifications.length > 0 ? (
            <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-2">
              <h2 className="text-sm font-semibold">Certifications</h2>
              <div className="space-y-1 text-xs">
                {profileDetails.certifications.map((c) => (
                  <p key={c.id}>{c.name} — <span className="text-slate-500">{c.issuer}</span></p>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      <SmartImportModal
        open={importOpen}
        targetLabel="Profile"
        onClose={() => setImportOpen(false)}
        onApply={handleApplyImport}
      />
    </div>
  );
}

export default function UserProfilePage() {
  return (
    <UserAuthGuard>
      {(user, refreshUser) => (
        <UserShell user={user}>
          <ProfileEditor user={user} refreshUser={refreshUser} />
        </UserShell>
      )}
    </UserAuthGuard>
  );
}
