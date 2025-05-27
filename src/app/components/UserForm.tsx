'use client';
import { useState } from 'react';

export default function UserForm() {
  const [form, setForm] = useState({
    username: '',
    name: '',
    email: '',
    phone: '',
    address: '',
    experiences: [
      { duration: '', title: '', organization: '', description: '' }
    ],
    skills: [{ name: '', rating: '' }],
    projects: [{ name: '', description: '', duration: '' }],
  });

  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const updateField = (field: string, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleListChange = (key: string, index: number, field: string, value: string) => {
    const updatedList = [...(form as any)[key]];
    updatedList[index][field] = value;
    setForm({ ...form, [key]: updatedList });
  };

  const addToList = (key: string, item: object) => {
    setForm({ ...form, [key]: [...(form as any)[key], item] });
  };

  const removeFromList = (key: string, index: number) => {
    const updatedList = [...(form as any)[key]];
    updatedList.splice(index, 1);
    setForm({ ...form, [key]: updatedList });
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const payload = {
        username: form.username,
        name: form.name,
        email: form.email,
        phone: form.phone,
        address: form.address,
        experiences: form.experiences,
        skills: form.skills.map((s) => ({ ...s, rating: parseInt(s.rating) })),
        projects: form.projects,
      };

      const res = await fetch('/api/user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      setMessage(res.ok ? `User created with ID: ${data._id}` : data.error || 'Error');
    } catch (err) {
      setMessage('Failed to submit data');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-pink-100 to-yellow-100 py-10 px-6">
      <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl shadow-xl">
        <h2 className="text-3xl font-extrabold text-indigo-700 text-center mb-6">Submit Your Portfolio</h2>

        <form className="space-y-6" onSubmit={handleSubmit}>
          {['username', 'name', 'email', 'phone', 'address'].map((field) => (
            <div key={field}>
              <label className="block text-gray-700 font-medium capitalize mb-1">{field}</label>
              <input
                type="text"
                className="w-full border border-gray-300 text-gray-700 rounded-md p-2"
                placeholder={`Enter your ${field}`}
                value={(form as any)[field]}
                onChange={(e) => updateField(field, e.target.value)}
              />
            </div>
          ))}

          {/* Experience Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Experiences</h3>
            {form.experiences.map((exp, idx) => (
              <div key={idx} className="space-y-2 border border-gray-200 p-4 rounded-md mb-4">
                {['duration', 'title', 'organization', 'description'].map((field) => (
                  <input
                    key={field}
                    className="w-full border border-gray-300 text-gray-700 rounded-md p-2"
                    placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                    value={(exp as any)[field]}
                    onChange={(e) => handleListChange('experiences', idx, field, e.target.value)}
                  />
                ))}
                <button
                  type="button"
                  className="text-red-600 hover:underline"
                  onClick={() => removeFromList('experiences', idx)}
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              className="text-indigo-600 hover:underline"
              onClick={() => addToList('experiences', { duration: '', title: '', organization: '', description: '' })}
            >
              + Add Experience
            </button>
          </div>

          {/* Skills Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Skills</h3>
            {form.skills.map((skill, idx) => (
              <div key={idx} className="flex gap-2 items-center mb-2">
                <input
                  className="flex-1 border border-gray-300 text-gray-700 rounded-md p-2"
                  placeholder="Skill"
                  value={skill.name}
                  onChange={(e) => handleListChange('skills', idx, 'name', e.target.value)}
                />
                <input
                  type="number"
                  className="w-24 border border-gray-300 text-gray-700 rounded-md p-2"
                  placeholder="Rating"
                  value={skill.rating}
                  onChange={(e) => handleListChange('skills', idx, 'rating', e.target.value)}
                />
                <button
                  type="button"
                  className="text-red-600 hover:underline"
                  onClick={() => removeFromList('skills', idx)}
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              className="text-indigo-600 hover:underline"
              onClick={() => addToList('skills', { name: '', rating: '' })}
            >
              + Add Skill
            </button>
          </div>

          {/* Projects Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Projects</h3>
            {form.projects.map((proj, idx) => (
              <div key={idx} className="space-y-2 border border-gray-200 p-4 rounded-md mb-4">
                {['name', 'description', 'duration'].map((field) => (
                  <input
                    key={field}
                    className="w-full border border-gray-300 text-gray-700 rounded-md p-2"
                    placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                    value={(proj as any)[field]}
                    onChange={(e) => handleListChange('projects', idx, field, e.target.value)}
                  />
                ))}
                <button
                  type="button"
                  className="text-red-600 hover:underline"
                  onClick={() => removeFromList('projects', idx)}
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              className="text-indigo-600 hover:underline"
              onClick={() => addToList('projects', { name: '', description: '', duration: '' })}
            >
              + Add Project
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-md transition"
          >
            {loading ? 'Submitting...' : 'Submit Portfolio'}
          </button>

          {message && <p className="text-center text-sm text-gray-700 mt-4">{message}</p>}
        </form>
      </div>
    </div>
  );
}
