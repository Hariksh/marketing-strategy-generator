import { useState } from 'react';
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
    <div className="app-container">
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
          <div className="error-message" style={{ color: 'red', marginTop: '1rem', padding: '1rem', background: '#ffe6e6', borderRadius: '8px' }}>
            {error}
          </div>
        )}

        {strategy && (
          <div className="result-section">
            <h2>Your Marketing Strategy</h2>
            <div className="strategy-content">
              {strategy.split('\n').map((line, index) => (
                <p key={index}>{line}</p>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
