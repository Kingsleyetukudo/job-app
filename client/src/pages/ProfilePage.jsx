import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader';
import Panel from '../components/common/Panel';
import TextField from '../components/common/TextField';
import { profileService } from '../services/profileService';

const ProfilePage = () => {
  const [loading, setLoading] = useState(false);
  const [resumeFileName, setResumeFileName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const [profile, setProfile] = useState({
    targetRole: '',
    skills: '',
    yearsExperience: '',
    preferredLocations: '',
    summary: '',
    resumeText: ''
  });

  useEffect(() => {
    profileService
      .get()
      .then((data) =>
        setProfile({
          targetRole: data.targetRole || '',
          skills: (data.skills || []).join(', '),
          yearsExperience: data.yearsExperience?.toString() || '',
          preferredLocations: (data.preferredLocations || []).join(', '),
          summary: data.summary || '',
          resumeText: data.resumeText || ''
        })
      )
      .then(() => profileService.get().then((data) => setResumeFileName(data.resumeFileName || '')))
      .catch(() => {});
  }, []);

  const updateField = (field, value) => setProfile((prev) => ({ ...prev, [field]: value }));

  const handleSave = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (profile.targetRole && profile.targetRole.trim().length < 2) nextErrors.targetRole = 'Enter at least 2 characters.';
    if (profile.yearsExperience && Number.isNaN(Number(profile.yearsExperience))) nextErrors.yearsExperience = 'Enter a valid number.';
    if (profile.summary && profile.summary.trim().length < 20) nextErrors.summary = 'Summary should be at least 20 characters.';
    if (profile.resumeText && profile.resumeText.trim().length < 50) nextErrors.resumeText = 'Resume text should be at least 50 characters.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setLoading(true);
    try {
      const payload = {
        targetRole: profile.targetRole.trim(),
        skills: profile.skills
          .split(',')
          .map((skill) => skill.trim())
          .filter(Boolean),
        yearsExperience: profile.yearsExperience ? Number(profile.yearsExperience) : 0,
        preferredLocations: profile.preferredLocations
          .split(',')
          .map((loc) => loc.trim())
          .filter(Boolean),
        summary: profile.summary,
        resumeText: profile.resumeText
      };
      await profileService.update(payload);
      toast.success('Profile saved');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const data = await profileService.uploadResume(file);
      setResumeFileName(data.resumeFileName || file.name);
      toast.success('Resume uploaded');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload resume');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async () => {
    try {
      const response = await profileService.downloadResume();
      const blobUrl = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = resumeFileName || 'resume.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to download resume');
    }
  };

  return (
    <div className="stack-lg">
      <PageHeader
        eyebrow="Profile"
        title="Role & Skill Profile"
        description="Set your target role and skills to improve job matches and tailoring."
      />

      <Panel>
        <form className="form-grid" onSubmit={handleSave}>
          <TextField
            label="Target Role"
            value={profile.targetRole}
            onChange={(v) => {
              updateField('targetRole', v);
              if (errors.targetRole) setErrors((prev) => ({ ...prev, targetRole: '' }));
            }}
            error={errors.targetRole}
            helper="Example: Backend Engineer"
          />
          <TextField
            label="Skills (comma-separated)"
            value={profile.skills}
            onChange={(v) => updateField('skills', v)}
            placeholder="React, Node.js, SQL"
          />
          <TextField
            label="Years of Experience"
            value={profile.yearsExperience}
            onChange={(v) => updateField('yearsExperience', v)}
            placeholder="5"
            error={errors.yearsExperience}
          />
          <TextField
            label="Preferred Locations (comma-separated)"
            value={profile.preferredLocations}
            onChange={(v) => updateField('preferredLocations', v)}
            placeholder="Remote, New York, London"
          />
          <TextField
            label="Professional Summary"
            value={profile.summary}
            onChange={(v) => updateField('summary', v)}
            multiline
            error={errors.summary}
            helper="Aim for 2 to 4 lines. Focus on impact and role alignment."
          />
          <TextField
            label="Base Resume Text"
            value={profile.resumeText}
            onChange={(v) => updateField('resumeText', v)}
            multiline
            error={errors.resumeText}
            helper="Paste your latest resume content."
          />
          <label className="field">
            <span>Upload Resume PDF</span>
            <input type="file" accept="application/pdf" onChange={handleUpload} />
          </label>
          {resumeFileName ? (
            <button className="ghost-btn" type="button" onClick={handleDownload} disabled={uploading}>
              Download {resumeFileName}
            </button>
          ) : null}
          <button className="solid-btn" type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </Panel>
    </div>
  );
};

export default ProfilePage;
