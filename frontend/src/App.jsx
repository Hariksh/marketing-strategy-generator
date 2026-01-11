import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { FiCopy, FiDownload, FiCheck } from 'react-icons/fi';
import './App.css';

function App() {
  const [formData, setFormData] = useState({
    companyName: '',
    industry: '',
    targetAudience: '',
    productDescription: '',
    goal: '',
  });
  const [strategy, setStrategy] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [copySuccess, setCopySuccess] = useState(false);

  const fetchHistory = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/strategies');
      const data = await res.json();
      if (Array.isArray(data)) {
        setHistory(data);
      }
    } catch (err) {
      console.error("Failed to fetch history", err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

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
      const response = await fetch('http://localhost:3000/api/generate-strategy', {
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
                <strong>{item.companyName}</strong>
                <span>{new Date(item.createdAt).toLocaleDateString()}</span>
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
                    <FiDownload /> Download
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
