import React, { useState, useEffect, useRef } from 'react';
import { 
  Zap, 
  Activity, 
  BarChart2, 
  Settings, 
  Home,
  MessageSquare,
  Thermometer,
  Cloud,
  Droplets,
  Cpu,
  Clock,
  Calendar,
  AlertTriangle,
  Lightbulb,
  CheckCircle,
  TrendingUp,
  TrendingDown,
  BatteryCharging,
  Power,
  Leaf,
  Wind
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const generateChartData = () => {
  return Array.from({ length: 24 }, (_, i) => ({
    time: `${i}:00`,
    predicted: Math.floor(Math.random() * 40) + 20 + (i >= 17 && i <= 21 ? 45 : 0),
    actual: Math.floor(Math.random() * 40) + 15 + (i >= 17 && i <= 21 ? 50 : 0)
  }));
};

const generateDayData = () => {
  return DAYS.map(day => ({
    name: day.substring(0, 3),
    usage: Math.floor(Math.random() * 300) + 500
  }));
};

function AnimatedNumber({ value }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = displayValue;
    const end = parseFloat(value) || 0;
    if (start === end) return;
    
    const duration = 1000;
    const incrementTime = 30;
    const steps = Math.ceil(duration / incrementTime);
    const stepValue = (end - start) / steps;
    
    let currentStep = 0;
    const timer = setInterval(() => {
      start += stepValue;
      currentStep++;
      setDisplayValue(Number(start.toFixed(1)));
      if (currentStep >= steps) {
        clearInterval(timer);
        setDisplayValue(end);
      }
    }, incrementTime);
    
    return () => clearInterval(timer);
  }, [value]);

  return <>{displayValue.toFixed(1)}</>;
}

