import { useState } from 'react';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader';
import Panel from '../components/common/Panel';
import TextField from '../components/common/TextField';
import { aiService } from '../services/aiService';

const TailorPage = () => {
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleTailor = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!resumeText.trim() || resumeText.trim().length < 50) nextErrors.resumeText = 'Resume text should be at least 50 characters.';
    if (!jobDescription.trim() || jobDescription.trim().length < 50) nextErrors.jobDescription = 'Job description should be at least 50 characters.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setLoading(true);
    try {
      const response = await aiService.tailorResume({ resumeText, jobDescription });
      setResult(response);
      toast.success('Resume tailored');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Tailoring failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="stack-lg">
      <PageHeader
        eyebrow="AI Assistant"
        title="Tailor Resume for Role"
        description="Paste your resume and the job description to generate a targeted draft."
      />

      <section className="split-grid">
        <Panel>
          <h2>Tailoring Inputs</h2>
          <form onSubmit={handleTailor} className="form-grid">
            <TextField
              label="Current Resume Text"
              value={resumeText}
              onChange={(v) => {
                setResumeText(v);
                if (errors.resumeText) setErrors((prev) => ({ ...prev, resumeText: '' }));
              }}
              multiline
              error={errors.resumeText}
            />
            <TextField
              label="Job Description"
              value={jobDescription}
              onChange={(v) => {
                setJobDescription(v);
                if (errors.jobDescription) setErrors((prev) => ({ ...prev, jobDescription: '' }));
              }}
              multiline
              error={errors.jobDescription}
            />
            <button className="solid-btn" type="submit" disabled={loading}>
              {loading ? 'Generating...' : 'Generate Tailored Draft'}
            </button>
          </form>
        </Panel>

        <Panel>
          <h2>Output</h2>
          {!result ? <p className="muted">Your tailored content will appear here.</p> : null}
          {result ? <pre className="result-block">{result.tailoredResume}</pre> : null}
          {result?.suggestions?.length ? (
            <ul className="result-list">
              {result.suggestions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : null}
        </Panel>
      </section>
    </div>
  );
};

export default TailorPage;
