import { useState, useEffect, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { FiCopy, FiDownload, FiCheck, FiFileText, FiTrash2 } from 'react-icons/fi';
import { jsPDF } from 'jspdf';
import './App.css';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function App() {
  const [formData, setFormData] = useState({
    companyName: '',
    industry: '',
    targetAudience: '',
    productDescription: '',
    goal: '',
    tone: 'Professional',
    platforms: [],
  });
  const [strategy, setStrategy] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [copySuccess, setCopySuccess] = useState(false);

  const fetchHistory = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/strategies`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setHistory(data);
      }
    } catch (err) {
      console.error("Failed to fetch history", err);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleDelete = async (e, id) => {
    e.stopPropagation();

    try {
      await fetch(`${API_BASE_URL}/api/strategies/${id}`, { method: 'DELETE' });
      setHistory(history.filter(item => item._id !== id));
      if (strategy && history.find(h => h._id === id)?.strategyContent === strategy) {
        setStrategy('');
      }
    } catch (err) {
      console.error("Failed to delete", err);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(strategy);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([strategy], { type: 'text/markdown' });
    element.href = URL.createObjectURL(file);
    element.download = `${formData.companyName.replace(/\s+/g, '-').toLowerCase()}-strategy.md`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const maxLineWidth = pageWidth - margin * 2;

    doc.setFontSize(22);
    doc.setTextColor(15, 23, 42);
    doc.text(`Marketing Strategy: ${formData.companyName}`, margin, 30);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on ${new Date().toLocaleDateString()}`, margin, 40);

    doc.setFontSize(12);
    doc.setTextColor(51, 65, 85);

    const cleanStrategy = strategy.replace(/[#*`]/g, '')
    const lines = doc.splitTextToSize(cleanStrategy, maxLineWidth);

    let y = 60;
    lines.forEach(line => {
      if (y > 280) {
        doc.addPage();
        y = 30;
      }
      doc.text(line, margin, y);
      y += 7;
    });

    doc.save(`${formData.companyName.replace(/\s+/g, '-').toLowerCase()}-strategy.pdf`);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStrategy('');
    setError('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/generate-strategy`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (data.strategy) {
        setStrategy(data.strategy);
        fetchHistory();
      } else {
        const errorMsg = data.error || 'Failed to generate strategy';
        if (errorMsg.includes('429') || errorMsg.includes('Quota') || errorMsg.includes('quota')) {
          setError('Service is busy (Quota Exceeded). Please wait 2-5 minutes and try again.');
        } else {
          setError(errorMsg);
        }
      }
    } catch (error) {
      console.error('Error generating strategy:', error);
      setError('An error occurred. Please check the console or try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h3>Recent Strategies</h3>
        </div>
        <div className="history-list">
          {history.length === 0 ? (
            <p className="empty-history">No history yet.</p>
          ) : (
            history.map((item) => (
              <div
                key={item._id}
                className="history-item"
                onClick={() => {
                  setStrategy(item.strategyContent);
                  setFormData({ ...formData, companyName: item.companyName, industry: item.industry || '' });
                }}
              >
                <div className="history-info">
                  <strong>{item.companyName}</strong>
                  <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                </div>
                <button
                  className="delete-btn"
                  onClick={(e) => handleDelete(e, item._id)}
                  title="Delete"
                >
                  <FiTrash2 />
                </button>
              </div>
            ))
          )}
        </div>
        <button className="new-strategy-btn" onClick={() => {
          setStrategy('');
          setFormData({
            companyName: '',
            industry: '',
            targetAudience: '',
            productDescription: '',
            goal: '',
          });
        }}>
          + New Strategy
        </button>
      </aside>

      <main className="main-content">
        <header className="header">
          <h1>Marketing Strategy Generator</h1>
          <p>Create a tailored marketing plan for your business in seconds.</p>
        </header>

        <div className="content">
          <div className="form-section">
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="companyName">Company Name</label>
                <input
                  type="text"
                  id="companyName"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleChange}
                  required
                  placeholder="e.g. EcoWare"
                />
              </div>

              <div className="form-group">
                <label htmlFor="industry">Industry</label>
                <input
                  type="text"
                  id="industry"
                  name="industry"
                  value={formData.industry}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Sustainable Goods"
                />
              </div>

              <div className="form-group">
                <label htmlFor="tone">Tone of Voice</label>
                <select
                  id="tone"
                  name="tone"
                  value={formData.tone}
                  onChange={handleChange}
                >
                  <option value="Professional">Professional</option>
                  <option value="Witty">Witty</option>
                  <option value="Urgent">Urgent</option>
                  <option value="Friendly">Friendly</option>
                  <option value="Luxury">Luxury</option>
                </select>
              </div>

              <div className="form-group">
                <label>Target Platforms (Optional)</label>
                <div className="platform-grid">
                  {['Instagram', 'LinkedIn', 'Twitter/X', 'TikTok', 'Email', 'Blog', 'SEO'].map((platform) => (
                    <label key={platform} className="platform-checkbox">
                      <input
                        type="checkbox"
                        checked={formData.platforms.includes(platform)}
                        onChange={(e) => {
                          const { checked } = e.target;
                          setFormData(prev => ({
                            ...prev,
                            platforms: checked
                              ? [...prev.platforms, platform]
                              : prev.platforms.filter(p => p !== platform)
                          }));
                        }}
                      />
                      {platform}
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="targetAudience">Target Audience</label>
                <input
                  type="text"
                  id="targetAudience"
                  name="targetAudience"
                  value={formData.targetAudience}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Eco-conscious millennials"
                />
              </div>

              <div className="form-group">
                <label htmlFor="productDescription">Product Description</label>
                <textarea
                  id="productDescription"
                  name="productDescription"
                  value={formData.productDescription}
                  onChange={handleChange}
                  required
                  placeholder="Describe your product or service..."
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label htmlFor="goal">Primary Goal</label>
                <input
                  type="text"
                  id="goal"
                  name="goal"
                  value={formData.goal}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Increase brand awareness"
                />
              </div>

              <button type="submit" className="generate-btn" disabled={loading}>
                {loading ? 'Generating...' : 'Generate Strategy'}
              </button>
            </form>
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {strategy && (
            <div className="result-section">
              <div className="result-header">
                <h2>Your Marketing Strategy</h2>
                <div className="action-buttons">
                  <span className={`copy-feedback ${copySuccess ? 'show' : ''}`}>
                    <FiCheck /> Copied!
                  </span>
                  <button onClick={handleCopy} className="action-btn" title="Copy to Clipboard">
                    <FiCopy /> Copy
                  </button>
                  <button onClick={handleDownload} className="action-btn" title="Download Markdown">
                    <FiDownload /> MD
                  </button>
                  <button onClick={handleDownloadPDF} className="action-btn" title="Download PDF">
                    <FiFileText /> PDF
                  </button>
                </div>
              </div>
              <div className="strategy-content">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{strategy}</ReactMarkdown>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