function App() {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [hour, setHour] = useState(18);
  const [day, setDay] = useState('Monday');
  const [prediction, setPrediction] = useState(45.2);
  const [confidence, setConfidence] = useState(92);
  const [loading, setLoading] = useState(false);
  const [realTimeMode, setRealTimeMode] = useState(true);
  
  const [weather] = useState({ temp: 32, humidity: 65, condition: 'Clear', conditionIcon: <Thermometer size={16}/> });
  const [smartHome, setSmartHome] = useState({ ac: true, lights: true, ev: false });
  
  const [chartData, setChartData] = useState(generateChartData());
  const [dayData] = useState(generateDayData());
  
  const [insights, setInsights] = useState([
    { id: 1, text: "System initialized. Grid stability is currently at 98%.", type: 'system' }
  ]);
  const [isTyping, setIsTyping] = useState(false);

  // Initial Calculation effect
  useEffect(() => {
    calculatePrediction();
  }, [hour, day, smartHome]);

  // Realtime Simulation Effect
  useEffect(() => {
    let interval;
    if (realTimeMode) {
      interval = setInterval(() => {
        setChartData(prev => {
          const newData = [...prev];
          const lastActual = newData[newData.length - 1].actual;
          const variance = Math.random() * 10 - 5;
          newData.shift();
          newData.push({
            time: 'Now',
            actual: Math.max(10, lastActual + variance),
            predicted: newData[newData.length-2].predicted
          });
          return newData;
        });
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [realTimeMode]);

  const addInsight = (msg) => {
    setIsTyping(true);
    setTimeout(() => {
      setInsights(prev => [...prev, { id: Date.now(), text: msg, type: 'ai' }]);
      setIsTyping(false);
    }, 1500);
  };

  const calculatePrediction = () => {
    setLoading(true);
    setTimeout(() => {
      let baseUsage = 40;
      
      // Time of day logic
      if (hour >= 17 && hour <= 22) baseUsage += 35; 
      if (hour >= 0 && hour <= 5) baseUsage -= 15;   
      
      // Weather impact
      if (weather.temp > 30) baseUsage += 15; // AC usage increase
      
      // Smart Home additions
      if (smartHome.ac) baseUsage += 12;
      if (smartHome.lights) baseUsage += 4;
      if (smartHome.ev && (hour >= 18 || hour <= 6)) baseUsage += 45; // Huge draw for EV charging
      
      const calcValue = Number((baseUsage + (Math.random() * 5 - 2.5)).toFixed(1));
      setPrediction(calcValue);
      setConfidence(Math.floor(Math.random() * 10) + 88); // 88% to 98% confidence
      setLoading(false);

      if (calcValue > 100) {
        addInsight(`CRITICAL: Extreme load detected (${calcValue} kWh) at ${hour}:00 due to combined EV charging and AC usage during peak hours. Recommendation: Delay EV charging to 01:00 AM.`);
      } else if (calcValue > 70) {
        addInsight(`Peak load expected at ${hour}:00. Suggest reducing heavy appliance use to save 12% on tariffs.`);
      }

    }, 800);
  };

  const getStatus = (val) => {
    if (val < 45) return { color: 'var(--success-green)', text: 'Optimal', isDanger: false };
    if (val < 80) return { color: '#ecc94b', text: 'Nominal', isDanger: false };
    return { color: 'var(--warning-red)', text: 'Critical Load', isDanger: true };
  };

  const status = getStatus(prediction);
  const carbonSaved = smartHome.ev ? 42 : 15;
  const carbonPercentage = Math.min(100, (carbonSaved / 50) * 100);

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div>
          <div className="brand">
            <div className="brand-icon"><Power size={28} /></div>
            Nexus OS
          </div>
          <nav className="nav-list">
            <div className={`nav-item ${activeTab === 'Dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('Dashboard')}>
              <Activity className="nav-icon" size={20} /> Dashboard
            </div>
            <div className={`nav-item ${activeTab === 'Prediction' ? 'active' : ''}`} onClick={() => setActiveTab('Prediction')}>
              <Cpu className="nav-icon" size={20} /> Prediction
            </div>
            <div className={`nav-item ${activeTab === 'Analytics' ? 'active' : ''}`} onClick={() => setActiveTab('Analytics')}>
              <BarChart2 className="nav-icon" size={20} /> Analytics
            </div>
            <div className={`nav-item ${activeTab === 'SmartHome' ? 'active' : ''}`} onClick={() => setActiveTab('SmartHome')}>
              <Home className="nav-icon" size={20} /> Smart Home
            </div>
            <div className={`nav-item ${activeTab === 'Insights' ? 'active' : ''}`} onClick={() => setActiveTab('Insights')}>
              <MessageSquare className="nav-icon" size={20} /> AI Insights
            </div>
          </nav>
        </div>
        
        <div style={{ marginTop: 'auto' }}>
           <div className={`nav-item ${activeTab === 'Settings' ? 'active' : ''}`} onClick={() => setActiveTab('Settings')}>
              <Settings className="nav-icon" size={20} /> Settings
           </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="main-wrapper">
        <header className="header fade-in-up">
          <div>
            <h1>AI Energy Intelligence</h1>
            <p>Smart Forecasting for Smart Cities</p>
          </div>
          <div className="user-greeting">
            {realTimeMode && (
              <div className="live-indicator">
                <div className="live-dot"></div> Live Telemetry
              </div>
            )}
            <span style={{ marginLeft: '16px' }}>Welcome, Administrator 👋</span>
            <div className="avatar">A</div>
          </div>
        </header>

        {activeTab === 'Dashboard' && (
          <div className="fade-in-up delay-1">
            {/* Top Cards Row */}
            <div className="dashboard-grid">
              <div className="col-3 glass-panel metric-card">
                <div className="metric-header">
                  Current Usage <Zap size={18} color="var(--accent-neon-blue)"/>
                </div>
                <div className="metric-value">
                   <AnimatedNumber value={prediction} />
                   <span className="metric-unit">kWh</span>
                </div>
                <div>
                  <span className={`metric-trend ${status.isDanger ? 'negative' : ''}`}>
                    {status.isDanger ? <TrendingUp size={14}/> : <TrendingDown size={14}/>} 
                    {status.text}
                  </span>
                </div>
              </div>
              
              <div className="col-3 glass-panel metric-card">
                <div className="metric-header">
                  Grid Status <Activity size={18} color={status.color}/>
                </div>
                <div className="metric-value" style={{ color: status.color, fontSize: '1.8rem', marginTop: '12px' }}>
                   {status.isDanger ? 'High Strain' : 'Stable'}
                </div>
                <div className="metric-unit" style={{marginTop: 'auto'}}>Confidence Level: {confidence}%</div>
              </div>

              <div className="col-3 glass-panel metric-card">
                <div className="metric-header">
                  Weather Impact <Cloud size={18} color="#ecc94b"/>
                </div>
                <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
                  <div style={{display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.2rem', fontWeight: 600}}>
                    <Thermometer size={20} color="var(--warning-red)"/> {weather.temp}°C
                  </div>
                  <div style={{display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.2rem', fontWeight: 600}}>
                    <Droplets size={20} color="var(--accent-neon-blue)"/> {weather.humidity}%
                  </div>
                </div>
                <div className="metric-unit" style={{marginTop: 'auto'}}>Status: {weather.temp > 30 ? 'High Cooling Demand' : 'Normal'}</div>
              </div>

              <div className="col-3 glass-panel metric-card">
                <div className="metric-header">
                  Carbon Savings <Leaf size={18} color="var(--success-green)"/>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div className="metric-value" style={{ color: 'var(--success-green)' }}>
                    <AnimatedNumber value={carbonSaved} />
                    <span className="metric-unit">kg CO₂</span>
                  </div>
                  
                  <div className="circular-progress" style={{ width: '60px', height: '60px' }}>
                    <svg viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" className="circle-bg" />
                      <circle cx="50" cy="50" r="40" className="circle-fill" style={{ strokeDasharray: 251, strokeDashoffset: 251 - (251 * carbonPercentage) / 100 }} />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Middle Grid */}
            <div className="dashboard-grid fade-in-up delay-2">
              
              {/* Prediction Input Panel */}
              <div className="col-4 glass-panel" style={{ padding: '24px' }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Cpu size={20} color="var(--accent-neon-blue)"/> Neural Parameters
                </h3>
                <div className="pred-form">
                  <div>
                    <div className="form-label">
                      <span><Clock size={16} /> Timeline</span>
                      <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{hour}:00</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" max="23" 
                      value={hour} 
                      onChange={(e) => setHour(parseInt(e.target.value))}
                      className="form-control"
                    />
                  </div>
                  <div>
                    <div className="form-label">
                      <span><Calendar size={16} /> Sequence</span>
                    </div>
                    <select 
                      value={day} 
                      onChange={(e) => setDay(e.target.value)}
                      className="form-control"
                    >
                      {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <button className="btn-predict" onClick={calculatePrediction} disabled={loading}>
                    {loading ? <Activity className="live-dot" size={20}/> : <><Zap size={18} /> Initialize Forecast</>}
                  </button>
                </div>
              </div>

              {/* Chart Panel */}
              <div className="col-8 glass-panel" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                  <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Activity size={20} color="var(--accent-purple)"/> Real-time Load Telemetry
                  </h3>
                  <div className="switch-group" style={{ padding: '4px 12px', marginBottom: 0, width: 'auto', gap: '12px' }}>
                    <span style={{fontSize: '0.85rem'}}>Live Mode</span>
                    <label className="toggle-switch">
                      <input type="checkbox" checked={realTimeMode} onChange={(e) => setRealTimeMode(e.target.checked)} />
                      <span className="slider"></span>
                    </label>
                  </div>
                </div>

                <div style={{ height: '240px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--accent-neon-blue)" stopOpacity={0.6}/>
                          <stop offset="95%" stopColor="var(--accent-neon-blue)" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorPred" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--accent-purple)" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="var(--accent-purple)" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--glass-border)', borderRadius: '8px', color: 'var(--text-primary)' }}
                        itemStyle={{ color: '#fff' }}
                      />
                      <Area type="monotone" dataKey="actual" stroke="var(--accent-neon-blue)" strokeWidth={3} fill="url(#colorActual)" animationDuration={300} />
                      <Area type="monotone" dataKey="predicted" stroke="var(--accent-purple)" strokeWidth={2} strokeDasharray="5 5" fill="url(#colorPred)" animationDuration={300} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Prediction' && (
          <div className="dashboard-grid fade-in-up">
            <div className={`col-6 glass-panel ${status.isDanger ? 'danger-alert' : ''}`} style={{ padding: '40px' }}>
              <div className="pred-output">
                <div className={`pred-orb ${loading ? 'updating' : ''}`}>
                  <h2><AnimatedNumber value={prediction} /></h2>
                  <span style={{ color: 'var(--text-secondary)' }}>kWh</span>
                </div>
                <h3 style={{ color: status.color, fontSize: '1.5rem', marginTop: '16px', letterSpacing: '2px', textTransform: 'uppercase' }}>
                  {status.text}
                </h3>
                <p style={{ color: 'var(--text-muted)', marginTop: '8px', fontSize: '1.1rem' }}>AI Confidence Rating</p>
                <div style={{ width: '60%', margin: '0 auto' }}>
                  <div className="confidence-bar">
                    <div className="confidence-fill" style={{ width: `${confidence}%`, background: confidence > 90 ? 'var(--success-green)' : '#ecc94b' }}></div>
                  </div>
                  <div style={{ textAlign: 'right', fontSize: '0.85rem', marginTop: '4px', fontWeight: 'bold' }}>{confidence}%</div>
                </div>
              </div>
            </div>

            <div className="col-6">
              <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px' }}>
                 <h3 style={{ fontSize: '1.1rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <MessageSquare size={20} color="var(--accent-purple)"/> Deep Learning Insights
                 </h3>
                 <div className="insight-chat">
                    {insights.map(msg => (
                      <div className="chat-msg" key={msg.id}>
                        <div className="chat-avatar" style={{ borderColor: msg.type === 'system' ? 'rgba(255,255,255,0.2)' : 'rgba(0, 229, 255, 0.3)', color: msg.type === 'system' ? 'white' : 'var(--accent-neon-blue)' }}>
                           <Cpu size={16} />
                        </div>
                        <div className="chat-bubble" style={{ borderLeft: msg.text.includes('CRITICAL') ? '4px solid var(--warning-red)' : '' }}>
                          {msg.text}
                        </div>
                      </div>
                    ))}
                    {isTyping && (
                      <div className="chat-msg">
                        <div className="chat-avatar"><Cpu size={16}/></div>
                        <div className="chat-bubble typing-dots">
                          <span></span><span></span><span></span>
                        </div>
                      </div>
                    )}
                 </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Analytics' && (
          <div className="dashboard-grid fade-in-up">
            <div className="col-12 glass-panel" style={{ padding: '32px' }}>
               <h3 style={{ fontSize: '1.3rem', marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <BarChart2 size={24} color="var(--accent-neon-blue)"/> Macro Weekly Distribution
               </h3>
               
               <div style={{ height: '400px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dayData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" stroke="var(--text-muted)" tickLine={false} axisLine={false} />
                    <YAxis stroke="var(--text-muted)" tickLine={false} axisLine={false} />
                    <Tooltip 
                      cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                      contentStyle={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--glass-border)', borderRadius: '8px', color: 'var(--text-primary)' }}
                    />
                    <Bar dataKey="usage" radius={[6, 6, 0, 0]}>
                      {dayData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.usage > 700 ? "var(--warning-red)" : "url(#colorPred)"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'SmartHome' && (
          <div className="dashboard-grid fade-in-up">
            <div className="col-5">
               <div className="glass-panel" style={{ padding: '32px', height: '100%' }}>
                  <h3 style={{ fontSize: '1.3rem', marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Home size={24} color="var(--accent-purple)"/> Facility Sub-Systems
                  </h3>

                  <div className="switch-group">
                    <div className="switch-label">
                      <Wind className="switch-icon" size={24} /> HVAC / Climate Control
                    </div>
                    <label className="toggle-switch">
                      <input type="checkbox" checked={smartHome.ac} onChange={(e) => setSmartHome({...smartHome, ac: e.target.checked})} />
                      <span className="slider"></span>
                    </label>
                  </div>

                  <div className="switch-group">
                    <div className="switch-label">
                      <Lightbulb className="switch-icon" size={24} style={{ color: smartHome.lights ? '#ecc94b' : '' }} /> Lighting Grids
                    </div>
                    <label className="toggle-switch">
                      <input type="checkbox" checked={smartHome.lights} onChange={(e) => setSmartHome({...smartHome, lights: e.target.checked})} />
                      <span className="slider"></span>
                    </label>
                  </div>

                  <div className="switch-group">
                    <div className="switch-label">
                      <BatteryCharging className="switch-icon" size={24} style={{ color: smartHome.ev ? 'var(--success-green)' : '' }}/> Fleet EV Link
                    </div>
                    <label className="toggle-switch">
                      <input type="checkbox" checked={smartHome.ev} onChange={(e) => setSmartHome({...smartHome, ev: e.target.checked})} />
                      <span className="slider"></span>
                    </label>
                  </div>

                  <div style={{ marginTop: '32px', padding: '16px', background: 'rgba(0, 229, 255, 0.05)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(0, 229, 255, 0.2)' }}>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Toggle sub-systems to simulate immediate load impact onto the neural prediction algorithm. EV Charging carries massive latency weight.</p>
                  </div>
               </div>
            </div>
            
            <div className="col-7">
               <div className="glass-panel" style={{ padding: '32px', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <h3 style={{ alignSelf: 'flex-start', color: 'var(--text-muted)' }}>Live Simulated Load</h3>
                  
                  <div className="pred-value" style={{ fontSize: '5rem', fontWeight: 700, margin: '24px 0', textShadow: 'var(--glow-purple)' }}>
                     <AnimatedNumber value={prediction} /><span style={{ fontSize: '1.5rem', color: 'var(--text-secondary)' }}>kWh</span>
                  </div>

                  <svg width="200" height="60" viewBox="0 0 200 60" style={{ opacity: 0.7 }}>
                     <polyline points="0,30 20,30 30,10 50,50 60,30 200,30" fill="none" stroke="var(--accent-neon-blue)" strokeWidth="3" vectorEffect="non-scaling-stroke">
                        <animate attributeName="stroke-dasharray" values="0,200;200,0" dur="2s" repeatCount="indefinite" />
                     </polyline>
                  </svg>
               </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
